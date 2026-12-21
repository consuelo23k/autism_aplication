import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

const PIN_LENGTH = 4;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

type Props = {
  visible: boolean;
  /** Senha salva; null = a mãe ainda vai criar a senha. */
  savedPin: string | null;
  onSuccess: (pin: string) => void;
  onCancel: () => void;
};

type Step = 'verify' | 'create' | 'confirm';

export function PinModal({ visible, savedPin, onSuccess, onCancel }: Props) {
  // O modal é montado de novo a cada abertura, então o estado começa limpo.
  const [step, setStep] = useState<Step>(savedPin ? 'verify' : 'create');
  const [digits, setDigits] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState('');

  const submit = (value: string) => {
    if (step === 'verify') {
      if (value === savedPin) onSuccess(value);
      else {
        setError('Senha errada. Tente de novo.');
        setDigits('');
      }
    } else if (step === 'create') {
      setFirstPin(value);
      setStep('confirm');
      setDigits('');
      setError('');
    } else if (value === firstPin) {
      onSuccess(value);
    } else {
      setError('As senhas não são iguais. Crie de novo.');
      setStep('create');
      setDigits('');
    }
  };

  const press = (key: string) => {
    if (key === '⌫') {
      setDigits((d) => d.slice(0, -1));
      return;
    }
    if (!key || digits.length >= PIN_LENGTH) return;
    const next = digits + key;
    setDigits(next);
    setError('');
    if (next.length === PIN_LENGTH) setTimeout(() => submit(next), 120);
  };

  const title =
    step === 'verify'
      ? 'Senha da mamãe'
      : step === 'create'
        ? 'Mamãe, crie uma senha de 4 números'
        : 'Digite a senha de novo';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>

          <View style={styles.dots}>
            {Array.from({ length: PIN_LENGTH }, (_, i) => (
              <View key={i} style={[styles.dot, i < digits.length && styles.dotFilled]} />
            ))}
          </View>

          <Text style={styles.error}>{error}</Text>

          <View style={styles.keypad}>
            {KEYS.map((key, i) => (
              <Pressable
                key={i}
                disabled={!key}
                onPress={() => press(key)}
                accessibilityLabel={key === '⌫' ? 'Apagar' : key}
                style={({ pressed }) => [styles.key, !key && styles.keyEmpty, pressed && styles.keyPressed]}>
                <Text style={styles.keyText}>{key}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={onCancel} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, alignItems: 'center' },
  title: { fontSize: 19, fontWeight: 'bold', color: '#355B49', textAlign: 'center' },
  dots: { flexDirection: 'row', gap: 16, marginTop: 20 },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#356B46' },
  dotFilled: { backgroundColor: '#356B46' },
  error: { color: '#C0392B', minHeight: 22, marginTop: 10, fontSize: 14 },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', width: 252, justifyContent: 'space-between' },
  key: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#DDEFE0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  keyEmpty: { backgroundColor: 'transparent' },
  keyPressed: { backgroundColor: '#BFDFC6' },
  keyText: { fontSize: 26, fontWeight: 'bold', color: '#355B49' },
  cancel: { marginTop: 4, padding: 10 },
  cancelText: { color: '#718477', fontSize: 15 },
});
