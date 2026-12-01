import React, { useState } from 'react';
import { SafeAreaView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import TenantHomeScreen from './src/features/tenant/screens/HomeScreen';
import AdminDashboardScreen from './src/features/admin/screens/AdminDashboardScreen';
import OwnerDashboardScreen from './src/features/owner/screens/OwnerDashboardScreen';
import colors from './src/theme/colors';

const roles = [
  { id: 'tenant', label: 'Tenant', Screen: TenantHomeScreen },
  { id: 'admin', label: 'Admin', Screen: AdminDashboardScreen },
  { id: 'owner', label: 'Owner', Screen: OwnerDashboardScreen },
];

export default function App() {
  const [roleId, setRoleId] = useState('tenant');
  const CurrentScreen = roles.find((role) => role.id === roleId).Screen;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.canvas} />
      <View accessibilityLabel="Preview role selector" style={{ flexDirection: 'row', alignSelf: 'center', gap: 4, backgroundColor: '#ECE8DD', padding: 4, borderRadius: 24, marginTop: 7, marginBottom: 2 }}>
        {roles.map((role) => <TouchableOpacity key={role.id} accessibilityRole="button" onPress={() => setRoleId(role.id)} style={{ paddingVertical: 8, paddingHorizontal: 17, borderRadius: 20, backgroundColor: roleId === role.id ? colors.forest : 'transparent' }}><Text style={{ color: roleId === role.id ? colors.white : colors.muted, fontSize: 11, fontWeight: '800' }}>{role.label}</Text></TouchableOpacity>)}
      </View>
      <CurrentScreen />
    </SafeAreaView>
  );
}
