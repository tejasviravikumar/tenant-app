import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import colors from '../../theme/colors';

export default function PageHeader({ eyebrow, title, onNotifications, onBack }) {
  const action = onBack || onNotifications;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, marginBottom: 18 }}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ color: colors.muted, fontSize: 10, fontWeight: '600', marginBottom: 5 }}>{eyebrow}</Text>
        <Text style={{ color: colors.ink, fontSize: 24, lineHeight: 30, fontWeight: '700' }}>{title}</Text>
      </View>
      {action ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={onBack ? 'Go back' : 'Notifications'} onPress={action} style={{ minWidth: 40, height: 40, borderRadius: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
        <Text style={{ color: colors.forest, fontSize: 14, fontWeight: '600' }}>{onBack ? 'Back' : 'Alerts'}</Text>
      </TouchableOpacity> : null}
    </View>
  );
}
