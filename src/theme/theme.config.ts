import { ThemeName, ThemeStyles } from '../types/proposal.types';

export const themes: Record<ThemeName, ThemeStyles> = {
  modern: {
    primary: 'from-blue-600 to-indigo-600',
    secondary: 'from-purple-600 to-pink-600',
    accent: 'from-cyan-500 to-blue-500',
    background: 'bg-gradient-to-br from-gray-50 via-white to-blue-50',
    card: 'bg-white/90 backdrop-blur-xl',
    border: 'border-gray-200/50'
  },
  dark: {
    primary: 'from-blue-500 to-purple-600',
    secondary: 'from-pink-500 to-orange-500',
    accent: 'from-teal-400 to-blue-500',
    background: 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900',
    card: 'bg-gray-800/90 backdrop-blur-xl',
    border: 'border-gray-700/50'
  },
  vibrant: {
    primary: 'from-pink-500 to-rose-500',
    secondary: 'from-violet-500 to-purple-500',
    accent: 'from-amber-400 to-orange-500',
    background: 'bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50',
    card: 'bg-white/80 backdrop-blur-xl',
    border: 'border-purple-200/50'
  }
};

export const getTheme = (themeName: ThemeName): ThemeStyles => {
  return themes[themeName] || themes.modern;
};

export const DEFAULT_THEME: ThemeName = 'modern';