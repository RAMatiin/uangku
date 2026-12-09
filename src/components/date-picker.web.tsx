import { createElement } from 'react';

import { parseISODate, toISODate } from '@/lib/dates';
import { colors, fonts, radius } from '@/theme';

/**
 * Web replacement for `@react-native-community/datetimepicker`, which renders
 * nothing on web. Uses the browser's native date input instead.
 */
export interface DateTimePickerEvent {
  type: 'set' | 'neutralButtonPressed' | 'dismissed';
}

interface DatePickerProps {
  value: Date;
  mode?: 'date';
  display?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  onChange?: (event: DateTimePickerEvent, date?: Date) => void;
}

export default function DateTimePicker({
  value,
  minimumDate,
  maximumDate,
  onChange,
}: DatePickerProps) {
  const handleChange = (event: { target: { value: string } }) => {
    const next = event.target.value;
    if (!next) {
      onChange?.({ type: 'dismissed' });
      return;
    }
    onChange?.({ type: 'set' }, parseISODate(next));
  };

  return createElement('input', {
    type: 'date',
    value: toISODate(value),
    min: minimumDate ? toISODate(minimumDate) : undefined,
    max: maximumDate ? toISODate(maximumDate) : undefined,
    onChange: handleChange,
    'aria-label': 'Pilih tanggal',
    style: {
      width: '100%',
      boxSizing: 'border-box',
      minHeight: 48,
      fontFamily: `${fonts.medium}, system-ui, -apple-system, sans-serif`,
      fontSize: 16,
      color: colors.ink,
      backgroundColor: colors.surface,
      border: `1px solid ${colors.lineStrong}`,
      borderRadius: radius.sm,
      padding: '12px 14px',
      outline: 'none',
    },
  });
}
