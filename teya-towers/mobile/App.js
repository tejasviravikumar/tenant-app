import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar, Text, TouchableOpacity, View } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';
import { PreviewDataProvider } from './src/context/PreviewDataContext';
import colors from './src/theme/colors';

const roles = [
  { id: 'tenant', label: 'Tenant' },
  { id: 'admin', label: 'Admin' },
  { id: 'owner', label: 'Owner' },
];

function SignInGate() {
  return <View style={{ flex: 1, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center', padding: 28 }}><Text style={{ color: colors.forest, fontSize: 24, fontWeight: '800', textAlign: 'center' }}>Welcome to Teya Towers</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 10 }}>Secure sign-in will be connected in Phase 3. Role previews are available in development builds.</Text></View>;
}

function DevelopmentPreview() {
  const [role, setRole] = useState('tenant');

  return <PreviewDataProvider><View style={{ flexDirection: 'row', alignSelf: 'center', gap: 8, paddingVertical: 7, marginBottom: 2 }} accessibilityLabel="Development role preview">
    {roles.map((item) => <TouchableOpacity key={item.id} accessibilityRole="button" accessibilityState={{ selected: role === item.id }} onPress={() => setRole(item.id)} style={{ paddingVertical: 7, paddingHorizontal: 12, borderBottomWidth: role === item.id ? 2 : 0, borderBottomColor: colors.forest }}><Text style={{ color: role === item.id ? colors.forest : colors.muted, fontSize: 12, fontWeight: role === item.id ? '700' : '500' }}>{item.label}</Text></TouchableOpacity>)}
  </View><RootNavigator role={role} /></PreviewDataProvider>;
}

export default function App() {
  return <SafeAreaProvider><SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.canvas }}><StatusBar barStyle="dark-content" backgroundColor={colors.canvas} />{__DEV__ ? <DevelopmentPreview /> : <SignInGate />}</SafeAreaView></SafeAreaProvider>;
}
