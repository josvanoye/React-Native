/**
 * theme — extiende el theme original con los alias que usan los nuevos archivos:
 *   colors (con lilac, shadow, purpleXL, etc.) y fonts (bold, extra, black, semibold, regular)
 */
import { Platform, ViewStyle } from 'react-native';
export * from './theme'; // re-exporta Colors, Fonts, Spacing originales

// Alias de colores para los nuevos archivos del equipo
export const colors = {
  bg: '#FAF7F2',
  card: '#FFFFFF',
  purple: '#4A1D96',
  purpleL: '#7C3AED',
  purpleXL: '#3B0764',
  lilac: '#EDE9FE',      // nuevo
  cream: '#F4EFFC',
  textMute: '#8B7BAA',
  textMid: '#5B4B75',
  border: '#E5DCF5',
  text: '#1E0A40',
  red: '#DC2626',
  green: '#10B981',
  amber: '#D97706',
  admin: '#1E1B4B',
};

// Alias de fuentes (los nuevos archivos usan fonts.bold, fonts.extra, etc.)
export const fonts = {
  regular: Platform.select({ ios: 'System', default: 'sans-serif' }),
  bold: Platform.select({ ios: 'System', default: 'sans-serif-medium' }),
  semibold: Platform.select({ ios: 'System', default: 'sans-serif-medium' }),
  extra: Platform.select({ ios: 'System', default: 'sans-serif-black' }),
  black: Platform.select({ ios: 'System', default: 'sans-serif-black' }),
};

// Sombra compartida
export const shadow: ViewStyle = Platform.select({
  ios: { shadowColor: '#4A1D96', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  default: { elevation: 3 },
}) ?? {};
