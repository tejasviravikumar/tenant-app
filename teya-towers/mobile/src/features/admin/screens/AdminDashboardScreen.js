import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { SectionTitle, StatusPill } from '../../../components/cards/InfoCard';
import { usePreviewData } from '../../../context/PreviewDataContext';
import colors from '../../../theme/colors';

function Metric({ label, value }) {
  return <View style={{ flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 12 }}><Text style={{ color: colors.muted, fontSize: 10 }}>{label}</Text><Text style={{ color: colors.ink, fontSize: 16, fontWeight: '700', marginTop: 7 }}>{value}</Text></View>;
}

export default function AdminDashboardScreen({ navigation }) {
  const { houses, requests, charges, moveOuts } = usePreviewData();
  const occupied = houses.filter((house) => house.occupancy === 'Occupied').length;
  const rentSet = houses.reduce((total, house) => total + house.rent, 0);
  const outstanding = houses.find((house) => house.id === 'GF2')?.rent || 0;
  const collected = Math.max(0, houses.filter((house) => house.occupancy === 'Occupied').reduce((total, house) => total + house.rent, 0) - outstanding);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <PageHeader eyebrow="TEYA TOWERS · ADMIN" title="Building overview" onNotifications={() => navigation?.navigate('Notices')} />
      <View style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 15, marginBottom: 15 }}><Text style={{ color: colors.muted, fontSize: 11 }}>OCCUPANCY</Text><Text style={{ color: colors.ink, fontSize: 30, fontWeight: '700', marginTop: 4 }}>{occupied} of {houses.length}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>tenant houses occupied</Text></View>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 19 }}>
        <Metric label="MONTHLY RENT SET" value={`₹${rentSet.toLocaleString('en-IN')}`} />
        <Metric label="COLLECTED" value={`₹${collected.toLocaleString('en-IN')}`} />
      </View>
      <SectionTitle title="Houses" note="Manage" onPress={() => navigation?.navigate('Tenants')} />
      {houses.map((house) => <TouchableOpacity key={house.id} onPress={() => navigation?.navigate('Tenants')} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}><View style={{ flex: 1 }}><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700' }}>{house.id}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{house.tenant || 'Available for assignment'} · ₹{house.rent.toLocaleString('en-IN')} / month</Text></View><StatusPill vacant={house.occupancy === 'Vacant'}>{house.occupancy}</StatusPill></TouchableOpacity>)}
      <SectionTitle title="Needs attention" note={`${requests.filter((request) => request.status !== 'Resolved').length + moveOuts.filter((item) => item.status === 'Pending').length} items`} />
      {requests.filter((request) => request.status !== 'Resolved').slice(0, 1).map((request) => <TouchableOpacity key={request.id} onPress={() => navigation?.navigate('Requests')} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 12, marginBottom: 8 }}><Text style={{ color: colors.ink, fontSize: 12, fontWeight: '700' }}>{request.description}</Text><Text style={{ color: colors.muted, fontSize: 10, marginTop: 4 }}>{request.houseId} · {request.status}</Text></TouchableOpacity>)}
      {moveOuts.filter((item) => item.status === 'Pending').slice(0, 1).map((item) => <TouchableOpacity key={item.id} onPress={() => navigation?.navigate('ApproveMoveout')} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 12, marginBottom: 8 }}><Text style={{ color: colors.ink, fontSize: 12, fontWeight: '700' }}>Move-out request · {item.houseId}</Text><Text style={{ color: colors.muted, fontSize: 10, marginTop: 4 }}>Requested date {item.requestedDate}</Text></TouchableOpacity>)}
      <Text style={{ color: colors.muted, fontSize: 10, marginTop: 6 }}>Charges in preview: {charges.length}</Text>
    </ScrollView>
  );
}
