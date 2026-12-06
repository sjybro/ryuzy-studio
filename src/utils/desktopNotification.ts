/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Browser Desktop Notification Handler
 */

export async function requestDesktopNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    return true;
  }
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
}

export function showDesktopNotification(
  title: string,
  options?: {
    body?: string;
    icon?: string;
    tag?: string;
  }
) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    const notification = new Notification(title, {
      body: options?.body || 'Google Sheets updated in real-time',
      icon: options?.icon || '/logo/RYUZY_Logo_Horizontal.png',
      tag: options?.tag || 'sheet-update',
    });

    // Auto close after 5 seconds
    setTimeout(() => {
      notification.close();
    }, 5000);
  } catch (err) {
    // Ignore notification errors in restricted contexts
  }
}
