import { DailyPrayerTimes, PrayerReminderSettings } from '../../types';

const FIRED_REMINDERS_KEY = 'salah_fired_reminders_v1';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermissionState(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

function getFiredSet(): Set<string> {
  try {
    const raw = window.localStorage.getItem(FIRED_REMINDERS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.slice(-50)) : new Set();
  } catch {
    return new Set();
  }
}

function markFired(key: string): void {
  try {
    const set = getFiredSet();
    set.add(key);
    window.localStorage.setItem(FIRED_REMINDERS_KEY, JSON.stringify(Array.from(set).slice(-50)));
  } catch {
    // ignore quota errors
  }
}

export function checkAndFirePrayerReminder(params: {
  daily: DailyPrayerTimes;
  nowInLocation: Date;
  settings: PrayerReminderSettings;
  localizedPrayerName: (prayer: 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha') => string;
  bodyBuilder: (name: string, time: string, offsetMinutes: number) => string;
}): string | null {
  const { daily, nowInLocation, settings, localizedPrayerName, bodyBuilder } = params;
  if (!settings.enabled) return null;

  const currentMinutes = nowInLocation.getHours() * 60 + nowInLocation.getMinutes();
  const prayers: Array<'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'> = [
    'Fajr',
    'Dhuhr',
    'Asr',
    'Maghrib',
    'Isha',
  ];

  for (const prayer of prayers) {
    if (!settings.prayers[prayer]) continue;
    const timeStr = daily.timings[prayer];
    const [h, m] = timeStr.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) continue;
    const targetMinutes = h * 60 + m - (settings.offsetMinutes || 0);

    // Fire within a 1-minute window, strictly deduplicated per day/prayer/offset
    if (currentMinutes === targetMinutes) {
      const dedupeKey = `${daily.dateString}_${prayer}_${settings.offsetMinutes}`;
      if (getFiredSet().has(dedupeKey)) continue;
      markFired(dedupeKey);

      const label = localizedPrayerName(prayer);
      const body = bodyBuilder(label, timeStr, settings.offsetMinutes || 0);

      if (getNotificationPermissionState() === 'granted') {
        try {
          new Notification(label, {
            body,
            tag: dedupeKey,
            icon: './icon.svg',
          });
        } catch {
          // ignore if Notification constructor blocked in iframe
        }
      }

      return body;
    }
  }

  return null;
}

export function sendTestNotification(title: string, body: string): boolean {
  if (getNotificationPermissionState() !== 'granted') return false;
  try {
    new Notification(title, { body, icon: './icon.svg', tag: 'salah_test_reminder' });
    return true;
  } catch {
    return false;
  }
}
