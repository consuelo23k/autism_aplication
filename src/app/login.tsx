import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '@/context/auth';

const onlyDigits = (text: string) => text.replace(/\D/g, '').slice(0, 4);

export default function LoginScreen() {
  const { profile, register, login } = useAuth();
  const isRegister = !profile;
  // Cadastros antigos não têm o nome da criança: pede no login.
  const needsChildName = !profile?.childName;

  const [name, setName] = useState('');
  const [childName, setChildName] = useState('');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (isRegister) {
      if (!name.trim()) return setError('Digite seu nome.');
      if (!childName.trim()) return setError('Digite o nome da criança.');
      if (pin.length !== 4) return setError('A senha precisa ter 4 números.');
      if (pin !== confirm) return setError('As senhas não são iguais.');
      setSaving(true);
      try {
        await register(name.trim(), childName.trim(), pin);
      } catch {
        setError('Não foi possível salvar. Tente de novo.');
        setSaving(false);
      }
    } else if (needsChildName && !childName.trim()) {
      setError('Digite o nome da criança.');
    } else if (!login(pin)) {
      setError('Senha errada. Tente de novo.');
      setPin('');
    } else if (needsChildName) {
      await register(profile.name, childName.trim(), pin).catch(() => {});
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.emoji}>🌻</Text>
        <Text style={styles.title}>
          {isRegister ? 'Bem-vinda!' : `Olá, ${profile.name}!`}
        </Text>
        <Text style={styles.subtitle}>
          {isRegister
            ? 'Faça seu cadastro para montar a rotina.'
            : 'Digite sua senha para abrir a rotina.'}
        </Text>

        <View style={styles.card}>
          {isRegister && (
            <>
              <Text style={styles.label}>Seu nome</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ex.: Maria"
                placeholderTextColor="#A5B3A9"
                autoCapitalize="words"
                returnKeyType="next"
              />
            </>
          )}

          {needsChildName && (
            <>
              <Text style={styles.label}>Nome da criança</Text>
              <TextInput
                style={styles.input}
                value={childName}
                onChangeText={setChildName}
                placeholder="Ex.: Pedro"
                placeholderTextColor="#A5B3A9"
                autoCapitalize="words"
                returnKeyType="next"
              />
            </>
          )}

          <Text style={styles.label}>{isRegister ? 'Crie uma senha de 4 números' : 'Senha'}</Text>
          <TextInput
            style={styles.input}
            value={pin}
            onChangeText={(t) => setPin(onlyDigits(t))}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            placeholder="••••"
            placeholderTextColor="#A5B3A9"
            onSubmitEditing={isRegister ? undefined : handleSubmit}
          />

          {isRegister && (
            <>
              <Text style={styles.label}>Repita a senha</Text>
              <TextInput
                style={styles.input}
                value={confirm}
                onChangeText={(t) => setConfirm(onlyDigits(t))}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={4}
                placeholder="••••"
                placeholderTextColor="#A5B3A9"
              />
            </>
          )}

          <Text style={styles.error}>{error}</Text>

          <Pressable
            disabled={saving}
            onPress={handleSubmit}
            style={({ pressed }) => [styles.button, (pressed || saving) && styles.pressed]}>
            <Text style={styles.buttonText}>{isRegister ? 'Cadastrar' : 'Entrar'}</Text>
          </Pressable>
        </View>

        {isRegister && (
          <Text style={styles.hint}>
            Essa senha também será pedida para confirmar cada tarefa concluída.
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F2' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  emoji: { fontSize: 64, textAlign: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#355B49', textAlign: 'center', marginTop: 12 },
  subtitle: { fontSize: 16, color: '#718477', textAlign: 'center', marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 },
  label: { fontSize: 15, fontWeight: 'bold', color: '#355B49', marginBottom: 8, marginTop: 8 },
  input: {
    borderWidth: 2,
    borderColor: '#DDEFE0',
    borderRadius: 12,
    padding: 14,
    fontSize: 17,
    color: '#355B49',
    marginBottom: 8,
  },
  error: { color: '#C0392B', minHeight: 22, marginTop: 4, fontSize: 14 },
  button: {
    backgroundColor: '#7DBE8C',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 },
  pressed: { opacity: 0.7 },
  hint: { fontSize: 13, color: '#718477', textAlign: 'center', marginTop: 16 },
});
