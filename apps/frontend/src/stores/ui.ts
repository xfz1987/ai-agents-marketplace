import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

export type Theme = 'dark' | 'light';

export const themeAtom = atomWithStorage<Theme>('theme', 'dark');
export const sidebarOpenAtom = atom(true);
export const mobileMenuOpenAtom = atom(false);

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

export const notificationsAtom = atom<Notification[]>([]);

export const addNotificationAtom = atom(
  null,
  (get, set, notification: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const notifications = get(notificationsAtom);
    set(notificationsAtom, [...notifications, { ...notification, id }]);

    // Auto remove after duration
    const duration = notification.duration ?? 5000;
    setTimeout(() => {
      const current = get(notificationsAtom);
      set(notificationsAtom, current.filter((n) => n.id !== id));
    }, duration);
  }
);

export const removeNotificationAtom = atom(null, (get, set, id: string) => {
  const notifications = get(notificationsAtom);
  set(notificationsAtom, notifications.filter((n) => n.id !== id));
});
