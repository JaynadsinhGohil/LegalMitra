import { fetchWithAuth } from './api';

export const reminderService = {
  getReminders: async (token) => {
    const res = await fetchWithAuth('/reminders', {}, token);
    const result = await res.json();
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'Failed to load reminders');
    }
    return result.data?.reminders || result.data || result.reminders || [];
  },

  dismissReminder: async (id, token) => {
    const res = await fetchWithAuth(`/reminders/${id}/dismiss`, {
      method: 'PATCH',
    }, token);
    const result = await res.json();
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'Failed to dismiss reminder');
    }
    return result;
  },
};
