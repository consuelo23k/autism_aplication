import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  AppState,
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ActivitiesModal } from "@/components/activities-modal";
import { PinModal } from "@/components/pin-modal";
import { useAuth } from "@/context/auth";
import { TASKS, type Task } from "@/data/tasks";
import { useDailyProgress } from "@/hooks/use-daily-progress";
import { scheduleTaskReminders } from "@/lib/notifications";

type PinAction = "complete" | "restart" | "parent" | null;

const TEST_TASK = TASKS.find((t) => t.id === "cafe") ?? TASKS[0];

const LAST_TASK_WINDOW_MIN = 60;

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function useNow() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 20_000);
    const sub = AppState.addEventListener(
      "change",
      (s) => s === "active" && tick(),
    );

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
  const [testLock, setTestLock] = useState(false);

  // Área protegida da mãe
  const [parentMode, setParentMode] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);

  const now = useNow();
  const dateKey = getDateKey(now);
  const storageKey = `task-observations-${dateKey}`;

  // Carrega as observações do dia quando a mãe entra na área protegida.
  useEffect(() => {
    if (!parentMode) return;

    let cancelled = false;

    async function loadNotes() {
      setNotesLoaded(false);
      setStorageError(false);
      setNotes({});

      try {
        const saved = await SecureStore.getItemAsync(storageKey);

        if (!cancelled && saved) {
          setNotes(JSON.parse(saved));
        }
      } catch {
        if (!cancelled) setStorageError(true);
      } finally {
        if (!cancelled) setNotesLoaded(true);
      }
    }

    loadNotes();

    return () => {
      cancelled = true;
    };
  }, [parentMode, storageKey]);

  // Atualiza o texto e salva automaticamente no armazenamento seguro.
  const handleNoteChange = async (taskId: string, value: string) => {
    const updatedNotes = {
      ...notes,
      [taskId]: value,
    };

    setNotes(updatedNotes);

    try {
      await SecureStore.setItemAsync(storageKey, JSON.stringify(updatedNotes));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  };

  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const windowIndex = TASKS.findIndex((t, i) => {
    const start = toMinutes(t.time);
    const end = TASKS[i + 1]
      ? toMinutes(TASKS[i + 1].time)
      : start + LAST_TASK_WINDOW_MIN;

    return nowMinutes >= start && nowMinutes < end;
  });

  const inWindow: Task | undefined = TASKS[windowIndex];

  const current = sequence
    ? TASKS.find((t) => !done.includes(t.id))
    : inWindow && !done.includes(inWindow.id)
      ? inWindow
      : undefined;

  const next: Task | undefined = sequence
    ? undefined
    : TASKS.find((t) => toMinutes(t.time) > nowMinutes && !done.includes(t.id));

  const allDone = done.length >= TASKS.length;

  const lockedTask: Task | undefined = testLock
    ? TEST_TASK
    : loaded
      ? current
      : undefined;

  const locked = !!lockedTask;

  useEffect(() => {
    scheduleTaskReminders(TASKS, profile?.childName)
      .then((ok) => setNotifDenied(!ok))
      .catch(() => setNotifDenied(true));
  }, [profile?.childName]);

  useEffect(() => {
    if (!locked || parentMode) return;

    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);

    return () => sub.remove();
  }, [locked, parentMode]);

  const handlePinSuccess = () => {
    if (pinAction === "complete") {
      if (testLock) setTestLock(false);
      else if (current) markDone(current.id);
    }

    if (pinAction === "restart") restart();

    if (pinAction === "parent") {
      setParentMode(true);
    }

    setPinAction(null);
  };

  const title = profile?.childName
    ? `Rotina de ${profile.childName}`
    : "Minha rotina";

  const pinModal = pinAction !== null && (
    <PinModal
      visible
      savedPin={profile?.pin ?? null}
      onSuccess={handlePinSuccess}
      onCancel={() => setPinAction(null)}
    />
  );

  // Área exclusiva da mãe: só é exibida depois da confirmação do PIN.
  if (parentMode) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />

        <ScrollView contentContainerStyle={styles.parentContent}>
          <View style={styles.parentHeader}>
            <Text style={styles.parentEmoji}>📝</Text>
            <Text style={styles.parentTitle}>Área da Mamãe</Text>
            <Text style={styles.parentSubtitle}>
              Registre como foi o dia da criança.
            </Text>
            <Text style={styles.dateText}>
              Observações de {dateKey.split("-").reverse().join("/")}
            </Text>
          </View>

          <View style={styles.parentNotice}>
            <Text style={styles.parentNoticeText}>
              🔒 Estas anotações são privadas e ficam salvas neste celular.
            </Text>
          </View>

          {storageError && (
            <Text style={styles.errorText}>
              Não foi possível acessar ou salvar as observações. Verifique o
              armazenamento do aplicativo.
            </Text>
          )}

          {!notesLoaded ? (
            <Text style={styles.loadingText}>Carregando observações...</Text>
          ) : (
            TASKS.map((task) => (
              <View key={task.id} style={styles.observationCard}>
                <View style={styles.observationTask}>
                  <Image
                    source={task.image}
                    style={styles.observationImage}
                    accessibilityLabel={task.title}
                  />

                  <View style={styles.observationInfo}>
                    <Text style={styles.observationTime}>{task.time}</Text>
                    <Text style={styles.observationTitle}>{task.title}</Text>
                  </View>
                </View>

                <Text style={styles.observationLabel}>
                  Como a criança realizou esta atividade?
                </Text>

                <TextInput
                  value={notes[task.id] ?? ""}
                  onChangeText={(value) => handleNoteChange(task.id, value)}
                  placeholder="Ex.: Realizou sozinha, precisou de ajuda ou não quis realizar. Conte o motivo..."
                  placeholderTextColor="#9AA99D"
                  multiline
                  textAlignVertical="top"
                  style={styles.observationInput}
                />
              </View>
            ))
          )}

          <Pressable
            onPress={() => setParentMode(false)}
            style={({ pressed }) => [
              styles.closeParentButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.closeParentButtonText}>
              Voltar para a agenda
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  // Tela de bloqueio da criança.
  if (lockedTask) {
    return (
      <View style={styles.lockScreen}>
        <StatusBar hidden />

        {testLock && <Text style={styles.testBadge}>MODO TESTE</Text>}

        <Text style={styles.lockHint}>
          {profile?.childName
            ? `${profile.childName}, agora é hora de:`
            : "Agora é hora de:"}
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
          onPress={() => setPinAction("complete")}
          style={({ pressed }) => [
            styles.lockButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.lockButtonText}>✓ Terminei!</Text>
        </Pressable>

        <Text style={styles.lockFooter}>
          A mamãe digita a senha para liberar o celular 🔒
        </Text>

        <Pressable
          onPress={() => setPinAction("parent")}
          style={styles.parentAccessButton}
        >
          <Text style={styles.parentAccessText}>Área da Mamãe 🔐</Text>
        </Pressable>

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
            accessibilityLabel="Testar bloqueio"
          >
            <Text style={styles.testButtonText}>🔒 Testar bloqueio</Text>
          </Pressable>

          <Pressable
            onPress={() => setPinAction("parent")}
            style={styles.parentButton}
          >
            <Text style={styles.parentButtonText}>👩 Área da Mamãe</Text>
          </Pressable>

          <Pressable
            onPress={logout}
            style={styles.logout}
            accessibilityLabel="Sair"
          >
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
        style={({ pressed }) => [styles.progress, pressed && styles.pressed]}
      >
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>Minhas atividades</Text>
          <Text style={styles.progressLink}>Ver todas ›</Text>
        </View>

        <Text style={styles.progressCount}>
          {done.length} de {TASKS.length} concluídas
        </Text>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${(done.length / TASKS.length) * 100}%` },
            ]}
          />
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
          As notificações estão desligadas. Ative nas configurações do celular
          para ouvir o aviso de cada atividade.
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
            <Image
              source={next.image}
              style={styles.nextImage}
              accessibilityLabel={next.title}
            />

            <View style={styles.nextInfo}>
              <Text style={styles.nextLabel}>Próxima às {next.time}</Text>
              <Text style={styles.nextTitle}>{next.title}</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.task}>
          <Text style={styles.celebrate}>{allDone ? "🎉" : "🌙"}</Text>
          <Text style={styles.taskTitle}>
            {allDone ? "Parabéns!" : "Por hoje é só!"}
          </Text>

          <Text style={styles.description}>
            {allDone
              ? "Você fez todas as atividades de hoje!"
              : `Hoje você fez ${done.length} de ${TASKS.length} atividades. Amanhã tem mais!`}
          </Text>

          <Pressable
            onPress={() => setPinAction("restart")}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Recomeçar rotina</Text>
          </Pressable>
        </View>
      )}

      {pinModal}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7F2" },
  content: { padding: 20, paddingBottom: 40 },
  header: { marginTop: 40, marginBottom: 25 },
  topActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  testButton: {
    backgroundColor: "#FFF4E5",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  testButtonText: { color: "#9A5B13", fontSize: 12, fontWeight: "bold" },
  parentButton: {
    backgroundColor: "#E5F0E6",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  parentButtonText: { color: "#355B49", fontSize: 12, fontWeight: "bold" },
  logout: { paddingVertical: 6, paddingHorizontal: 12 },
  logoutText: { color: "#718477", fontSize: 14 },

  lockScreen: {
    flex: 1,
    backgroundColor: "#FFF8EF",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  testBadge: {
    position: "absolute",
    top: 40,
    backgroundColor: "#E49B54",
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    overflow: "hidden",
  },
  lockHint: { fontSize: 18, color: "#718477" },
  lockTime: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#E49B54",
    marginTop: 6,
  },
  lockImage: {
    width: 300,
    height: 300,
    resizeMode: "contain",
    marginVertical: 16,
  },
  lockTitle: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#355B49",
    textAlign: "center",
  },
  lockButton: {
    backgroundColor: "#7DBE8C",
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 28,
    width: "100%",
    alignItems: "center",
  },
  lockButtonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 20 },
  lockFooter: {
    fontSize: 13,
    color: "#A5B3A9",
    marginTop: 16,
    textAlign: "center",
  },
  parentAccessButton: { marginTop: 22, padding: 10 },
  parentAccessText: {
    color: "#718477",
    fontSize: 14,
    fontWeight: "bold",
  },

  title: { fontSize: 28, fontWeight: "bold", color: "#355B49" },
  subtitle: { fontSize: 16, color: "#718477", marginTop: 8 },
  progress: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressText: { fontSize: 17, fontWeight: "bold", color: "#355B49" },
  progressLink: { fontSize: 14, fontWeight: "bold", color: "#E49B54" },
  progressCount: { fontSize: 14, color: "#718477", marginTop: 8 },
  progressBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: "#E6EEE6",
    marginTop: 12,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: "#7DBE8C" },
  warning: {
    backgroundColor: "#FFF4E5",
    color: "#9A5B13",
    padding: 14,
    borderRadius: 12,
    marginBottom: 18,
    fontSize: 14,
  },
  task: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 20,
    marginBottom: 18,
    alignItems: "center",
  },
  celebrate: { fontSize: 80, marginVertical: 15 },
  taskTitle: { fontSize: 24, fontWeight: "bold", color: "#355B49" },
  description: {
    fontSize: 15,
    color: "#718477",
    marginTop: 8,
    textAlign: "center",
  },
  nextBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F7F2",
    borderRadius: 14,
    padding: 12,
    marginTop: 18,
    width: "100%",
  },
  nextImage: { width: 64, height: 64, resizeMode: "contain" },
  nextInfo: { marginLeft: 12, flex: 1 },
  nextLabel: { fontSize: 13, color: "#E49B54", fontWeight: "bold" },
  nextTitle: {
    fontSize: 17,
    color: "#355B49",
    fontWeight: "bold",
    marginTop: 2,
  },
  secondaryButton: {
    borderWidth: 2,
    borderColor: "#DDEFE0",
    padding: 14,
    borderRadius: 12,
    marginTop: 18,
    width: "100%",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#356B46",
    fontWeight: "bold",
    fontSize: 15,
  },

  // Área da mamãe
  parentContent: { padding: 20, paddingBottom: 50 },
  parentHeader: { alignItems: "center", marginTop: 30, marginBottom: 20 },
  parentEmoji: { fontSize: 48, marginBottom: 8 },
  parentTitle: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#355B49",
  },
  parentSubtitle: {
    fontSize: 15,
    color: "#718477",
    marginTop: 8,
    textAlign: "center",
  },
  dateText: {
    fontSize: 13,
    color: "#9A5B13",
    marginTop: 10,
    fontWeight: "bold",
  },
  parentNotice: {
    backgroundColor: "#E5F0E6",
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  parentNoticeText: {
    color: "#355B49",
    fontSize: 13,
    textAlign: "center",
  },
  observationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  observationTask: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  observationImage: { width: 76, height: 76, resizeMode: "contain" },
  observationInfo: { flex: 1, marginLeft: 12 },
  observationTime: {
    fontSize: 14,
    color: "#E49B54",
    fontWeight: "bold",
  },
  observationTitle: {
    fontSize: 17,
    color: "#355B49",
    fontWeight: "bold",
    marginTop: 4,
  },
  observationLabel: {
    fontSize: 14,
    color: "#355B49",
    fontWeight: "bold",
    marginBottom: 8,
  },
  observationInput: {
    minHeight: 105,
    backgroundColor: "#F4F7F2",
    borderWidth: 1,
    borderColor: "#DDE8DD",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: "#355B49",
  },
  loadingText: {
    textAlign: "center",
    color: "#718477",
    padding: 20,
  },
  errorText: {
    color: "#A33A32",
    backgroundColor: "#FCEBE9",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  closeParentButton: {
    backgroundColor: "#7DBE8C",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  closeParentButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  pressed: { opacity: 0.7 },
});
