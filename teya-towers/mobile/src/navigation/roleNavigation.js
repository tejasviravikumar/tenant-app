import React from 'react';
import { Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminDashboardScreen from '../features/admin/screens/AdminDashboardScreen';
import OwnerDashboardScreen from '../features/owner/screens/OwnerDashboardScreen';
import TenantHomeScreen from '../features/tenant/screens/HomeScreen';
import FeatureScreen from '../features/shared/screens/FeatureScreen';
import colors from '../theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const icons = { Dashboard: 'H', Bills: 'B', Requests: 'R', Payments: 'P', Profile: 'P', Tenants: 'T', Finance: 'F', Notices: 'N', Property: 'H', Overview: 'O' };

function TabIcon({ routeName, color }) {
  return <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color, fontSize: 12, fontWeight: '700', textAlign: 'center' }}>{icons[routeName] || '?'}</Text></View>;
}

function RoleTabs({ role }) {
  const screens = {
    tenant: [
      ['Dashboard', TenantHomeScreen],
      ['Bills', FeatureScreen, { screenKey: 'TenantBills' }],
      ['Requests', FeatureScreen, { screenKey: 'TenantRequests' }],
      ['Payments', FeatureScreen, { screenKey: 'TenantPayments' }],
      ['Profile', FeatureScreen, { screenKey: 'TenantProfile' }],
    ],
    admin: [
      ['Dashboard', AdminDashboardScreen],
      ['Tenants', FeatureScreen, { screenKey: 'AdminTenants' }],
      ['Requests', FeatureScreen, { screenKey: 'AdminRequests' }],
      ['Finance', FeatureScreen, { screenKey: 'AdminFinance' }],
      ['Notices', FeatureScreen, { screenKey: 'AdminNotices' }],
    ],
    owner: [
      ['Dashboard', OwnerDashboardScreen],
      ['Property', FeatureScreen, { screenKey: 'OwnerProperty' }],
      ['Overview', FeatureScreen, { screenKey: 'OwnerOverview' }],
      ['Notices', FeatureScreen, { screenKey: 'OwnerNotices' }],
    ],
  }[role];

  return <Tab.Navigator screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: colors.forest, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontSize: 10, fontWeight: '500', marginBottom: 3 }, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 58, paddingTop: 5, paddingBottom: 3 }, tabBarIcon: ({ color }) => <TabIcon routeName={route.name} color={color} /> })}>{screens.map(([name, component, initialParams]) => <Tab.Screen key={name} name={name} component={component} initialParams={initialParams} />)}</Tab.Navigator>;
}

export function TenantNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name="TenantTabs">{() => <RoleTabs role="tenant" />}</Stack.Screen><Stack.Screen name="Notices" component={FeatureScreen} initialParams={{ screenKey: 'TenantNotices' }} /><Stack.Screen name="NewRequest" component={FeatureScreen} initialParams={{ screenKey: 'NewRequest' }} /><Stack.Screen name="MoveOutRequest" component={FeatureScreen} initialParams={{ screenKey: 'MoveOutRequest' }} /></Stack.Navigator>;
}

export function AdminNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name="AdminTabs">{() => <RoleTabs role="admin" />}</Stack.Screen><Stack.Screen name="AssignTenant" component={FeatureScreen} initialParams={{ screenKey: 'AssignTenant' }} /><Stack.Screen name="CreateCharge" component={FeatureScreen} initialParams={{ screenKey: 'CreateCharge' }} /><Stack.Screen name="CreateNotice" component={FeatureScreen} initialParams={{ screenKey: 'CreateNotice' }} /><Stack.Screen name="ApproveMoveout" component={FeatureScreen} initialParams={{ screenKey: 'ApproveMoveout' }} /></Stack.Navigator>;
}

export function OwnerNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name="OwnerTabs">{() => <RoleTabs role="owner" />}</Stack.Screen><Stack.Screen name="AssignTenant" component={FeatureScreen} initialParams={{ screenKey: 'AssignTenant' }} /><Stack.Screen name="CreateCharge" component={FeatureScreen} initialParams={{ screenKey: 'CreateCharge' }} /><Stack.Screen name="ChangeRent" component={FeatureScreen} initialParams={{ screenKey: 'ChangeRent' }} /><Stack.Screen name="ApproveMoveout" component={FeatureScreen} initialParams={{ screenKey: 'ApproveMoveout' }} /><Stack.Screen name="IssueRefund" component={FeatureScreen} initialParams={{ screenKey: 'IssueRefund' }} /></Stack.Navigator>;
}
