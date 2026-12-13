'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Bot, Send, ShieldAlert, Trash2, User } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { toDateKey } from '@/lib/utils/date';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useUnits } from '@/hooks/useUnits';
import { useAppStore } from '@/store/useAppStore';
import type { AssistantMessage } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProGate } from '@/components/subscription/ProGate';

const SUGGESTED_PROMPTS = [
  'How can I hit my protein target today with my dietary preferences?',
  'Am I on track with my weight trend and calorie target?',
  'What should I adjust in my next workout if I feel fatigued?',
  'Suggest quick 400-kcal recovery meals I can prep in 10 minutes.',
];

export function AssistantChat() {
  const { getIdToken } = useAuth();
  const { toast } = useToast();
  const { formatWeight } = useUnits();
  const bundle = useAppStore((s) => s.bundle);
  const appendAssistantMessages = useAppStore((s) => s.appendAssistantMessages);
  const clearAssistantHistory = useAppStore((s) => s.clearAssistantHistory);

  const [input, setInput] = useState('');
  const [streamingReply, setStreamingReply] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const contextSummary = useMemo(() => {
    const p = bundle.profile;
    if (!p) return '';
    const todayKey = toDateKey();
    const todayFoods = bundle.foodLogs.filter((f) => f.date === todayKey);
    const todayKcal = todayFoods.reduce((s, f) => s + f.calories, 0);
    const todayProtein = Math.round(todayFoods.reduce((s, f) => s + f.proteinG, 0));
    const latestWorkouts = bundle.workoutLogs
      .slice(0, 3)
      .map((w) => `${w.date}: ${w.dayTitle} (${w.totalVolumeKg}kg)`)
      .join('; ');
    return `Name: ${p.displayName}; Goal: ${p.goal}; Weight: ${formatWeight(p.weightKg)} -> Target ${formatWeight(p.targetWeightKg)}; Calorie Target: ${p.dailyCalorieTarget} kcal (P ${p.macroTargets.proteinG}g / C ${p.macroTargets.carbsG}g / F ${p.macroTargets.fatG}g); Diet: ${p.dietPreference}, Cuisine: ${p.cuisinePreference}, Allergies: ${p.allergies.join(', ') || 'none'}; Today eaten: ${todayKcal} kcal, ${todayProtein}g protein; Recent workouts: ${latestWorkouts || 'none logged yet'}.`;
  }, [bundle, formatWeight]);

  const sendMessage = async (textOverride?: string) => {
    const promptText = (textOverride ?? input).trim();
    if (!promptText || isStreaming) return;

    const userMsg: AssistantMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: promptText,
      createdAt: new Date().toISOString(),
    };

    if (!textOverride) setInput('');
    await appendAssistantMessages([userMsg]);
    setIsStreaming(true);
    setStreamingReply('');

    try {
      const token = await getIdToken();
      if (!token) {
        toast({ title: 'Session expired. Please log in again.', variant: 'error' });
        setIsStreaming(false);
        return;
      }

      const historyPayload = bundle.assistantHistory.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: promptText,
          history: historyPayload,
          contextSummary,
        }),
      });

      if (!res.ok || !res.body) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error ?? `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assembled = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assembled += decoder.decode(value, { stream: true });
        setStreamingReply(assembled);
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }

      const assistantMsg: AssistantMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content:
          assembled.trim() ||
          'I could not generate a response right now. Please try again in a moment.',
        createdAt: new Date().toISOString(),
      };
      await appendAssistantMessages([assistantMsg]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Coach.';
      await appendAssistantMessages([
        {
          id: `msg-err-${Date.now()}`,
          role: 'assistant',
          content: `Coach temporarily unavailable: ${msg}`,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setStreamingReply('');
      setIsStreaming(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">AI Fitness Coach</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Personalized guidance grounded in your profile, macros, and workout logs.
          </p>
        </div>

        {bundle.assistantHistory.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAssistantHistory}>
            <Trash2 className="h-4 w-4" />
            Clear chat
          </Button>
        )}
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Not medical advice:</strong> {BRAND_CONFIG.disclaimer}
        </span>
      </div>

      <ProGate feature="ai_assistant">
        <Card className="flex h-[62dvh] min-h-[360px] max-h-[580px] flex-col" padding="none">
          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-5">
            {bundle.assistantHistory.length === 0 && !isStreaming && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                  <Bot className="h-6 w-6" />
                </div>
                <h2 className="text-base font-bold text-ink">
                  Ask anything about training or food
                </h2>
                <p className="mt-1 max-w-md text-xs text-ink-muted">
                  Your coach sees your current calorie targets, diet restrictions, and recent
                  workouts automatically.
                </p>

                <div className="mt-5 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-xl border border-border bg-surface-muted/50 p-3 text-left text-xs font-medium text-ink transition hover:border-accent-500"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {bundle.assistantHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                      : 'border border-border bg-surface-muted/60 text-ink'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'user' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink-muted">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {isStreaming && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="max-w-[82%] whitespace-pre-wrap rounded-2xl border border-border bg-surface-muted/60 px-4 py-3 text-sm text-ink">
                  {streamingReply || 'Thinking...'}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex items-center gap-2 border-t border-border p-3 sm:p-4"
          >
            <input
              type="text"
              placeholder="Ask about macros, workouts, or meal swaps..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent-500 focus:outline-none sm:px-3.5"
            />
            <Button
              type="submit"
              loading={isStreaming}
              disabled={!input.trim()}
              className="shrink-0 px-3 sm:px-4"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </Card>
      </ProGate>
    </div>
  );
}
