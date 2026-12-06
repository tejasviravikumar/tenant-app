import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import colors from '../../theme/colors';

export function SectionTitle({ title, note, onPress }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 9 }}>
      <Text style={{ color: colors.ink, fontSize: 15, fontWeight: '700' }}>{title}</Text>
      {note ? (onPress ? <TouchableOpacity onPress={onPress} accessibilityRole="button" style={{ paddingHorizontal: 8, paddingVertical: 6, marginRight: -8 }}><Text style={{ color: colors.leaf, fontSize: 11, fontWeight: '600' }}>{note}</Text></TouchableOpacity> : <Text style={{ color: colors.leaf, fontSize: 11, fontWeight: '600' }}>{note}</Text>) : null}
    </View>
  );
}

export function StatusPill({ children, vacant = false }) {
  return (
    <View style={{ backgroundColor: vacant ? colors.paleGold : colors.paleSage, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 }}>
      <Text style={{ color: vacant ? '#73551D' : colors.forest, fontSize: 10, fontWeight: '600' }}>{children}</Text>
    </View>
  );
}

export function SummaryCard({ label, value, note, tone = 'paper' }) {
  const backgroundColor = tone === 'sage' ? colors.paleSage : colors.surface;
  return (
    <View style={{ flex: 1, minHeight: 92, padding: 12, borderRadius: 16, backgroundColor, borderWidth: 1, borderColor: colors.line }}>
      <Text style={{ color: colors.muted, fontSize: 9, fontWeight: '600' }}>{label}</Text>
      <Text style={{ color: colors.ink, fontSize: 16, fontWeight: '700', marginTop: 9 }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 10, marginTop: 4 }}>{note}</Text>
    </View>
  );
}
