import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { FONT, makeStyles, radius, useTheme } from '../theme';

const FAMILY: Record<string, string> = {
  normal: FONT.regular,
  '400': FONT.regular,
  '500': FONT.semibold,
  '600': FONT.semibold,
  '700': FONT.bold,
  bold: FONT.bold,
  '800': FONT.extrabold,
  '900': FONT.black,
};

/** Text in the app font. fontWeight picks the matching Nunito weight. */
export function Text({ style, ...props }: TextProps) {
  const c = useTheme();
  const flat: TextStyle = StyleSheet.flatten(style) ?? {};
  const family = FAMILY[String(flat.fontWeight ?? '400')] ?? FONT.regular;
  return <RNText {...props} style={[{ color: c.text, fontFamily: family }, style, { fontWeight: undefined }]} />;
}

/** Pressable that springs down slightly when touched. */
export function PressableScale({
  children,
  style,
  scaleTo = 0.96,
  haptic,
  onPress,
  ...props
}: PressableProps & { children: ReactNode; style?: StyleProp<ViewStyle>; scaleTo?: number; haptic?: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 8 }).start();
  const { outer, inner } = splitLayout(style);
  return (
    <Pressable
      {...props}
      style={outer}
      onPressIn={() => to(scaleTo)}
      onPressOut={() => to(1)}
      onPress={(e) => {
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPress?.(e);
      }}
    >
      <Animated.View style={[inner, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// How the box sits among its siblings (flex share, width, margins, position) has to be set on
// the Pressable itself. Left on the inner animated view, `flex: 1` or `width: '48%'` does nothing,
// which squashed segmented controls and button rows down to their text width.
const OUTER_KEYS = new Set<string>([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'alignSelf',
  'width',
  'minWidth',
  'maxWidth',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'marginStart',
  'marginEnd',
  'position',
  'top',
  'bottom',
  'left',
  'right',
  'zIndex',
]);

function splitLayout(style: StyleProp<ViewStyle>): { outer: ViewStyle; inner: ViewStyle } {
  const flat: ViewStyle = StyleSheet.flatten(style) ?? {};
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(flat)) (OUTER_KEYS.has(k) ? outer : inner)[k] = v;
  // When the Pressable is told to grow, the visible box grows with it.
  if (outer.flex != null || outer.flexGrow != null) inner.flexGrow = 1;
  return { outer: outer as ViewStyle, inner: inner as ViewStyle };
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useStyles();
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  const s = useStyles();
  return (
    <View style={s.sectionRow}>
      <Text accessibilityRole="header" style={s.sectionTitle}>{children}</Text>
      {right}
    </View>
  );
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  small,
  disabled,
  style,
  icon,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger' | 'ghost';
  small?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: ReactNode;
}) {
  const c = useTheme();
  const s = useStyles();
  const bg = { primary: c.primary, secondary: c.primarySoft, danger: c.badSoft, ghost: 'transparent' }[kind];
  const fg = { primary: c.onPrimary, secondary: c.primary, danger: c.bad, ghost: c.primary }[kind];
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[s.button, small && s.buttonSmall, { backgroundColor: bg, opacity: disabled ? 0.45 : 1 }, style]}
    >
      {icon}
      <Text style={[s.buttonText, small && s.buttonTextSmall, { color: fg }]}>{title}</Text>
    </PressableScale>
  );
}

export function Chip({ label, selected, onPress, color }: { label: string; selected?: boolean; onPress?: () => void; color?: string }) {
  const c = useTheme();
  const s = useStyles();
  return (
    <PressableScale onPress={onPress} haptic style={[s.chip, selected && { backgroundColor: color ?? c.primary, borderColor: color ?? c.primary }]}>
      <Text style={[s.chipText, selected && { color: c.onPrimary, fontWeight: '700' }]}>{label}</Text>
    </PressableScale>
  );
}

/**
 * A dropdown: shows the chosen option with a chevron, and opens a list to pick from.
 * Each option can have a small picture on the left.
 */
export function Select<T extends string>({
  value,
  options,
  onChange,
  title,
}: {
  value: T;
  options: { value: T; label: string; icon?: ReactNode }[];
  onChange: (v: T) => void;
  title?: string;
}) {
  const c = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <PressableScale onPress={() => setOpen(true)} style={[s.input, s.select]} accessibilityRole="button" accessibilityLabel={title}>
        {current?.icon}
        <Text style={s.selectText}>{current?.label ?? ''}</Text>
        <Ionicons name="chevron-down" size={20} color={c.muted} />
      </PressableScale>
      <Modal visible={open} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={[s.sheet, { paddingBottom: 16 + Math.max(insets.bottom, 12) }]}>
            {title ? <Text style={s.sheetTitle}>{title}</Text> : null}
            <ScrollView style={{ flexShrink: 1 }}>
              {options.map((o) => {
                const on = o.value === value;
                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    key={o.value}
                    onPress={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                    style={[s.option, on && { backgroundColor: c.primarySoft }]}
                  >
                    {o.icon}
                    <Text style={[s.optionText, on && { color: c.primary, fontWeight: '800' }]}>{o.label}</Text>
                    {on ? <Ionicons name="checkmark" size={20} color={c.primary} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
            <Button title="Cancel" kind="secondary" onPress={() => setOpen(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

export interface SheetAction {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  destructive?: boolean;
}

/** A bottom sheet with a title and a list of actions. Closes after an action. */
export function ActionSheet({
  visible,
  title,
  subtitle,
  header,
  actions,
  onClose,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  header?: ReactNode;
  actions: SheetAction[];
  onClose: () => void;
}) {
  const c = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={[s.sheet, { paddingBottom: 16 + Math.max(insets.bottom, 12) }]}>
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          {header}
          <Text style={s.sheetTitle}>{title}</Text>
          {subtitle ? <Text style={[s.optionText, { color: c.muted, marginLeft: 8, marginTop: -6, marginBottom: 8, flex: 0 }]}>{subtitle}</Text> : null}
          {actions.map((a) => (
            <Pressable
              accessibilityRole="button"
              key={a.label}
              onPress={() => {
                onClose();
                a.onPress();
              }}
              style={s.option}
            >
              {a.icon ? <Ionicons name={a.icon} size={22} color={a.destructive ? c.bad : c.primary} /> : null}
              <Text style={[s.optionText, a.destructive && { color: c.bad }]}>{a.label}</Text>
            </Pressable>
          ))}
          <Pressable onPress={onClose} style={[s.option, { justifyContent: 'center' }]}>
            <Text style={[s.optionText, { flex: 0, color: c.muted }]}>Cancel</Text>
          </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function Field({ label, children, hint, style }: { label: string; children: ReactNode; hint?: string; style?: StyleProp<ViewStyle> }) {
  const s = useStyles();
  return (
    <View style={[s.field, style]}>
      <Text style={s.label}>{label}</Text>
      {children}
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Input(props: TextInputProps) {
  const c = useTheme();
  const s = useStyles();
  return <TextInput placeholderTextColor={c.faint} {...props} style={[s.input, props.style]} />;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** One animated progress ring. */
export function Ring({
  value,
  total,
  size = 120,
  stroke = 12,
  color,
  track,
  children,
}: {
  value: number;
  total: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const c = useTheme();
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = total === 0 ? 0 : Math.min(1, value / total);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: pct, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct, anim]);
  const offset = anim.interpolate({ inputRange: [0, 1], outputRange: [circ, 0] });
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track ?? c.sunken} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color ?? (pct >= 1 ? c.good : c.primary)}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {children}
    </View>
  );
}

/** Three nested rings, outermost first. */
export function Rings({
  rings,
  size = 150,
  stroke = 14,
  gap = 4,
  track,
  children,
}: {
  rings: { value: number; total: number; color: string }[];
  size?: number;
  stroke?: number;
  gap?: number;
  track: string;
  children?: ReactNode;
}) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {rings.map((r, i) => {
        const s = size - i * 2 * (stroke + gap);
        return (
          <View key={i} style={{ position: 'absolute' }}>
            <Ring value={r.value} total={r.total} size={s} stroke={stroke} color={r.color} track={track} />
          </View>
        );
      })}
      {children}
    </View>
  );
}

/** Shared section wrapper. Content appears immediately when navigating or scrolling. */
export function FadeIn({ children, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={style}>{children}</View>;
}

const useStyles = makeStyles((c) => ({
  card: {
    backgroundColor: c.card,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: c.border,
  },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, marginBottom: 10, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: c.text },
  button: {
    flexDirection: 'row',
    gap: 8,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.button },
  buttonText: { fontSize: 16, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
  buttonTextSmall: { fontSize: 14 },
  chip: {
    minHeight: 48, justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: radius.chip,
    borderWidth: 1.5,
    borderColor: c.border,
    backgroundColor: c.card,
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: { fontSize: 14, color: c.text, fontWeight: '600' },
  field: { marginBottom: 18 },
  label: { fontSize: 14, fontWeight: '800', color: c.text, marginBottom: 8, marginLeft: 4 },
  hint: { fontSize: 12, color: c.muted, marginTop: 6, marginLeft: 4 },
  input: {
    borderWidth: 1.5,
    borderColor: c.border,
    borderRadius: radius.input,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    color: c.text,
    backgroundColor: c.card,
    fontFamily: 'Nunito_600SemiBold',
  },
  select: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  selectText: { flex: 1, fontSize: 16, fontWeight: '700', color: c.text },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: c.card, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: 16, maxHeight: '90%' },
  sheetTitle: { fontSize: 18, fontWeight: '900', color: c.text, marginBottom: 10, marginLeft: 8 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 14 },
  optionText: { flex: 1, fontSize: 16, fontWeight: '600', color: c.text },
}));
