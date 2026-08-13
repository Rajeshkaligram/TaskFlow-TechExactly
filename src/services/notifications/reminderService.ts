import notifee, {
  AndroidImportance,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import type { Task } from '../../types/task';

const CHANNEL_ID = 'task-reminders';

export async function setupNotifications() {
  await notifee.requestPermission();

  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'Task Reminders',
    importance: AndroidImportance.HIGH,
  });
}

export async function scheduleTaskReminder(task: Task) {
  if (!task.reminderAt) {
    return;
  }

  const triggerTime = new Date(task.reminderAt).getTime();
  if (Number.isNaN(triggerTime) || triggerTime <= Date.now()) {
    return;
  }

  // Cancel any previous schedule for this task first
  await cancelTaskReminder(task.id);

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: triggerTime,
  };

  await notifee.createTriggerNotification(
    {
      id: task.id,
      title: 'Task reminder',
      body: task.title,
      android: {
        channelId: CHANNEL_ID,
        pressAction: { id: 'default' },
      },
      data: {
        taskId: task.id,
      },
    },
    trigger,
  );
}

export async function cancelTaskReminder(taskId: string) {
  try {
    await notifee.cancelNotification(taskId);
  } catch {
    // nothing scheduled
  }
}
