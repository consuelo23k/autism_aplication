import type { ImageSourcePropType } from 'react-native';

export type Task = {
  id: string;
  time: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
};

export const TASKS: Task[] = [
  {
    id: 'dentes',
    time: '08:00',
    title: 'Escovar os dentes',
    description: 'Vamos deixar os dentinhos limpinhos!',
    image: require('@/assets/images/escovando_os_dentes.png'),
  },
  {
    id: 'cafe',
    time: '08:15',
    title: 'Tomar café da manhã',
    description: 'Vamos tomar um café gostoso!',
    image: require('@/assets/images/café_da_manhã.png'),
  },
  {
    id: 'dever',
    time: '08:45',
    title: 'Dever de Casa',
    description: 'Vamos fazer a tarefinha!',
    image: require('@/assets/images/dever_de_casa.png'),
  },
  {
    id: 'brincar',
    time: '09:30',
    title: 'Brincar',
    description: 'Hora de Brincar!',
    image: require('@/assets/images/brincar.png'),
  },
];
