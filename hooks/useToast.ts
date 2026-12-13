import { useToastStore } from '@/store/useToastStore';

export function useToast() {
  const pushToast = useToastStore((s) => s.pushToast);
  const dismissToast = useToastStore((s) => s.dismissToast);
  const toasts = useToastStore((s) => s.toasts);
  return { toasts, toast: pushToast, dismissToast };
}
