import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Minha rotina ☀️</Text>
        <Text style={styles.subtitle}>Vamos começar nosso dia!</Text>
      </View>

      <View style={styles.progress}>
        <Text style={styles.progressText}>Minhas atividades</Text>
        <Text style={styles.progressCount}>0 de 3 concluídas</Text>
      </View>

      <View style={styles.task}>
        <Text style={styles.time}>08:00</Text>

        <Image
          source={require("../../assets/images/escovando_os_dentes.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Escovar os dentes</Text>
        <Text style={styles.description}>
          Vamos deixar os dentinhos limpinhos!
        </Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>

      <View style={styles.task}>
        <Text style={styles.time}>08:15</Text>
        <Image
          source={require("../../assets/images/café_da_manhã.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Tomar café da manhã</Text>
        <Text style={styles.description}>Vamos tomar um café gostoso!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>

      <View style={styles.task}>
        <Text style={styles.time}>08:45</Text>
        <Image
          source={require("../../assets/images/dever_de_casa.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Dever de Casa</Text>
        <Text style={styles.description}>Vamos fazer a tarefinha!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>

      <View style={styles.task}>
        <Text style={styles.time}>09:30</Text>
        <Image
          source={require("../../assets/images/brincar.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Brincar</Text>
        <Text style={styles.description}>Hora de Brincar!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>

      <View style={styles.task}>
        <Text style={styles.time}>11:00</Text>
        <Image
          source={require("../../assets/images/guardar_os_brinquedos.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}></Text>
        <Text style={styles.description}>Guardar os Brinquedos!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>
      <View style={styles.task}>
        <Text style={styles.time}>11:20</Text>
        <Image
          source={require("../../assets/images/tomar_banho.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Tomar Banho</Text>
        <Text style={styles.description}>Hora de Tomar Banho!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>
      <View style={styles.task}>
        <Text style={styles.time}>11:40</Text>
        <Image
          source={require("../../assets/images/trocar_de_roupa.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Trocar de Roupa</Text>
        <Text style={styles.description}>Hora de se Vestir!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>
      <View style={styles.task}>
        <Text style={styles.time}>12:00</Text>
        <Image
          source={require("../../assets/images/almocar.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Almoçar</Text>
        <Text style={styles.description}>Hora de Comer!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>
      <View style={styles.task}>
        <Text style={styles.time}>12:30</Text>
        <Image
          source={require("../../assets/images/ir_para_escola.png")}
          style={styles.image}
        />

        <Text style={styles.taskTitle}>Escola</Text>
        <Text style={styles.description}>Hora da Escola!</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>✓ Tarefa concluída</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F2",
    padding: 20,
  },

  header: {
    marginTop: 40,
    marginBottom: 25,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#355B49",
  },

  subtitle: {
    fontSize: 16,
    color: "#718477",
    marginTop: 8,
  },

  progress: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
  },

  progressText: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#355B49",
  },

  progressCount: {
    fontSize: 14,
    color: "#718477",
    marginTop: 8,
  },

  task: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 20,
    marginBottom: 18,
    alignItems: "center",
  },

  time: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#E49B54",
  },

  image: {
    width: 200,
    height: 200,
    resizeMode: "contain",
    marginVertical: 15,
  },

  illustration: {
    fontSize: 65,
    marginVertical: 15,
  },

  taskTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#355B49",
  },

  description: {
    fontSize: 14,
    color: "#718477",
    marginTop: 8,
    textAlign: "center",
  },

  button: {
    backgroundColor: "#DDEFE0",
    padding: 14,
    borderRadius: 12,
    marginTop: 18,
    width: "100%",
    alignItems: "center",
  },

  buttonText: {
    color: "#356B46",
    fontWeight: "bold",
    fontSize: 15,
  },
});
