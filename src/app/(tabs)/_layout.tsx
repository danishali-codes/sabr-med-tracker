import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, Tabs } from 'expo-router';
import { StyleSheet, useWindowDimensions, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../../hooks/useData';
import { FONT, useTheme } from '../../theme';

type IconName = keyof typeof Ionicons.glyphMap;

const icon =
  (name: IconName) =>
  ({ color }: { color: ColorValue }) => <Ionicons name={name} color={color as string} size={22} />;

export default function TabsLayout() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const settings = useSettings();
  // First run, or the first open after updating to a version with features: setup comes first.
  if (!settings.setupDone) return <Redirect href="/setup" />;
  const tabs = settings.tabs;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarLabelStyle: { fontFamily: FONT.bold, fontSize: 11 },
        tabBarAllowFontScaling: true,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          height: 64 + 16 * Math.max(0, fontScale - 1) + insets.bottom,
          paddingTop: 6,
          paddingBottom: 6 + insets.bottom,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.border,
          backgroundColor: c.tabBar,
          elevation: 0,
        },
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="meds" options={{ title: 'Medicine', tabBarIcon: icon('medkit-outline'), href: tabs.meds ? undefined : null }} />
      <Tabs.Screen name="wellbeing" options={{ title: 'Health', tabBarIcon: icon('heart-outline'), href: tabs.health ? undefined : null }} />
      <Tabs.Screen name="progress" options={{ title: 'Insights', tabBarIcon: icon('stats-chart-outline'), href: tabs.progress ? undefined : null }} />
      <Tabs.Screen name="calendar" options={{ title: 'History', tabBarIcon: icon('calendar-outline'), href: tabs.history ? undefined : null }} />
    </Tabs>
  );
}
