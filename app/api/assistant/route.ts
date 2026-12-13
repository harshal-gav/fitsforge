import { NextResponse } from 'next/server';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  getAdminDb,
  isFirebaseAdminConfigured,
  UnauthorizedError,
  verifyFirebaseBearerToken,
} from '@/lib/firebase/admin';
import { subscriptionDocPath } from '@/lib/firebase/paths';
import { checkRateLimit } from '@/lib/utils/rateLimit';
import { assistantRequestSchema } from '@/lib/validation/schemas';
import type { SubscriptionState } from '@/types';

export const runtime = 'nodejs';

const SYSTEM_PROMPT = `You are ${BRAND_CONFIG.name} Coach, a concise, practical, evidence-informed personal fitness and nutrition assistant.
Rules:
- Tailor every answer to the user's profile and recent fitness/nutrition data when provided.
- Support US, UK, European, and Indian cuisines and units naturally.
- Never diagnose medical conditions or prescribe treatments.
- Keep responses structured with bullet points and actionable next steps.
- End or weave in a brief reminder when relevant that ${BRAND_CONFIG.disclaimer}`;

function hasProAccess(sub: Partial<SubscriptionState> | undefined): boolean {
  if (!sub) return false;
  if (sub.status === 'active' || sub.status === 'renewed') return true;
  if (sub.status === 'cancelled' && sub.renewsAt) {
    const end = new Date(sub.renewsAt).getTime();
    return !Number.isNaN(end) && end > Date.now();
  }
  return false;
}

function buildFallbackResponse(message: string, contextSummary?: string): string {
  const lower = message.toLowerCase();
  const contextLine = contextSummary
    ? `Based on your current ${BRAND_CONFIG.name} snapshot (${contextSummary.slice(0, 260)}):`
    : `Here is a practical breakdown based on your ${BRAND_CONFIG.name} goals:`;

  if (
    lower.includes('protein') ||
    lower.includes('macro') ||
    lower.includes('calorie') ||
    lower.includes('meal')
  ) {
    return `${contextLine}

- **Anchor each meal with 25–40g of protein**: Great options across regions include paneer bhurji or moong dal chilla (India), Greek yogurt/skyr with berries (Europe), eggs with whole-grain toast (UK/US), or grilled chicken/tofu bowls.
- **Stay consistent within ±100 kcal**: Prioritize high-fiber vegetables and lentils to keep hunger steady without sacrificing recovery.
- **Pre- & post-workout timing**: Aim for a balanced carb + protein meal 1–2 hours before training or within 2 hours after.

*Note: ${BRAND_CONFIG.disclaimer}*`;
  }

  if (
    lower.includes('plateau') ||
    lower.includes('weight') ||
    lower.includes('fat') ||
    lower.includes('cut')
  ) {
    return `${contextLine}

- **Look at 7-day moving averages, not single weigh-ins**: Water retention from sodium, glycogen, or hard leg sessions masks fat loss for days.
- **Verify weekly adherence first**: Check your Weekly Report average calories vs target and step/NEAT consistency before cutting calories further.
- **Adjust gently**: If the 14-day moving average has been flat, reduce daily intake by 150 kcal or add 1,500 daily steps.

*Note: ${BRAND_CONFIG.disclaimer}*`;
  }

  return `${contextLine}

- **Progressive overload first**: Aim to add 1 rep per set across all working sets before increasing weight by the smallest increment (1.25–2.5 kg / 2.5–5 lb).
- **Protect recovery**: Keep 1–2 reps in reserve (RIR) on compound lifts and hit 7–9 hours of sleep plus your daily hydration target.
- **Next action**: Review today's Workout Plan and Nutrition Diary targets so your volume and protein stay aligned this week.

*Note: Live external LLM inference is currently in offline coach mode (set \`LLM_API_KEY\` in environment variables to enable cloud streaming). ${BRAND_CONFIG.disclaimer}*`;
}

function streamText(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const words = text.split(' ');
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      for (let i = 0; i < words.length; i += 3) {
        const chunk = words.slice(i, i + 3).join(' ') + (i + 3 < words.length ? ' ' : '');
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 12));
      }
      controller.close();
    },
  });
}

async function callOpenAiCompatibleStream(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      temperature: 0.6,
      max_tokens: 700,
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error(`LLM upstream returned ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === '[DONE]') {
              controller.close();
              return;
            }
            try {
              const json = JSON.parse(payload) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const token = json.choices?.[0]?.delta?.content;
              if (token) {
                controller.enqueue(encoder.encode(token));
              }
            } catch {
              // Ignore malformed SSE chunks
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });
}

async function callAnthropicText(
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 700,
      system: systemPrompt,
      messages,
    }),
  });

  if (!res.ok) {
    throw new Error(`Anthropic returned ${res.status}`);
  }

  const json = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  return json.content?.find((c) => c.type === 'text')?.text ?? '';
}

async function callGeminiText(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 700 },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini returned ${res.status}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

export async function POST(request: Request): Promise<NextResponse | Response> {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Firebase Admin SDK is not configured on the server.' },
      { status: 503 },
    );
  }

  try {
    const decoded = await verifyFirebaseBearerToken(request);

    const db = getAdminDb();
    const subSnap = await db.doc(subscriptionDocPath(decoded.uid)).get();
    const subData = subSnap.exists ? (subSnap.data() as Partial<SubscriptionState>) : undefined;
    if (!hasProAccess(subData)) {
      return NextResponse.json(
        { error: 'AI Fitness Assistant requires an active Pro subscription.' },
        { status: 403 },
      );
    }

    const rate = checkRateLimit(`assistant:${decoded.uid}`, 25, 60 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Try again in ${rate.retryAfterSeconds}s.` },
        { status: 429 },
      );
    }

    const rawBody: unknown = await request.json().catch(() => ({}));
    const parsed = assistantRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid assistant request', issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { message, history = [], contextSummary } = parsed.data;
    const provider = (process.env.LLM_PROVIDER ?? 'openai').toLowerCase();
    const apiKey = process.env.LLM_API_KEY?.trim() ?? '';

    const fullSystemPrompt = contextSummary
      ? `${SYSTEM_PROMPT}\n\nUSER FITNESS SNAPSHOT:\n${contextSummary}`
      : SYSTEM_PROMPT;

    if (!apiKey) {
      const fallback = buildFallbackResponse(message, contextSummary);
      return new Response(streamText(fallback), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }

    try {
      if (provider === 'openai' || provider === 'openrouter') {
        const defaultUrl =
          provider === 'openrouter' ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1';
        const baseUrl = process.env.LLM_BASE_URL?.trim() || defaultUrl;
        const model = process.env.LLM_MODEL?.trim() || 'gpt-4o-mini';

        const stream = await callOpenAiCompatibleStream(baseUrl, apiKey, model, [
          { role: 'system', content: fullSystemPrompt },
          ...history,
          { role: 'user', content: message },
        ]);
        return new Response(stream, {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }

      if (provider === 'anthropic') {
        const model = process.env.LLM_MODEL?.trim() || 'claude-3-5-haiku-latest';
        const text = await callAnthropicText(apiKey, model, fullSystemPrompt, [
          ...history,
          { role: 'user', content: message },
        ]);
        return new Response(streamText(text || buildFallbackResponse(message, contextSummary)), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }

      if (provider === 'gemini') {
        const model = process.env.LLM_MODEL?.trim() || 'gemini-2.0-flash';
        const historyBlock = history.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
        const promptText = historyBlock ? `${historyBlock}\nUSER: ${message}` : message;
        const text = await callGeminiText(apiKey, model, fullSystemPrompt, promptText);
        return new Response(streamText(text || buildFallbackResponse(message, contextSummary)), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }

      const fallback = buildFallbackResponse(message, contextSummary);
      return new Response(streamText(fallback), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    } catch {
      const fallback = buildFallbackResponse(message, contextSummary);
      return new Response(streamText(fallback), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    const message = error instanceof Error ? error.message : 'Assistant request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
