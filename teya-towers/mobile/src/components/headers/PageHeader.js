import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import colors from '../../theme/colors';

export default function PageHeader({ eyebrow, title, onNotifications, onBack }) {
  const action = onBack || onNotifications;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, marginBottom: 22 }}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ color: colors.muted, fontSize: 10, letterSpacing: 1.15, fontWeight: '800', marginBottom: 7 }}>{eyebrow}</Text>
        <Text style={{ color: colors.ink, fontSize: 27, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 }}>{title}</Text>
      </View>
      {action ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={onBack ? 'Go back' : 'Notifications'} onPress={action} style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.forest, fontSize: 22 }}>{onBack ? '‹' : '♧'}</Text>
      </TouchableOpacity> : null}
    </View>
  );
}
