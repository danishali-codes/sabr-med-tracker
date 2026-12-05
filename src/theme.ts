import { createContext, useContext, useMemo } from 'react';
import { StyleSheet } from 'react-native';

export interface Palette {
  dark: boolean;
  bg: string;
  card: string;
  /** Slightly raised surface inside a card (inputs, tags). */
  sunken: string;
  text: string;
  muted: string;
  faint: string;
  border: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  good: string;
  goodSoft: string;
  warn: string;
  warnSoft: string;
  bad: string;
  badSoft: string;
  flame: string;
  ice: string;
  /** The Today card behind the rings. */
  hero: string;
  /** Today's three rings: doses, on time, this week. */
  rings: [string, string, string];
  shadow: string;
  tabBar: string;
}

export const light: Palette = {
  dark: false,
  bg: '#FBF7F1',
  card: '#FFFFFF',
  sunken: '#CBECE3',
  text: '#251C28',
  muted: '#5D5261',
  faint: '#B9B7CC',
  border: '#DED6DF',
  primary: '#07564D',
  primarySoft: '#CBECE3',
  onPrimary: '#FDF8F0',
  good: '#16B582',
  goodSoft: '#DDF7EC',
  warn: '#F29D0C',
  warnSoft: '#FFF1D6',
  bad: '#F04A68',
  badSoft: '#FFE3E9',
  flame: '#FF7A3D',
  ice: '#3AB7F0',
  hero: '#07564D',
  rings: ['#FFFFFF', '#B8F5D9', '#FFD98A'],
  shadow: '#073D36',
  tabBar: '#FFFFFF',
};

export const dark: Palette = {
  dark: true,
  bg: '#17131A',
  card: '#211B24',
  sunken: '#193C36',
  text: '#F7EFF8',
  muted: '#BFB3C2',
  faint: '#4E4E5A',
  border: '#3B303D',
  primary: '#80D9C5',
  primarySoft: '#193C36',
  onPrimary: '#062D27',
  good: '#3DD9A0',
  goodSoft: '#12302A',
  warn: '#FFB940',
  warnSoft: '#33280F',
  bad: '#FF6B85',
  badSoft: '#361721',
  flame: '#FF8A50',
  ice: '#5CC8FF',
  hero: '#073D36',
  rings: ['#FFFFFF', '#9DF0CB', '#FFD27A'],
  shadow: '#000000',
  tabBar: '#211B24',
};

/** Dark mode on pure black, for OLED screens. */
export const black: Palette = {
  ...dark,
  bg: '#000000',
  card: '#0E0E11',
  sunken: '#18181D',
  border: '#1F1F25',
  tabBar: '#0E0E11',
};

export const ThemeContext = createContext<Palette>(light);

export function useTheme(): Palette {
  return useContext(ThemeContext);
}

/** Builds a themed StyleSheet once per palette; use the returned hook inside components. */
type Styles = Parameters<typeof StyleSheet.create>[0];

export function makeStyles<T extends Styles>(fn: (c: Palette) => T & Styles): () => Readonly<T> {
  const cache = new Map<Palette, Readonly<T>>();
  return function useStyles() {
    const c = useTheme();
    return useMemo(() => {
      let s = cache.get(c);
      if (!s) {
        s = StyleSheet.create(fn(c));
        cache.set(c, s);
      }
      return s as Readonly<T>;
    }, [c]);
  };
}

export const radius = { card: 16, button: 12, input: 12, chip: 12, tile: 16, sheet: 24 };

export const FONT = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};

export const MED_COLORS = ['#07564D', '#16B582', '#F29D0C', '#F04A68', '#3AB7F0', '#FF7A3D', '#C04DE8', '#64708A'];

