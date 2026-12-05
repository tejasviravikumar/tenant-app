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

  return <PreviewDataProvider><View style={{ flex: 1, backgroundColor: colors.canvas }}>
    <View style={{ height: 62, paddingHorizontal: 18, backgroundColor: '#FBFBFE', borderBottomWidth: 1, borderBottomColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <View style={{ width: 34, height: 38, borderRadius: 11, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 19, fontWeight: '800' }}>T</Text></View>
        <View><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '800' }}>Teya Towers</Text><Text style={{ color: colors.muted, fontSize: 8, letterSpacing: 1 }}>LIVING, ELEVATED</Text></View>
      </View>
      <View style={{ flexDirection: 'row', gap: 4, padding: 3, borderRadius: 12, backgroundColor: '#F0F1F8' }} accessibilityLabel="Development role preview">
        {roles.map((item) => <TouchableOpacity key={item.id} accessibilityRole="button" accessibilityState={{ selected: role === item.id }} onPress={() => setRole(item.id)} style={{ paddingVertical: 7, paddingHorizontal: 9, borderRadius: 9, backgroundColor: role === item.id ? '#FFFFFF' : 'transparent' }}><Text style={{ color: role === item.id ? colors.forest : colors.muted, fontSize: 10, fontWeight: role === item.id ? '700' : '500' }}>{item.label}</Text></TouchableOpacity>)}
      </View>
    </View>
    <RootNavigator role={role} />
  </View></PreviewDataProvider>;
}

export default function App() {
  return <SafeAreaProvider><SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.canvas }}><StatusBar barStyle="dark-content" backgroundColor={colors.canvas} />{__DEV__ ? <DevelopmentPreview /> : <SignInGate />}</SafeAreaView></SafeAreaProvider>;
}
