import { colors as base } from '../common/colors';

export type ThemeColors = {
  primary: string;
  primarySoft: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  border: string;
  placeholder: string;
  danger: string;
  success: string;
  successSoft: string;
  white: string;
  overlay: string;
};

export const lightColors: ThemeColors = {
  primary: base.primary,
  primarySoft: base.secondary,
  background: '#FAFAF9',
  surface: base.white,
  surfaceAlt: base.lightGray,
  text: base.darkNavy,
  textSecondary: base.gray,
  border: '#E5E7EB',
  placeholder: base.placeholder,
  danger: base.red,
  success: base.green,
  successSoft: base.lightGreen,
  white: base.white,
  overlay: 'rgba(15, 23, 42, 0.45)',
};

export const darkColors: ThemeColors = {
  primary: '#FB923C',
  primarySoft: '#7C2D12',
  background: '#0B1220',
  surface: '#111827',
  surfaceAlt: '#1F2937',
  text: '#F9FAFB',
  textSecondary: '#9CA3AF',
  border: '#374151',
  placeholder: '#6B7280',
  danger: '#F87171',
  success: '#4ADE80',
  successSoft: '#14532D',
  white: base.white,
  overlay: 'rgba(0, 0, 0, 0.55)',
};
