// src/app/(main)/activity.tsx
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const MONTHLY_STEPS = [142000, 178000, 165000, 201000, 188000, 212000];
const MAX_M = Math.max(...MONTHLY_STEPS);

const ACTIVITIES = [
  { icon: '🚶', type: 'Morning Walk', time: 'Today, 7:14 AM', steps: 3240, cal: 128, min: 32, km: 2.4 },
  { icon: '🏃', type: 'Evening Run', time: 'Today, 6:02 PM', steps: 5400, cal: 184, min: 28, km: 4.1 },
  { icon: '🚶', type: 'Lunch Stroll', time: 'Yesterday, 1:15 PM', steps: 1820, cal: 72, min: 18, km: 1.3 },
  { icon: '🏋️', type: 'Gym Session', time: 'Yesterday, 7:00 PM', steps: 2100, cal: 310, min: 55, km: 0.8 },
  { icon: '🚴', type: 'Cycling', time: '2 days ago, 8:30 AM', steps: 4200, cal: 220, min: 40, km: 12.0 },
];

const TABS = ['Week', 'Month', 'Year'];

export default function ActivityScreen() {
  const [tab, setTab] = useState(0);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.title}>Activity</Text>
        <Text style={s.sub}>Your movement history</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Tab selector */}
        <View style={s.tabs}>
          {TABS.map((t, i) => (
            <TouchableOpacity key={t} onPress={() => setTab(i)}
              style={[s.tab, tab === i && s.tabActive]}>
              <Text style={[s.tabText, tab === i && s.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Monthly bar chart */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Steps Overview</Text>
          <View style={s.mBarChart}>
            {MONTHLY_STEPS.map((v, i) => {
              const h = (v / MAX_M) * 100;
              return (
                <View key={i} style={s.mBarCol}>
                  <Text style={s.mBarVal}>{(v / 1000).toFixed(0)}k</Text>
                  <View style={{ height: 100, justifyContent: 'flex-end' }}>
                    <View style={[s.mBarFill, { height: h }]} />
                  </View>
                  <Text style={s.mBarLabel}>{MONTHS[i]}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Summary stats */}
        <View style={s.summaryRow}>
          {[
            { label: 'Total Steps', value: '212k', icon: '👟' },
            { label: 'Avg / Day', value: '8.6k', icon: '📈' },
            { label: 'Best Day', value: '14.2k', icon: '🏆' },
          ].map(item => (
            <View key={item.label} style={s.summaryCard}>
              <Text style={s.sumIcon}>{item.icon}</Text>
              <Text style={s.sumVal}>{item.value}</Text>
              <Text style={s.sumLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Recent activities */}
        <Text style={s.sectionTitle}>Recent Sessions</Text>
        {ACTIVITIES.map((a, i) => (
          <View key={i} style={s.actCard}>
            <View style={s.actIconWrap}>
              <Text style={{ fontSize: 22 }}>{a.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.actType}>{a.type}</Text>
              <Text style={s.actTime}>{a.time}</Text>
              <View style={s.actStats}>
                <Text style={s.actStat}>👟 {a.steps.toLocaleString()}</Text>
                <Text style={s.actStat}>🔥 {a.cal} kcal</Text>
                <Text style={s.actStat}>⏱ {a.min}m</Text>
                <Text style={s.actStat}>📍 {a.km}km</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16 },
  title: { fontSize: 28, color: '#f5f0e8', fontWeight: '700', letterSpacing: -0.5 },
  sub: { fontSize: 12, color: '#444', marginTop: 2, letterSpacing: 0.3 },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 24,
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1e1e1e',
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: '#1e1e1e' },
  tabText: { fontSize: 12, color: '#444', fontWeight: '500' },
  tabTextActive: { color: '#c9a96e' },
  card: {
    marginHorizontal: 24,
    backgroundColor: '#111',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    padding: 20,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 14, color: '#f5f0e8', fontWeight: '600', marginBottom: 16 },
  mBarChart: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  mBarCol: { flex: 1, alignItems: 'center', gap: 6 },
  mBarVal: { fontSize: 9, color: '#444' },
  mBarFill: { width: '100%', backgroundColor: '#c9a96e', borderRadius: 6, opacity: 0.8 },
  mBarLabel: { fontSize: 10, color: '#555' },
  summaryRow: { flexDirection: 'row', marginHorizontal: 24, gap: 10, marginBottom: 20 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  sumIcon: { fontSize: 20 },
  sumVal: { fontSize: 18, color: '#c9a96e', fontWeight: '700' },
  sumLabel: { fontSize: 9, color: '#444', textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' },
  sectionTitle: {
    fontSize: 13,
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginHorizontal: 24,
    marginBottom: 10,
  },
  actCard: {
    flexDirection: 'row',
    marginHorizontal: 24,
    backgroundColor: '#111',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    padding: 16,
    marginBottom: 10,
    gap: 14,
    alignItems: 'center',
  },
  actIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: '#1a1a1a',
    alignItems: 'center', justifyContent: 'center',
  },
  actType: { fontSize: 14, color: '#f5f0e8', fontWeight: '600' },
  actTime: { fontSize: 11, color: '#444', marginTop: 2 },
  actStats: { flexDirection: 'row', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  actStat: { fontSize: 11, color: '#666' },
});