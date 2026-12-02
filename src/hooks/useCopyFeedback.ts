import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { COPY_FEEDBACK_DURATION } from '@/constants';
import { useToastContext } from '@/context/ToastContext';
import type { ColorFormat } from '@/types';

export type CopyTarget = ColorFormat | 'class';

export function useCopyFeedback() {
  const { t } = useTranslation();
  const { showToast } = useToastContext();
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestRequest = useRef(0);

  useEffect(
    () => () => {
      latestRequest.current += 1;
      clearTimeout(timer.current);
    },
    []
  );

  const copy = useCallback(
    async (text: string, target: CopyTarget) => {
      const request = ++latestRequest.current;
      let success: boolean;
      try {
        await navigator.clipboard.writeText(text);
        success = true;
      } catch {
        success = false;
      }

      // A stale request cannot overwrite a newer click or update an unmounted card.
      if (request !== latestRequest.current) return;

      clearTimeout(timer.current);
      setCopied(success ? target : null);
      showToast(
        t(success ? 'common.copied' : 'common.copyFailed'),
        success ? 'success' : 'error',
        COPY_FEEDBACK_DURATION
      );
      if (success) {
        timer.current = setTimeout(() => setCopied(null), COPY_FEEDBACK_DURATION);
      }
    },
    [showToast, t]
  );

  return { copied, copy };
}
