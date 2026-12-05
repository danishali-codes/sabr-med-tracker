import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles, useTheme } from '../theme';
import { PressableScale, Text } from './ui';

export function Screen({
  title,
  subtitle,
  right,
  header,
  children,
  ...props
}: ScrollViewProps & { title: string; subtitle?: string; right?: ReactNode; header?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const c = useTheme();
  const s = useStyles();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        {...props}
        contentContainerStyle={[{ paddingTop: insets.top + 12, paddingBottom: 24, paddingHorizontal: 16 }, props.contentContainerStyle]}
      >
        {header ?? (
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text accessibilityRole="header" style={s.title}>{title}</Text>
              {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
            </View>
            {right ?? <SettingsButton />}
          </View>
        )}
        {children}
      </ScrollView>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { bottom: undefined, height: insets.top, backgroundColor: c.bg }]} />
    </View>
  );
}

/**
 * Scrollable page under a header (Settings, the medication editor and so on). Android draws
 * the app under the navigation bar, so the last item gets the bar's height on top of the usual gap.
 */
export function PageScroll({ contentContainerStyle, ...props }: ScrollViewProps) {
  const insets = useSafeAreaInsets();
  const own = StyleSheet.flatten(contentContainerStyle) ?? {};
  const bottom = typeof own.paddingBottom === 'number' ? own.paddingBottom : 40;
  return <ScrollView {...props} contentContainerStyle={[{ padding: 16 }, own, { paddingBottom: bottom + insets.bottom }]} />;
}

export function RoundButton({ icon, onPress, label }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void; label: string }) {
  const c = useTheme();
  const s = useStyles();
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} haptic style={s.round}>
      <Ionicons name={icon} size={22} color={c.text} />
    </PressableScale>
  );
}

function SettingsButton() {
  return <RoundButton icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />;
}

const useStyles = makeStyles((c) => ({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 18, gap: 10 },
  subtitle: { fontSize: 14, fontWeight: '700', color: c.muted },
  title: { fontSize: 28, fontWeight: '900', color: c.text, letterSpacing: -0.5 },
  round: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: c.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: c.border,
  },
}));
