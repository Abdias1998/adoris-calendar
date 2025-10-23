import type { ALARM_SOUNDS } from './constants';

export type AlarmSound = typeof ALARM_SOUNDS[number]['id'];

export type CalendarTheme = 'spiritual' | 'minimalist' | 'cosmic';

export interface CalendarPreferences {
    theme: CalendarTheme;
    showTaskCount: boolean;
    showSpiritualAttributes: boolean;
}

export interface Task {
  id: string;
  text: string;
  time: string; // "HH:mm"
  isCompleted: boolean;
  reminderDateTime: string; // ISO String
  alarmSound?: AlarmSound;
  // Date identifiers
  year: number;
  monthIndex: number;
  dayOfMonth: number;
}

export interface DayIdentifier {
  dayOfMonth: number;
  monthIndex: number;
  year: number;
}

export interface AdorisDate {
    year: number;
    monthIndex: number;
    day: number;
}

export interface TimeZone {
  city: string;
  country: string;
  flag: string;
  timeZone: string;
}