// src/app/(main)/settings.tsx

import { useState } from 'react';
import { useAuth } from '../../Context/AuthContext';
import { useUserProfile } from '../../hooks/useUserProfile';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch, Platform, Modal, TextInput, KeyboardAvoidingView } from 'react-native';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);
  const [metricUnit, setMetricUnit] = useState(true);

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const { profile, updateProfile } = useUserProfile();

  const Section = ({ title }: { title: string }) => (
    <Text style={s.sectionTitle}>{title}</Text>
  );

  const Row = ({
    icon, label, sub, right,
  }: { icon: string; label: string; sub?: string; right?: React.ReactNode }) => (
    <View style={s.row}>
      <View style={s.rowIcon}><Text style={{ fontSize: 18 }}>{icon}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={s.rowLabel}>{label}</Text>
        {sub && <Text style={s.rowSub}>{sub}</Text>}
      </View>
      {right}
    </View>
  );

  return (
    <View style={s.root}>
      {/* ✅ Name edit modal — works on both iOS and Android */}
      <Modal visible={editingName} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}
        >
          <View style={{
            backgroundColor: '#111', borderTopLeftRadius: 24, borderTopRightRadius: 24,
            padding: 28, paddingBottom: 48, borderWidth: 1, borderColor: '#1e1e1e',
          }}>
            <Text style={{ color: '#f5f0e8', fontSize: 18, fontWeight: '700', marginBottom: 16 }}>
              Edit Name
            </Text>
            <TextInput
              style={{
                backgroundColor: '#1a1a1a', borderRadius: 12, borderWidth: 1,
                borderColor: '#2a2a2a', paddingHorizontal: 16, height: 52,
                color: '#f5f0e8', fontSize: 16, marginBottom: 16,
              }}
              value={nameInput}
              onChangeText={setNameInput}
              autoFocus
              placeholder="Your name"
              placeholderTextColor="#444"
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setEditingName(false)}
                style={{ flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#2a2a2a', alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ color: '#555', fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  // Bug 3 fixed: removed stale setNameInput(profile.name) line
                  if (nameInput.trim()) updateProfile({ name: nameInput.trim() });
                  setEditingName(false);
                }}
                style={{ flex: 1, height: 48, borderRadius: 12, backgroundColor: '#c9a96e', alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ color: '#0a0a0a', fontWeight: '700' }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <View style={s.header}>
        <Text style={s.title}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>
        {/* Profile */}
        <View style={s.profileCard}>
          <View style={s.avatar}>
            <Text style={{ fontSize: 28 }}>🏃</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.profileName}>{profile.name || 'Athlete'}</Text>
            <Text style={s.profilePhone}>{user?.phone ?? 'Not signed in'}</Text>
          </View>
          {/* Bug 2 fixed: replaced Alert.prompt with modal open */}
          <TouchableOpacity
            style={s.editBtn}
            onPress={() => {
              setNameInput(profile.name); // pre-fill with current name
              setEditingName(true);
            }}
          >
            <Text style={s.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Goal */}
        <Section title="Goals" />
        <View style={s.card}>
          <Row icon="🎯" label="Daily Step Goal" sub={`${profile.goalSteps.toLocaleString()} steps`}
            right={<Text style={s.chevron}>›</Text>} />
          <View style={s.divider} />
          <Row icon="⚖️" label="Weight" sub="72 kg"
            right={<Text style={s.chevron}>›</Text>} />
          <View style={s.divider} />
          <Row icon="📏" label="Height" sub="175 cm"
            right={<Text style={s.chevron}>›</Text>} />
        </View>

        {/* Notifications */}
        <Section title="Notifications" />
        <View style={s.card}>
          <Row icon="🔔" label="Push Notifications" sub="Step reminders & achievements"
            right={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#2a2a2a', true: '#c9a96e' }}
                thumbColor="#fff"
              />
            }
          />
          <View style={s.divider} />
          <Row icon="⏰" label="Daily Reminder" sub="8:00 AM every day"
            right={
              <Switch
                value={dailyReminder}
                onValueChange={setDailyReminder}
                trackColor={{ false: '#2a2a2a', true: '#c9a96e' }}
                thumbColor="#fff"
              />
            }
          />
        </View>

        {/* Preferences */}
        <Section title="Preferences" />
        <View style={s.card}>
          <Row icon="📐" label="Units" sub={metricUnit ? 'Metric (km, kg)' : 'Imperial (mi, lb)'}
            right={
              <Switch
                value={metricUnit}
                onValueChange={setMetricUnit}
                trackColor={{ false: '#2a2a2a', true: '#c9a96e' }}
                thumbColor="#fff"
              />
            }
          />
          <View style={s.divider} />
          <Row icon="🎨" label="Theme" sub="Dark"
            right={<Text style={s.chevron}>›</Text>} />
        </View>

        {/* About */}
        <Section title="About" />
        <View style={s.card}>
          <Row icon="📱" label="App Version" sub="1.0.0"
            right={<Text style={s.dimText}>Build 42</Text>} />
          <View style={s.divider} />
          <Row icon="🔒" label="Privacy Policy"
            right={<Text style={s.chevron}>›</Text>} />
          <View style={s.divider} />
          <Row icon="📄" label="Terms of Service"
            right={<Text style={s.chevron}>›</Text>} />
        </View>

        {/* Logout */}
        <TouchableOpacity style={s.logoutBtn} onPress={signOut}>
          <Text style={s.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16 },
  title: { fontSize: 28, color: '#f5f0e8', fontWeight: '700', letterSpacing: -0.5 },
  profileCard: {
    marginHorizontal: 24,
    backgroundColor: '#111',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#1a1a1a',
    borderWidth: 1, borderColor: '#2a2a2a',
    alignItems: 'center', justifyContent: 'center',
  },
  profileName: { fontSize: 16, color: '#f5f0e8', fontWeight: '600' },
  profilePhone: { fontSize: 12, color: '#555', marginTop: 2 },
  editBtn: {
    marginLeft: 'auto',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 8, borderWidth: 1, borderColor: '#2a2a2a',
  },
  editBtnText: { fontSize: 12, color: '#c9a96e' },
  sectionTitle: {
    fontSize: 11,
    color: '#444',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginHorizontal: 24,
    marginBottom: 8,
    marginTop: 4,
  },
  card: {
    marginHorizontal: 24,
    backgroundColor: '#111',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    marginBottom: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#1a1a1a',
    alignItems: 'center', justifyContent: 'center',
  },
  rowLabel: { fontSize: 14, color: '#f5f0e8', fontWeight: '500' },
  rowSub: { fontSize: 11, color: '#555', marginTop: 1 },
  chevron: { fontSize: 18, color: '#333' },
  dimText: { fontSize: 12, color: '#444' },
  divider: { height: 1, backgroundColor: '#1a1a1a', marginLeft: 64 },
  logoutBtn: {
    marginHorizontal: 24,
    height: 52,
    backgroundColor: '#1a0a0a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3a1515',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  logoutText: { fontSize: 14, color: '#e07b7b', fontWeight: '600', letterSpacing: 0.5 },
});