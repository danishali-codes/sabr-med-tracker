import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, View } from 'react-native';
import type { BadgeDef } from '../domain/progress';
import * as repo from '../db/repo';
import { useProgress, useSettings } from '../hooks/useData';
import { makeStyles, radius, useTheme } from '../theme';
import { Confetti } from './Confetti';
import { Button, Text } from './ui';

const BADGES_SEEN_KEY = 'badges_seen';

const SPARKLES = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2;
  return { dx: Math.cos(angle) * 68, dy: Math.sin(angle) * 68, size: i % 2 === 0 ? 8 : 6 };
});

/**
 * Watches for newly earned badges anywhere in the app and celebrates each one with a
 * springy medal animation and confetti. Mounted once near the root of the app.
 */
export function BadgeUnlockHost() {
  const { badges } = useProgress();
  const settings = useSettings();
  const [queue, setQueue] = useState<BadgeDef[]>([]);

  useEffect(() => {
    const earned = badges.filter((b) => b.has);
    const raw = repo.getKv(BADGES_SEEN_KEY);
    if (raw == null) {
      // Seed silently on first run so existing users upgrading don't get flooded with past badges.
      repo.setKv(BADGES_SEEN_KEY, JSON.stringify(earned.map((b) => b.id)), false);
      return;
    }
    let seen: Set<string>;
    try {
      seen = new Set(JSON.parse(raw) as string[]);
    } catch {
      seen = new Set();
    }
    const fresh = earned.filter((b) => !seen.has(b.id));
    if (fresh.length === 0) return;

    for (const b of fresh) seen.add(b.id);
    repo.setKv(BADGES_SEEN_KEY, JSON.stringify([...seen]), false);

    if (!settings.features.rewards) return;
    setQueue((prev) => {
      const existing = new Set(prev.map((x) => x.id));
      const toAdd = fresh.filter((b) => !existing.has(b.id));
      return toAdd.length ? [...prev, ...toAdd] : prev;
    });
  }, [badges, settings.features.rewards]);

  const current = queue[0] ?? null;
  if (!current) return null;

  const dismiss = () => setQueue((prev) => prev.slice(1));

  return (
    <BadgeCelebration
      key={current.id}
      badge={current}
      remaining={queue.length - 1}
      celebrate={settings.celebrate}
      onClose={dismiss}
    />
  );
}

function BadgeCelebration({
  badge,
  remaining,
  celebrate,
  onClose,
}: {
  badge: BadgeDef;
  remaining: number;
  celebrate: boolean;
  onClose: () => void;
}) {
  const c = useTheme();
  const s = useStyles();

  const cardIn = useRef(new Animated.Value(0)).current;
  const medalScale = useRef(new Animated.Value(0.2)).current;
  const medalTilt = useRef(new Animated.Value(0)).current;
  const ringPulse = useRef(new Animated.Value(0)).current;
  const sparkle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    Animated.parallel([
      Animated.spring(cardIn, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 10 }),
      Animated.sequence([
        Animated.delay(80),
        Animated.spring(medalScale, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 16 }),
      ]),
      Animated.sequence([
        Animated.delay(80),
        Animated.timing(medalTilt, { toValue: -1, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(medalTilt, { toValue: 0.7, duration: 130, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.spring(medalTilt, { toValue: 0, useNativeDriver: true, speed: 16, bounciness: 10 }),
      ]),
      Animated.sequence([
        Animated.delay(140),
        Animated.timing(sparkle, { toValue: 1, duration: 680, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();

    const loop = Animated.loop(
      Animated.timing(ringPulse, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [cardIn, medalScale, medalTilt, ringPulse, sparkle]);

  const rotate = medalTilt.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-12deg', '0deg', '12deg'] });
  const pulseScale = ringPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.48] });
  const pulseOpacity = ringPulse.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.55, 0.45, 0] });

  return (
    <Modal visible transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        {celebrate ? <Confetti count={75} /> : null}
        <Animated.View
          style={[
            s.card,
            {
              opacity: cardIn,
              transform: [
                { scale: cardIn.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
                { translateY: cardIn.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) },
              ],
            },
          ]}
        >
          <Pressable style={s.inner}>
            <View style={[s.eyebrow, { backgroundColor: c.warnSoft }]}>
              <Ionicons name="sparkles" size={14} color={c.warn} />
              <Text style={[s.eyebrowText, { color: c.warn }]}>
                {remaining > 0 ? `BADGE UNLOCKED · +${remaining} MORE` : 'BADGE UNLOCKED'}
              </Text>
            </View>

            <View style={s.stage}>
              <Animated.View
                style={[
                  s.pulseRing,
                  { borderColor: c.primary, transform: [{ scale: pulseScale }], opacity: pulseOpacity },
                ]}
              />
              {SPARKLES.map((sp, i) => (
                <Animated.View
                  key={i}
                  style={[
                    s.sparkleDot,
                    {
                      width: sp.size,
                      height: sp.size,
                      borderRadius: sp.size / 2,
                      backgroundColor: i % 2 === 0 ? c.warn : c.primary,
                      opacity: sparkle.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: [0, 1, 0.8, 0] }),
                      transform: [
                        { translateX: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0, sp.dx] }) },
                        { translateY: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0, sp.dy] }) },
                        { scale: sparkle.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.3, 1.2, 0.4] }) },
                      ],
                    },
                  ]}
                />
              ))}
              <Animated.View
                style={[
                  s.medalOuter,
                  { backgroundColor: c.primarySoft, borderColor: c.primary, transform: [{ scale: medalScale }, { rotate }] },
                ]}
              >
                <View style={[s.medalInner, { backgroundColor: c.primary }]}>
                  <Ionicons name={badge.icon as keyof typeof Ionicons.glyphMap} size={46} color={c.onPrimary} />
                </View>
              </Animated.View>
            </View>

            <Text style={s.title}>{badge.name}</Text>
            <Text style={s.desc}>{badge.description}</Text>

            <Button
              title={remaining > 0 ? 'Next badge' : 'Awesome!'}
              onPress={onClose}
              style={{ alignSelf: 'stretch', marginTop: 22 }}
            />
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const useStyles = makeStyles((c) => ({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.58)', justifyContent: 'center', padding: 24 },
  card: {
    backgroundColor: c.card,
    borderRadius: radius.card + 4,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    borderWidth: c.dark ? 1 : 0,
    borderColor: c.border,
    shadowColor: c.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  inner: { padding: 26, alignItems: 'center' },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  eyebrowText: { fontSize: 11, fontWeight: '900', letterSpacing: 0.9 },
  stage: { width: 156, height: 156, alignItems: 'center', justifyContent: 'center', marginVertical: 14 },
  pulseRing: { position: 'absolute', width: 112, height: 112, borderRadius: 56, borderWidth: 3 },
  sparkleDot: { position: 'absolute' },
  medalOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medalInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 24, fontWeight: '900', color: c.text, textAlign: 'center', letterSpacing: -0.3 },
  desc: { fontSize: 15, fontWeight: '600', color: c.muted, textAlign: 'center', marginTop: 6, lineHeight: 21 },
}));
