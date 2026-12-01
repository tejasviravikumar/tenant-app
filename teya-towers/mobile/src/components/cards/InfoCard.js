import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import colors from '../../theme/colors';

export function SectionTitle({ title, note, onPress }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 12 }}>
      <Text style={{ color: colors.ink, fontSize: 16, fontWeight: '800' }}>{title}</Text>
      {note ? <TouchableOpacity disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}><Text style={{ color: colors.leaf, fontSize: 11, fontWeight: '700' }}>{note}</Text></TouchableOpacity> : null}
    </View>
  );
}

export function StatusPill({ children, vacant = false }) {
  return (
    <View style={{ backgroundColor: vacant ? colors.paleGold : colors.paleSage, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 }}>
      <Text style={{ color: vacant ? '#73551D' : colors.forest, fontSize: 10, fontWeight: '800' }}>{children}</Text>
    </View>
  );
}

export function SummaryCard({ label, value, note, tone = 'paper' }) {
  const backgroundColor = tone === 'sage' ? colors.sage : tone === 'gold' ? colors.paleGold : colors.surface;
  return (
    <View style={{ flex: 1, minHeight: 125, padding: 15, borderRadius: 20, backgroundColor }}>
      <Text style={{ color: colors.muted, fontSize: 9, letterSpacing: 0.8, fontWeight: '800' }}>{label}</Text>
      <Text style={{ color: colors.ink, fontSize: 19, fontWeight: '800', marginTop: 13 }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 10, marginTop: 6 }}>{note}</Text>
    </View>
  );
}
