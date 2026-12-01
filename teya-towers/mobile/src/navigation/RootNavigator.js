import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AdminNavigator from './AdminNavigator';
import OwnerNavigator from './OwnerNavigator';
import TenantNavigator from './TenantNavigator';

export default function RootNavigator({ role }) {
  return <NavigationContainer key={role}>{role === 'admin' ? <AdminNavigator /> : role === 'owner' ? <OwnerNavigator /> : <TenantNavigator />}</NavigationContainer>;
}
