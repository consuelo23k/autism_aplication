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
  {
    id: 'guardar',
    time: '11:00',
    title: 'Guardar os brinquedos',
    description: 'Hora de guardar os brinquedos!',
    image: require('@/assets/images/guardar_os_brinquedos.png'),
  },
  {
    id: 'banho',
    time: '11:20',
    title: 'Tomar banho',
    description: 'Hora de tomar banho!',
    image: require('@/assets/images/tomar_banho.png'),
  },
  {
    id: 'roupa',
    time: '11:40',
    title: 'Trocar de roupa',
    description: 'Hora de se vestir!',
    image: require('@/assets/images/trocar_de_roupa.png'),
  },
  {
    id: 'almoco',
    time: '12:00',
    title: 'Almoçar',
    description: 'Hora de comer!',
    image: require('@/assets/images/almocar.png'),
  },
  {
    id: 'escola',
    time: '12:30',
    title: 'Ir para a escola',
    description: 'Hora da escola!',
    image: require('@/assets/images/ir_para_escola.png'),
  },
];
