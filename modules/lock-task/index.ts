import { requireOptionalNativeModule } from 'expo';

type LockTaskNative = {
  start(): Promise<boolean>;
  stop(): Promise<boolean>;
  isLocked(): boolean;
};

// Só existe no APK de Android; no Expo Go, iOS e web vira null e as funções não fazem nada.
const native = requireOptionalNativeModule<LockTaskNative>('LockTask');

/** true quando o bloqueio real (fixação de tela) está disponível neste aparelho. */
export const lockTaskAvailable = native != null;

export const startLockTask = async () => (native ? native.start() : false);
export const stopLockTask = async () => (native ? native.stop() : false);
export const isLockTaskActive = () => (native ? native.isLocked() : false);
