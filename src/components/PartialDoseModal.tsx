import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatAmount, parseAmount, partialChoices, units } from '../domain/dose';
import type { Medication } from '../domain/types';
import { makeStyles, radius, useTheme } from '../theme';
import { Button, Chip, Input, Text } from './ui';

/**
 * Bottom sheet for logging a partial dose (e.g. 1 tablet instead of 2).
 * Quick-pick chips log in one tap; custom input handles any positive fraction or decimal.
 */
export function PartialDoseModal({
  visible,
  med,
  currentAmount,
  onSelect,
  onClose,
}: {
  visible: boolean;
  med: Medication;
  currentAmount?: number | null;
  /** Called with the chosen amount, or null when the full prescribed dose is selected. */
  onSelect: (amount: number | null) => void;
  onClose: () => void;
}) {
  const c = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const choices = partialChoices(med);
  const [custom, setCustom] = useState('');
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setCustom(currentAmount != null ? formatAmount(currentAmount, med.form !== 'liquid') : '');
      setErr(null);
    }
  }, [visible, currentAmount, med.form]);

  const submitCustom = () => {
    const parsed = parseAmount(custom);
    if (parsed == null) {
      setErr('Enter a positive amount, like 1 or 0.5.');
      return;
    }
    if (parsed > med.amount + 1e-9) {
      setErr(`Your full dose is ${units(med.form, med.amount)}. Enter less than that for a partial dose.`);
      return;
    }
    onSelect(Math.abs(parsed - med.amount) < 1e-9 ? null : parsed);
    onClose();
  };

  return (
    <Modal visible={visible} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={s.backdrop} onPress={onClose}>
          <Pressable style={[s.sheet, { paddingBottom: 18 + Math.max(insets.bottom, 12) }]}>
            <Text style={s.title}>How much did you take?</Text>
            <Text style={s.sub}>
              {med.name} · Full dose is {units(med.form, med.amount)}
            </Text>

            <View style={s.chips}>
              {choices.map((n) => (
                <Chip
                  key={n}
                  label={units(med.form, n)}
                  selected={currentAmount != null && Math.abs(currentAmount - n) < 1e-9}
                  onPress={() => {
                    onSelect(n);
                    onClose();
                  }}
                />
              ))}
              {currentAmount != null ? (
                <Chip
                  label={`Full (${units(med.form, med.amount)})`}
                  color={c.good}
                  onPress={() => {
                    onSelect(null);
                    onClose();
                  }}
                />
              ) : null}
            </View>

            <Text style={s.label}>Or enter a custom amount</Text>
            <View style={s.inputRow}>
              <Input
                value={custom}
                onChangeText={(t) => {
                  setCustom(t);
                  if (err) setErr(null);
                }}
                placeholder={`e.g. ${formatAmount(choices[0] ?? med.amount / 2, false)}`}
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={submitCustom}
                style={{ flex: 1 }}
              />
              <Button title="Save" small onPress={submitCustom} disabled={!custom.trim()} />
            </View>
            {err ? <Text style={[s.err, { color: c.bad }]}>{err}</Text> : null}

            <Pressable onPress={onClose} style={s.cancel}>
              <Text style={s.cancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = makeStyles((c) => ({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: c.card, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: 20 },
  title: { fontSize: 19, fontWeight: '900', color: c.text },
  sub: { fontSize: 14, fontWeight: '600', color: c.muted, marginTop: 3, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '800', color: c.muted, marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  err: { fontSize: 13, fontWeight: '700', marginTop: 6 },
  cancel: { alignItems: 'center', paddingVertical: 14, marginTop: 6 },
  cancelText: { fontSize: 16, fontWeight: '700', color: c.muted },
}));
