import {
  Modal, View, Text, TextInput,
  TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform
} from 'react-native';
import { useState } from 'react';

interface Props {
  visible: boolean;
  onSave: (name: string) => void;
}

export default function NameSetupModal({ visible, onSave }: Props) {
  const [name, setName] = useState('');

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.overlay}
      >
        <View style={s.sheet}>
          <Text style={s.emoji}>👋</Text>
          <Text style={s.title}>What should we{'\n'}call you?</Text>
          <Text style={s.sub}>This is shown on your dashboard.</Text>

          <TextInput
            style={s.input}
            placeholder="Your name"
            placeholderTextColor="#444"
            value={name}
            onChangeText={setName}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => name.trim() && onSave(name.trim())}
          />

          <TouchableOpacity
            style={[s.btn, !name.trim() && { opacity: 0.4 }]}
            disabled={!name.trim()}
            onPress={() => onSave(name.trim())}
          >
            <Text style={s.btnText}>Let's go →</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#111',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 32, paddingBottom: 48,
    borderWidth: 1, borderColor: '#1e1e1e',
  },
  emoji: { fontSize: 36, marginBottom: 12 },
  title: {
    fontSize: 28, color: '#f5f0e8',
    fontWeight: '700', letterSpacing: -0.5, marginBottom: 8,
  },
  sub: { fontSize: 13, color: '#555', marginBottom: 24 },
  input: {
    backgroundColor: '#1a1a1a', borderRadius: 12,
    borderWidth: 1, borderColor: '#2a2a2a',
    paddingHorizontal: 16, height: 52,
    color: '#f5f0e8', fontSize: 16, marginBottom: 16,
  },
  btn: {
    backgroundColor: '#c9a96e', borderRadius: 14,
    height: 52, alignItems: 'center', justifyContent: 'center',
  },
  btnText: { color: '#0a0a0a', fontWeight: '700', fontSize: 15 },
});