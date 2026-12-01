import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { SectionTitle, StatusPill } from '../../../components/cards/InfoCard';
import houses from '../../../constants/houseDetails';
import colors from '../../../theme/colors';

const rentByHouse = { GF: 18500, GF2: 19000, FF1: 20500, FF2: 21000, SF2: 22000 };

export default function AdminDashboardScreen({ navigation }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingHorizontal: 21, paddingTop: 5, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <PageHeader eyebrow="TEYA TOWERS  ·  ADMIN DESK" title={'The whole picture,\nall in one place.'} onNotifications={() => navigation?.navigate('Notices')} />
      <View style={{ backgroundColor: colors.paleSage, borderRadius: 23, padding: 19, flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View style={{ flex: 1 }}><Text style={{ color: colors.leaf, fontSize: 10, letterSpacing: 1, fontWeight: '800' }}>BUILDING OVERVIEW</Text><Text style={{ color: colors.forest, fontSize: 43, fontWeight: '800', lineHeight: 49, marginTop: 7 }}>4<Text style={{ color: colors.leaf, fontSize: 28 }}> / 5</Text></Text><Text style={{ color: colors.muted, fontSize: 11 }}>tenant houses are occupied</Text></View>
        <View style={{ width: 78, height: 78, borderRadius: 39, backgroundColor: colors.marigold, borderWidth: 9, borderColor: '#F7DEA1', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.forest, fontSize: 27 }}>⌂</Text></View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 22 }}>
        {[['₹1,01,000', 'RENT SET'], ['₹61,000', 'COLLECTED'], ['1', 'VACANT HOUSE']].map(([value, label]) => <View key={label} style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 16, padding: 11, borderWidth: 1, borderColor: colors.line }}><Text style={{ color: colors.leaf, fontSize: 15, fontWeight: '800', marginBottom: 8 }}>✳</Text><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '800' }}>{value}</Text><Text style={{ color: colors.muted, fontSize: 7, fontWeight: '800', marginTop: 5 }}>{label}</Text></View>)}
      </View>
      <SectionTitle title="House status" note="Manage ›" onPress={() => navigation?.navigate('Tenants')} />
      {houses.map((house) => {
        const vacant = house.id === 'FF2';
        return <View key={house.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <View style={{ width: 39, height: 39, borderRadius: 14, backgroundColor: vacant ? colors.paleGold : colors.paleSage, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.forest, fontSize: 10, fontWeight: '800' }}>{house.id}</Text></View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.ink, fontSize: 12, fontWeight: '800' }}>{house.id}</Text><Text style={{ color: colors.muted, fontSize: 9, marginTop: 4 }}>{vacant ? 'Available for assignment' : 'Tenant assigned'} · ₹{rentByHouse[house.id].toLocaleString('en-IN')} / month</Text></View>
          <StatusPill vacant={vacant}>{vacant ? 'Vacant' : 'Occupied'}</StatusPill>
        </View>;
      })}
      <SectionTitle title="Needs your attention" note="2 items" />
      {[
        ['⌁', 'One payment to follow up', 'FF2 · December rent · ₹18,500 outstanding'],
        ['↗', 'Move-out request received', 'FF2 · Review notice and requested date'],
      ].map(([icon, title, note]) => <View key={title} style={{ flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 13, marginBottom: 9 }}><Text style={{ color: colors.leaf, fontSize: 19, width: 26, textAlign: 'center' }}>{icon}</Text><View style={{ flex: 1 }}><Text style={{ color: colors.ink, fontSize: 11, fontWeight: '800' }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 9, marginTop: 4 }}>{note}</Text></View><Text style={{ color: colors.leaf, fontSize: 23 }}>›</Text></View>)}
    </ScrollView>
  );
}
