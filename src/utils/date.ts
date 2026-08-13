import { format, isToday, isTomorrow, parseISO } from 'date-fns';

export function friendlyDate(value?: string | null) {
  if (!value) {
    return null;
  }

  try {
    const date = parseISO(value);
    if (isToday(date)) {
      return `Today ${format(date, 'h:mm a')}`;
    }
    if (isTomorrow(date)) {
      return `Tomorrow ${format(date, 'h:mm a')}`;
    }
    return format(date, 'MMM d, h:mm a');
  } catch {
    return null;
  }
}

export function hoursFromNow(hours: number) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}
