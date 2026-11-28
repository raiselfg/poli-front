import type { RequestStatus } from './schemas';

export const statusLabels: Record<RequestStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  clarifying: 'На уточнении',
  quote_sent: 'Расчёт отправлен',
  waiting_reply: 'Ожидает ответа',
  completed: 'Завершена',
  cancelled: 'Отменена',
};
