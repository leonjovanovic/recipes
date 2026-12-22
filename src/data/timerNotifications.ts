import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';

import {
  alertChanges,
  type KnownAlert,
  type TimerAlert,
  type TimerAlertPlan,
} from '@/core/timerAlerts';

const CHANNEL_ID = 'timers';
const BUZZ = [0, 400, 200, 400, 200, 400];
/** Expo Go refuses the custom channel (as in the workout app) and a browser has no alerts, so they run only in the real app. */
const ALERTS_ON = !isRunningInExpoGo() && Platform.OS !== 'web';
const NO_ALERTS: TimerAlertPlan = { upcoming: [], ringing: [] };

/** A timer alert that rang while the app was open, for the in-app banner. */
export type RangAlert = Pick<TimerAlert, 'recipeId' | 'stepIndex' | 'title' | 'body'>;

let channelReady: Promise<unknown> | undefined;
let lastSync: Promise<void> = Promise.resolve();

/**
 * Sets up timer alerts once: their Android channel (pops up, sound and vibration, shown on the lock
 * screen), and that an alert arriving while the app is open only plays its sound, because the app
 * shows its own banner then.
 */
export function setUpTimerNotifications(): Promise<unknown> {
  if (!ALERTS_ON) return Promise.resolve();
  channelReady ??= Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Cooking timers',
    description: 'Rings when a cooking timer runs out.',
    importance: AndroidImportance.HIGH,
    vibrationPattern: BUZZ,
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
  });
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  return channelReady;
}

/**
 * Asks Android whether Cookbook may send notifications, when the app opens and when a timer starts.
 * Android shows the question until Leon allows it or has refused twice. Don't check for the status
 * "undetermined": Android 13+ already reports "denied" before it was ever asked.
 */
export async function askForTimerNotifications(): Promise<void> {
  if (!ALERTS_ON) return;
  await setUpTimerNotifications();
  const current = await Notifications.getPermissionsAsync();
  if (!current.granted && current.canAskAgain) await Notifications.requestPermissionsAsync();
}

/**
 * Makes the phone's scheduled and shown alerts for one recipe match the plan. Runs one after
 * another: two quick changes (+1, +1) could otherwise overlap, and the older plan would win.
 */
export function syncTimerAlerts(recipeId: string, plan: TimerAlertPlan): Promise<void> {
  if (!ALERTS_ON) return Promise.resolve();
  lastSync = lastSync.catch(() => undefined).then(() => applyPlan(recipeId, plan));
  return lastSync;
}

async function applyPlan(recipeId: string, plan: TimerAlertPlan): Promise<void> {
  await setUpTimerNotifications();
  const [scheduled, shown] = await Promise.all([
    Notifications.getAllScheduledNotificationsAsync(),
    Notifications.getPresentedNotificationsAsync(),
  ]);
  const changes = alertChanges(
    recipeId,
    plan,
    scheduled.map((request) => known(request.identifier, request.content.data)),
    shown.map((notification) => known(notification.request.identifier, {})),
  );
  await Promise.all([
    ...changes.cancel.map((id) => Notifications.cancelScheduledNotificationAsync(id)),
    ...changes.dismiss.map((id) => Notifications.dismissNotificationAsync(id)),
  ]);
  await Promise.all(changes.schedule.map(schedule));
}

/** Removes all alerts of a recipe (cooking stopped or finished, or Sync replaced the recipe). */
export function cancelTimerAlerts(recipeId: string): Promise<void> {
  return syncTimerAlerts(recipeId, NO_ALERTS);
}

/** Calls `listener` when a timer alert rings while the app is open. Returns the unsubscribe. */
export function onTimerAlertWhileOpen(listener: (alert: RangAlert) => void): () => void {
  if (!ALERTS_ON) return () => undefined;
  const subscription = Notifications.addNotificationReceivedListener((notification) => {
    const { data, title, body } = notification.request.content;
    if (typeof data?.recipeId !== 'string' || typeof data?.stepIndex !== 'number') return;
    listener({
      recipeId: data.recipeId,
      stepIndex: data.stepIndex,
      title: title ?? '',
      body: body ?? '',
    });
  });
  return () => subscription.remove();
}

/**
 * Calls `listener` with the recipe when Leon taps a timer alert, also when that tap opened the app.
 * Each tap counts once. Returns the unsubscribe.
 */
export function onTimerAlertTapped(listener: (recipeId: string) => void): () => void {
  if (!ALERTS_ON) return () => undefined;
  let handled: string | undefined;
  const open = ({ notification }: Notifications.NotificationResponse) => {
    const tap = `${notification.request.identifier}|${notification.date}`;
    if (tap === handled) return;
    handled = tap;
    Notifications.clearLastNotificationResponse();
    const recipeId = notification.request.content.data?.recipeId;
    if (typeof recipeId === 'string') listener(recipeId);
  };
  const subscription = Notifications.addNotificationResponseReceivedListener(open);
  const openedBy = Notifications.getLastNotificationResponse();
  if (openedBy) open(openedBy);
  return () => subscription.remove();
}

function schedule(alert: TimerAlert): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    identifier: alert.id,
    content: {
      title: alert.title,
      body: alert.body,
      data: { recipeId: alert.recipeId, stepIndex: alert.stepIndex, at: alert.at },
      vibrate: BUZZ,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: alert.at,
      channelId: CHANNEL_ID,
      delivery: 'alarmClock',
    },
  });
}

function known(id: string, data: Record<string, unknown> | undefined): KnownAlert {
  return { id, at: typeof data?.at === 'number' ? data.at : undefined };
}
