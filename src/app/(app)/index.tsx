import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  AppState,
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ActivitiesModal } from '@/components/activities-modal';
import { PinModal } from '@/components/pin-modal';
import { useAuth } from '@/context/auth';
import { TASKS, type Task } from '@/data/tasks';
import { useDailyProgress } from '@/hooks/use-daily-progress';
import { scheduleTaskReminders } from '@/lib/notifications';
import { startLockTask, stopLockTask } from '../../../modules/lock-task';

type PinAction = 'complete' | 'restart' | null;

const TEST_TASK = TASKS.find((t) => t.id === 'cafe') ?? TASKS[0];

/** Quanto tempo a última atividade do dia fica travando a tela. */
const LAST_TASK_WINDOW_MIN = 60;

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

/** Atualiza a hora a cada 20 s e quando o app volta para a frente. */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 20_000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && tick());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);
  return now;
}

export default function RoutineScreen() {
  const { profile, logout } = useAuth();
  const { loaded, done, sequence, markDone, restart } = useDailyProgress();
  const [pinAction, setPinAction] = useState<PinAction>(null);
  const [notifDenied, setNotifDenied] = useState(false);
  const [showActivities, setShowActivities] = useState(false);
  // Botão de teste: trava a tela no café da manhã, sem mexer no progresso do dia.
  const [testLock, setTestLock] = useState(false);
  const now = useNow();

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  // Atividade do momento: a que está na sua janela de horário (do horário dela até o
  // horário da próxima; a última dura LAST_TASK_WINDOW_MIN). Atrasadas não travam mais.
  const windowIndex = TASKS.findIndex((t, i) => {
    const start = toMinutes(t.time);
    const end = TASKS[i + 1] ? toMinutes(TASKS[i + 1].time) : start + LAST_TASK_WINDOW_MIN;
    return nowMinutes >= start && nowMinutes < end;
  });
  const inWindow: Task | undefined = TASKS[windowIndex];
  // Em sequência (depois de "Recomeçar rotina"), a atual é a primeira ainda não feita.
  const current = sequence
    ? TASKS.find((t) => !done.includes(t.id))
    : inWindow && !done.includes(inWindow.id)
      ? inWindow
      : undefined;
  const next: Task | undefined = sequence
    ? undefined
    : TASKS.find((t) => toMinutes(t.time) > nowMinutes && !done.includes(t.id));
  const allDone = done.length >= TASKS.length;
  const lockedTask: Task | undefined = testLock ? TEST_TASK : loaded ? current : undefined;
  const locked = !!lockedTask;

  useEffect(() => {
    scheduleTaskReminders(TASKS, profile?.childName)
      .then((ok) => setNotifDenied(!ok))
      .catch(() => setNotifDenied(true));
  }, [profile?.childName]);

  // Bloqueio real no Android: fixa a tela enquanto há atividade e solta depois do PIN.
  useEffect(() => {
    (locked ? startLockTask() : stopLockTask()).catch(() => {});
  }, [locked]);

  // No Android, o botão "voltar" não sai do app enquanto há atividade.
  useEffect(() => {
    if (!locked) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [locked]);

  const handlePinSuccess = () => {
    if (pinAction === 'complete') {
      if (testLock) setTestLock(false);
      else if (current) markDone(current.id);
    }
    if (pinAction === 'restart') restart();
    setPinAction(null);
  };

  const title = profile?.childName ? `Rotina de ${profile.childName}` : 'Minha rotina';

  const pinModal = pinAction !== null && (
    <PinModal
      visible
      savedPin={profile?.pin ?? null}
      onSuccess={handlePinSuccess}
      onCancel={() => setPinAction(null)}
    />
  );

  // Tela cheia de bloqueio: só a atividade, sem menus, barra de status escondida.
  if (lockedTask) {
    return (
      <View style={styles.lockScreen}>
        <StatusBar hidden />
        {testLock && <Text style={styles.testBadge}>MODO TESTE</Text>}
        <Text style={styles.lockHint}>
          {profile?.childName ? `${profile.childName}, agora é hora de:` : 'Agora é hora de:'}
        </Text>
        <Text style={styles.lockTime}>{lockedTask.time}</Text>
        <Image
          source={lockedTask.image}
          style={styles.lockImage}
          accessibilityLabel={lockedTask.title}
        />
        <Text style={styles.lockTitle}>{lockedTask.title}</Text>
        <Text style={styles.description}>{lockedTask.description}</Text>
        <Pressable
          onPress={() => setPinAction('complete')}
          style={({ pressed }) => [styles.lockButton, pressed && styles.pressed]}>
          <Text style={styles.lockButtonText}>✓ Terminei!</Text>
        </Pressable>
        <Text style={styles.lockFooter}>A mamãe digita a senha para liberar o celular 🔒</Text>
        {pinModal}
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.topActions}>
          <Pressable
            onPress={() => setTestLock(true)}
            style={styles.testButton}
            accessibilityLabel="Bloquear agora">
            <Text style={styles.testButtonText}>🔒 Bloquear agora</Text>
          </Pressable>
          <Pressable onPress={logout} style={styles.logout} accessibilityLabel="Sair">
            <Text style={styles.logoutText}>Sair</Text>
          </Pressable>
        </View>
        <Text style={styles.title}>{title} ☀️</Text>
        <Text style={styles.subtitle}>Vamos começar nosso dia!</Text>
      </View>

      <Pressable
        onPress={() => setShowActivities(true)}
        accessibilityRole="button"
        accessibilityLabel="Ver minhas atividades"
        style={({ pressed }) => [styles.progress, pressed && styles.pressed]}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>Minhas atividades</Text>
          <Text style={styles.progressLink}>Ver todas ›</Text>
        </View>
        <Text style={styles.progressCount}>
          {done.length} de {TASKS.length} concluídas
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(done.length / TASKS.length) * 100}%` }]} />
        </View>
      </Pressable>

      <ActivitiesModal
        visible={showActivities}
        tasks={TASKS}
        done={done}
        currentId={current?.id}
        onClose={() => setShowActivities(false)}
      />

      {notifDenied && (
        <Text style={styles.warning}>
          As notificações estão desligadas. Ative nas configurações do celular para ouvir o aviso
          de cada atividade.
        </Text>
      )}

      {!loaded ? null : next ? (
        <View style={styles.task}>
          <Text style={styles.celebrate}>🎈</Text>
          <Text style={styles.taskTitle}>Tempo livre!</Text>
          <Text style={styles.description}>
            Você pode usar o celular até a próxima atividade.
          </Text>
          <View style={styles.nextBox}>
            <Image source={next.image} style={styles.nextImage} accessibilityLabel={next.title} />
            <View style={styles.nextInfo}>
              <Text style={styles.nextLabel}>Próxima às {next.time}</Text>
              <Text style={styles.nextTitle}>{next.title}</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.task}>
          <Text style={styles.celebrate}>{allDone ? '🎉' : '🌙'}</Text>
          <Text style={styles.taskTitle}>{allDone ? 'Parabéns!' : 'Por hoje é só!'}</Text>
          <Text style={styles.description}>
            {allDone
              ? 'Você fez todas as atividades de hoje!'
              : `Hoje você fez ${done.length} de ${TASKS.length} atividades. Amanhã tem mais!`}
          </Text>
          <Pressable
            onPress={() => setPinAction('restart')}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
            <Text style={styles.secondaryButtonText}>Recomeçar rotina</Text>
          </Pressable>
        </View>
      )}

      {pinModal}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F2' },
  content: { padding: 20, paddingBottom: 40 },
  header: { marginTop: 40, marginBottom: 25 },
  topActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  testButton: {
    backgroundColor: '#FFF4E5',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  testButtonText: { color: '#9A5B13', fontSize: 14, fontWeight: 'bold' },
  logout: { paddingVertical: 6, paddingHorizontal: 12 },
  lockScreen: {
    flex: 1,
    backgroundColor: '#FFF8EF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  testBadge: {
    position: 'absolute',
    top: 40,
    backgroundColor: '#E49B54',
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  lockHint: { fontSize: 18, color: '#718477' },
  lockTime: { fontSize: 22, fontWeight: 'bold', color: '#E49B54', marginTop: 6 },
  lockImage: { width: 300, height: 300, resizeMode: 'contain', marginVertical: 16 },
  lockTitle: { fontSize: 30, fontWeight: 'bold', color: '#355B49', textAlign: 'center' },
  lockButton: {
    backgroundColor: '#7DBE8C',
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 28,
    width: '100%',
    alignItems: 'center',
  },
  lockButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 20 },
  lockFooter: { fontSize: 13, color: '#A5B3A9', marginTop: 16, textAlign: 'center' },
  logoutText: { color: '#718477', fontSize: 14 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#355B49' },
  subtitle: { fontSize: 16, color: '#718477', marginTop: 8 },
  progress: { backgroundColor: '#FFFFFF', padding: 18, borderRadius: 16, marginBottom: 20 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { fontSize: 17, fontWeight: 'bold', color: '#355B49' },
  progressLink: { fontSize: 14, fontWeight: 'bold', color: '#E49B54' },
  progressCount: { fontSize: 14, color: '#718477', marginTop: 8 },
  progressBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E6EEE6',
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#7DBE8C' },
  warning: {
    backgroundColor: '#FFF4E5',
    color: '#9A5B13',
    padding: 14,
    borderRadius: 12,
    marginBottom: 18,
    fontSize: 14,
  },
  task: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 18,
    alignItems: 'center',
  },
  taskActive: { borderWidth: 3, borderColor: '#E49B54' },
  time: { fontSize: 18, fontWeight: 'bold', color: '#E49B54' },
  image: { width: 260, height: 260, resizeMode: 'contain', marginVertical: 15 },
  celebrate: { fontSize: 80, marginVertical: 15 },
  taskTitle: { fontSize: 24, fontWeight: 'bold', color: '#355B49' },
  description: { fontSize: 15, color: '#718477', marginTop: 8, textAlign: 'center' },
  nextBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F7F2',
    borderRadius: 14,
    padding: 12,
    marginTop: 18,
    width: '100%',
  },
  nextImage: { width: 64, height: 64, resizeMode: 'contain' },
  nextInfo: { marginLeft: 12, flex: 1 },
  nextLabel: { fontSize: 13, color: '#E49B54', fontWeight: 'bold' },
  nextTitle: { fontSize: 17, color: '#355B49', fontWeight: 'bold', marginTop: 2 },
  button: {
    backgroundColor: '#DDEFE0',
    padding: 16,
    borderRadius: 12,
    marginTop: 18,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: { color: '#356B46', fontWeight: 'bold', fontSize: 16 },
  secondaryButton: {
    borderWidth: 2,
    borderColor: '#DDEFE0',
    padding: 14,
    borderRadius: 12,
    marginTop: 18,
    width: '100%',
    alignItems: 'center',
  },
  secondaryButtonText: { color: '#356B46', fontWeight: 'bold', fontSize: 15 },
  pressed: { opacity: 0.7 },
});
