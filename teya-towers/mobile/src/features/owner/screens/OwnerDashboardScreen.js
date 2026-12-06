import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { SectionTitle, StatusPill } from '../../../components/cards/InfoCard';
import { usePreviewData } from '../../../context/PreviewDataContext';
import colors from '../../../theme/colors';

function Metric({ label, value }) {
  return <View style={{ flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 12 }}><Text style={{ color: colors.muted, fontSize: 10 }}>{label}</Text><Text style={{ color: colors.ink, fontSize: 16, fontWeight: '700', marginTop: 7 }}>{value}</Text></View>;
}

export default function OwnerDashboardScreen({ navigation }) {
  const { houses, moveOuts, payments, expenses } = usePreviewData();
  const rentSet = houses.reduce((total, house) => total + house.rent, 0);
  const outstanding = houses.find((house) => house.id === 'GF2')?.rent || 0;
  const occupiedRent = houses.filter((house) => house.occupancy === 'Occupied').reduce((total, house) => total + house.rent, 0);
  const collected = Math.max(0, occupiedRent - outstanding);
  const pendingMoveOuts = moveOuts.filter((item) => item.status === 'Pending');
  const maintenanceCollected = payments.filter((item) => item.type === 'Maintenance').reduce((total, item) => total + item.amount, 0);
  const maintenanceSpent = expenses.filter((item) => item.type === 'Maintenance').reduce((total, item) => total + item.amount, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <PageHeader eyebrow="TEYA TOWERS · OWNER" title="Property overview" onNotifications={() => navigation?.navigate('Notices')} />
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 17 }}><Metric label="HOUSES" value={`${houses.length} total · ${houses.filter((house) => house.occupancy === 'Vacant').length} vacant`} /><Metric label="MONTHLY RENT SET" value={`₹${rentSet.toLocaleString('en-IN')}`} /></View>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 19 }}><Metric label="COLLECTED" value={`₹${collected.toLocaleString('en-IN')}`} /><Metric label="OUTSTANDING" value={`₹${outstanding.toLocaleString('en-IN')}`} /></View>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 19 }}><Metric label="MAINTENANCE COLLECTED" value={`₹${maintenanceCollected.toLocaleString('en-IN')}`} /><Metric label="MAINTENANCE SPENT" value={`₹${maintenanceSpent.toLocaleString('en-IN')}`} /></View>
      <SectionTitle title="House occupancy" note="Property" onPress={() => navigation?.navigate('Property')} />
      {houses.map((house) => <TouchableOpacity key={house.id} onPress={() => navigation?.navigate('Property')} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: colors.line }}><View style={{ flex: 1 }}><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700' }}>{house.id}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{house.tenant || 'Available'} · ₹{house.rent.toLocaleString('en-IN')} / month</Text></View><StatusPill vacant={house.occupancy === 'Vacant'}>{house.occupancy}</StatusPill></TouchableOpacity>)}
      <SectionTitle title="Upcoming move-outs" note={`${pendingMoveOuts.length} pending`} />
      {pendingMoveOuts.length ? pendingMoveOuts.map((item) => <TouchableOpacity key={item.id} onPress={() => navigation?.navigate('Overview')} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 12, marginBottom: 8 }}><Text style={{ color: colors.ink, fontSize: 12, fontWeight: '700' }}>{item.houseId} · {item.requestedDate}</Text><Text style={{ color: colors.muted, fontSize: 10, marginTop: 4 }}>{item.reason}</Text></TouchableOpacity>) : <Text style={{ color: colors.muted, fontSize: 11, marginVertical: 10 }}>No pending move-outs.</Text>}
      <SectionTitle title="Property actions" />
      <View style={{ gap: 8 }}>
        <Action label="Assign a tenant" onPress={() => navigation?.navigate('AssignTenant')} />
        <Action label="Change house rent" onPress={() => navigation?.navigate('ChangeRent')} />
        <Action label="Create a charge" onPress={() => navigation?.navigate('CreateCharge')} />
        <Action label="Review move-out requests" onPress={() => navigation?.navigate('Overview')} />
        <Action label="Review refunds" onPress={() => navigation?.navigate('IssueRefund')} />
      </View>
    </ScrollView>
  );
}

function Action({ label, onPress }) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 13 }}><Text style={{ color: colors.forest, fontSize: 12, fontWeight: '600' }}>{label}  ›</Text></TouchableOpacity>;
}
