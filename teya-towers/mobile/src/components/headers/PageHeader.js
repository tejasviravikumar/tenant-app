import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import colors from '../../theme/colors';

export default function PageHeader({ eyebrow, title, onNotifications, onBack }) {
  const action = onBack || onNotifications;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 18 }}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ color: colors.leaf, fontSize: 9, letterSpacing: 1.1, fontWeight: '800', marginBottom: 5 }}>{eyebrow}</Text>
        <Text style={{ color: colors.ink, fontSize: 23, lineHeight: 29, fontWeight: '800', letterSpacing: -0.5 }}>{title}</Text>
      </View>
      {action ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={onBack ? 'Go back' : 'Notifications'} onPress={action} style={{ minWidth: 40, height: 40, borderRadius: 13, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
        <Text style={{ color: colors.forest, fontSize: 11, fontWeight: '700' }}>{onBack ? 'Back' : 'Alerts'}</Text>
      </TouchableOpacity> : null}
    </View>
  );
}
