import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { Task } from '@/data/tasks';

const CHANNEL_ID = 'rotina';

// Com o app aberto, a notificação também aparece e toca o som.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Pede permissão e agenda um lembrete diário, com som, no horário de cada tarefa.
 * Retorna false se a mãe negar a permissão.
 */
export async function scheduleTaskReminders(tasks: Task[], childName?: string) {
  // No Android 13+ o pedido de permissão só aparece depois que existe um canal.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Horário das atividades',
      importance: AndroidImportance.MAX,
      sound: 'default',
      vibrationPattern: [0, 400, 200, 400],
    });
  }

  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
  if (!granted) return false;

  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const task of tasks) {
    const [hour, minute] = task.time.split(':').map(Number);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `⏰ ${task.time} – ${task.title}`,
        body: childName ? `${childName}, ${task.description.toLowerCase()}` : task.description,
        sound: 'default',
      },
      trigger:
        Platform.OS === 'android'
          ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL_ID }
          : { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, hour, minute, repeats: true },
    });
  }
  return true;
}
