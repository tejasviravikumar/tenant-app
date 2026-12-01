import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminDashboardScreen from '../features/admin/screens/AdminDashboardScreen';
import OwnerDashboardScreen from '../features/owner/screens/OwnerDashboardScreen';
import TenantHomeScreen from '../features/tenant/screens/HomeScreen';
import FeatureScreen from '../features/shared/screens/FeatureScreen';
import colors from '../theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const icons = { Dashboard: '⌂', Bills: '▤', Requests: '⌁', Payments: '↗', Profile: '○', Tenants: '♧', Finance: '₹', Notices: '✿', Property: '⌂', Overview: '◷' };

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

  return <Tab.Navigator screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: colors.forest, tabBarInactiveTintColor: '#92998F', tabBarLabelStyle: { fontSize: 9, fontWeight: '700', marginBottom: 4 }, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 63, paddingTop: 7, paddingBottom: 4 }, tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18, fontWeight: '700' }}>{icons[route.name] || '•'}</Text> })}>{screens.map(([name, component, initialParams]) => <Tab.Screen key={name} name={name} component={component} initialParams={initialParams} />)}</Tab.Navigator>;
}

export function TenantNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name="TenantTabs">{() => <RoleTabs role="tenant" />}</Stack.Screen><Stack.Screen name="Notices" component={FeatureScreen} initialParams={{ screenKey: 'TenantNotices' }} /><Stack.Screen name="NewRequest" component={FeatureScreen} initialParams={{ screenKey: 'NewRequest' }} /></Stack.Navigator>;
}

export function AdminNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name="AdminTabs">{() => <RoleTabs role="admin" />}</Stack.Screen><Stack.Screen name="AssignTenant" component={FeatureScreen} initialParams={{ screenKey: 'AssignTenant' }} /><Stack.Screen name="CreateCharge" component={FeatureScreen} initialParams={{ screenKey: 'CreateCharge' }} /><Stack.Screen name="CreateNotice" component={FeatureScreen} initialParams={{ screenKey: 'CreateNotice' }} /><Stack.Screen name="TenantDetails" component={FeatureScreen} initialParams={{ screenKey: 'AdminTenants' }} /></Stack.Navigator>;
}

export function OwnerNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name="OwnerTabs">{() => <RoleTabs role="owner" />}</Stack.Screen><Stack.Screen name="Notices" component={FeatureScreen} initialParams={{ screenKey: 'OwnerNotices' }} /><Stack.Screen name="HouseDetails" component={FeatureScreen} initialParams={{ screenKey: 'OwnerProperty' }} /><Stack.Screen name="AssignTenant" component={FeatureScreen} initialParams={{ screenKey: 'AssignTenant' }} /><Stack.Screen name="CreateCharge" component={FeatureScreen} initialParams={{ screenKey: 'CreateCharge' }} /><Stack.Screen name="ChangeRent" component={FeatureScreen} initialParams={{ screenKey: 'ChangeRent' }} /><Stack.Screen name="ApproveMoveout" component={FeatureScreen} initialParams={{ screenKey: 'ApproveMoveout' }} /><Stack.Screen name="IssueRefund" component={FeatureScreen} initialParams={{ screenKey: 'IssueRefund' }} /></Stack.Navigator>;
}
