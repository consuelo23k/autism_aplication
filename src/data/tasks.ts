import type { ImageSourcePropType } from "react-native";

export type Task = {
  id: string;
  time: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
  capa?: ImageSourcePropType;
};

export const TASKS: Task[] = [
  {
    id: "Dentes",
    time: "08:00",
    title: "Escovar os dentes",
    description: "vamos deixar os dentes limpinhos!",
    image: require("@/assets/videos/escovandoosdentes.mp4"),
    capa: require("@/assets/images/escovando_os_dentes.png"),
  },
  {
    id: "cafe",
    time: "08:15",
    title: "Tomar café da manhã",
    description: "Vamos tomar um café gostoso!",
    image: require("@/assets/images/café_da_manhã.png"),
  },

  {
    id: "dever",
    time: "08:45",
    title: "Dever de Casa",
    description: "Vamos fazer a tarefinha!",
    image: require("@/assets/images/dever_de_casa.png"),
  },
  {
    id: "Brincar",
    time: "08:45",
    title: "Brincar",
    description: "Hora de Bricar!",
    image: require("@/assets/images/brincar.png"),
  },
  {
    id: "guardar",
    time: "11:00",
    title: "Guardar os brinquedos",
    description: "Hora de guardar os brinquedos!",
    image: require("@/assets/videos/guardarosbrinquedos.mp4"),
    capa: require("@/assets/images/guardar_os_brinquedos.png"),
  },
  {
    id: "banho",
    time: "11:20",
    title: "Tomar banho",
    description: "Hora de tomar banho!",
    image: require("@/assets/videos/tomarbanho.mp4"),
    capa: require("@/assets/images/tomar_banho.png"),
  },
  {
    id: "roupa",
    time: "11:40",
    title: "Trocar de roupa",
    description: "Hora de se vestir!",
    image: require("@/assets/images/trocar_de_roupa.png"),
  },
  {
    id: "almoco",
    time: "12:00",
    title: "Almoçar",
    description: "Hora de comer!",
    image: require("@/assets/videos/vamos_comer.mp4"),
    capa: require("@/assets/images/almocar.png"),
  },
  {
    id: "escola",
    time: "12:30",
    title: "Ir para a escola",
    description: "Hora da escola!",
    image: require("@/assets/images/ir_para_escola.png"),
  },
  {
    id: "Banho",
    time: "18:30",
    title: "Banho da noite",
    description: "Vamos tomar banho!",
    image: require("@/assets/videos/tomarbanho.mp4"),
    capa: require("@/assets/images/banhodanoite.png"),
  },
  {
    id: "Pijama",
    time: "18:45",
    title: "Vestir o pijama",
    description: "Vamos colocar o pijama!",
    image: require("@/assets/images/vestirpijama.png"),
  },
  {
    id: "Jantar",
    time: "19:00",
    title: "Jantar em familia",
    description: "Vamos comer!",
    image: require("@/assets/images/jantaremfamilia.png"),
  },
  {
    id: "Dormir",
    time: "21:00",
    title: "Hora de dormir",
    description: "Vamos dormir!",
    image: require("@/assets/images/horadedormir.png"),
  },
];
