import { Asset } from "expo-asset";
import { useVideoPlayer, VideoView } from "expo-video";
import { useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Task } from "@/data/tasks";

type Props = {
  visible: boolean;
  tasks: Task[];
  /** ids das atividades já concluídas hoje. */
  done: string[];
  /** id da atividade do momento, destacada na lista. */
  currentId?: string;
  onClose: () => void;
};

/** Identifica se o arquivo carregado é um vídeo. */
function isVideoFile(source: Task["image"]): boolean {
  const asset = Asset.fromModule(source as number);
  return asset.type?.toLowerCase() === "mp4";
}

/** Lista de todas as atividades do dia; tocar numa delas mostra os detalhes. */
export function ActivitiesModal({
  visible,
  tasks,
  done,
  currentId,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<Task | null>(null);

  const close = () => {
    setSelected(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={selected ? () => setSelected(null) : close}
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + 12,
            paddingBottom: insets.bottom,
          },
        ]}
      >
        <View style={styles.header}>
          {selected ? (
            <Pressable
              onPress={() => setSelected(null)}
              hitSlop={12}
              accessibilityLabel="Voltar para a lista"
            >
              <Text style={styles.headerAction}>‹ Voltar</Text>
            </Pressable>
          ) : (
            <View />
          )}

          <Pressable onPress={close} hitSlop={12} accessibilityLabel="Fechar">
            <Text style={styles.headerAction}>Fechar</Text>
          </Pressable>
        </View>

        {selected ? (
          <ActivityDetails
            task={selected}
            isDone={done.includes(selected.id)}
          />
        ) : (
          <>
            <Text style={styles.title}>Minhas atividades</Text>

            <Text style={styles.subtitle}>
              {done.length} de {tasks.length} concluídas hoje
            </Text>

            <FlatList
              data={tasks}
              keyExtractor={(t) => t.id}
              contentContainerStyle={styles.list}
              renderItem={({ item }) => {
                const isDone = done.includes(item.id);
                const isCurrent = item.id === currentId;
                const isVideo = isVideoFile(item.image);

                return (
                  <Pressable
                    onPress={() => setSelected(item)}
                    accessibilityLabel={`${item.time}, ${item.title}${isDone ? ", concluída" : ""}`}
                    style={({ pressed }) => [
                      styles.row,
                      isCurrent && styles.rowCurrent,
                      isDone && styles.rowDone,
                      pressed && styles.pressed,
                    ]}
                  >
                    {isVideo ? (
                      <View style={styles.rowVideo}>
                        <Image
                          source={item.capa}
                          style={styles.rowImage}
                          resizeMode="contain"
                        />
                      </View>
                    ) : (
                      <Image
                        source={item.image}
                        style={styles.rowImage}
                        resizeMode="contain"
                      />
                    )}

                    <View style={styles.rowInfo}>
                      <Text style={styles.rowTime}>{item.time}</Text>
                      <Text style={styles.rowTitle}>{item.title}</Text>
                    </View>

                    <Text style={styles.rowStatus}>
                      {isDone ? "✅" : isCurrent ? "⏰" : "›"}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </>
        )}
      </View>
    </Modal>
  );
}

/** Exibe a imagem ou reproduz o vídeo da atividade selecionada. */
function ActivityDetails({ task, isDone }: { task: Task; isDone: boolean }) {
  const isVideo = isVideoFile(task.image);

  const player = useVideoPlayer(
    isVideo ? (task.image as number) : null,
    (player) => {
      player.loop = true;

      if (isVideo) {
        player.play();
      }
    },
  );

  return (
    <View style={styles.details}>
      <Text style={styles.detailsTime}>{task.time}</Text>

      {isVideo ? (
        <VideoView
          player={player}
          style={styles.detailsVideo}
          contentFit="contain"
          nativeControls
        />
      ) : (
        <Image
          source={task.image}
          style={styles.detailsImage}
          resizeMode="contain"
          accessibilityLabel={task.title}
        />
      )}

      <Text style={styles.detailsTitle}>{task.title}</Text>

      <Text style={styles.detailsDescription}>{task.description}</Text>

      <Text
        style={[styles.badge, isDone ? styles.badgeDone : styles.badgePending]}
      >
        {isDone ? "✓ Concluída hoje" : "Ainda não feita hoje"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F2",
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  headerAction: {
    fontSize: 16,
    color: "#356B46",
    fontWeight: "bold",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#355B49",
  },

  subtitle: {
    fontSize: 15,
    color: "#718477",
    marginTop: 6,
    marginBottom: 16,
  },

  list: {
    paddingBottom: 24,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },

  rowCurrent: {
    borderColor: "#E49B54",
  },

  rowDone: {
    opacity: 0.6,
  },

  rowImage: {
    width: 64,
    height: 64,
  },

  rowVideo: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#DDEFE0",
    alignItems: "center",
    justifyContent: "center",
  },

  playIcon: {
    fontSize: 25,
    color: "#356B46",
  },

  rowInfo: {
    flex: 1,
    marginLeft: 12,
  },

  rowTime: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#E49B54",
  },

  rowTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#355B49",
    marginTop: 2,
  },

  rowStatus: {
    fontSize: 22,
    color: "#A5B3A9",
    marginLeft: 8,
  },

  pressed: {
    opacity: 0.7,
  },

  details: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 40,
  },

  detailsTime: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#E49B54",
  },

  detailsImage: {
    width: 280,
    height: 280,
    marginVertical: 16,
  },

  detailsVideo: {
    width: 280,
    height: 280,
    marginVertical: 16,
  },

  detailsTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#355B49",
    textAlign: "center",
  },

  detailsDescription: {
    fontSize: 17,
    color: "#718477",
    marginTop: 8,
    textAlign: "center",
  },

  badge: {
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    overflow: "hidden",
    fontWeight: "bold",
    fontSize: 15,
  },

  badgeDone: {
    backgroundColor: "#DDEFE0",
    color: "#356B46",
  },

  badgePending: {
    backgroundColor: "#FFF4E5",
    color: "#9A5B13",
  },
});
