import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useMemo, useState } from 'react';

const PROGRESS_KEY = 'daily_progress';

/** sequence: depois de "Recomeçar rotina", as tarefas seguem em ordem, sem olhar o relógio. */
type Saved = { date: string; done: string[]; sequence?: boolean };

/** Data local (AAAA-MM-DD); toISOString usaria UTC e viraria o dia às 21h no Brasil. */
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Tarefas concluídas hoje; zera sozinho quando o dia muda. */
export function useDailyProgress() {
  const [saved, setSaved] = useState<Saved>({ date: today(), done: [] });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(PROGRESS_KEY)
      .then((raw) => {
        if (raw) setSaved(JSON.parse(raw) as Saved);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const persist = useCallback((next: Saved) => {
    setSaved(next);
    SecureStore.setItemAsync(PROGRESS_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  // Se o progresso salvo é de outro dia, vale como vazio (e volta a seguir os horários).
  const isToday = saved.date === today();
  const done = useMemo(() => (isToday ? saved.done : []), [isToday, saved]);
  const sequence = isToday && !!saved.sequence;

  const markDone = useCallback(
    (id: string) => persist({ date: today(), done: [...done, id], sequence }),
    [done, sequence, persist],
  );
  /** Zera o dia e começa a rotina em sequência, a partir da primeira tarefa. */
  const restart = useCallback(
    () => persist({ date: today(), done: [], sequence: true }),
    [persist],
  );

  return { loaded, done, sequence, markDone, restart };
}
