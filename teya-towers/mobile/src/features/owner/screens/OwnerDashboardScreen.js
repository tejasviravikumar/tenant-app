import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { SectionTitle, StatusPill } from '../../../components/cards/InfoCard';
import houses from '../../../constants/houseDetails';
import colors from '../../../theme/colors';

export default function OwnerDashboardScreen({ navigation }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingHorizontal: 21, paddingTop: 5, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <PageHeader eyebrow="TEYA TOWERS  ·  OWNER VIEW" title={'Good morning,\nlet’s take a look.'} onNotifications={() => navigation?.navigate('Notices')} />
      <View style={{ backgroundColor: colors.forest, borderRadius: 24, padding: 20, minHeight: 155, flexDirection: 'row', alignItems: 'center', marginBottom: 23 }}>
        <View style={{ flex: 1 }}><Text style={{ color: '#C7D9C5', fontSize: 10, letterSpacing: 1, fontWeight: '800' }}>YOUR BUILDING</Text><Text style={{ color: colors.white, fontSize: 23, lineHeight: 28, fontWeight: '800', marginTop: 10 }}>Five homes.{ '\n' }One happy community.</Text><Text style={{ color: '#D1DFD1', fontSize: 10, marginTop: 7 }}>A clear view of how things are going.</Text></View>
        <View style={{ width: 73, height: 73, borderRadius: 27, backgroundColor: '#527657', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] }}><Text style={{ color: '#D8E7BD', fontSize: 43 }}>✳</Text></View>
      </View>
      <SectionTitle title="The homes" note="All 5 tenant houses" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
        {houses.map((house, index) => {
          const vacant = house.id === 'FF2';
          return <View key={house.id} style={{ width: '18%', flexGrow: 1, paddingVertical: 11, paddingHorizontal: 7, alignItems: 'center', borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
            <View style={{ width: 29, height: 29, borderRadius: 11, backgroundColor: vacant ? colors.paleGold : colors.paleSage, alignItems: 'center', justifyContent: 'center', marginBottom: 7 }}><Text style={{ color: colors.forest, fontSize: 10, fontWeight: '800' }}>{house.id}</Text></View>
            <Text style={{ color: colors.ink, fontSize: 11, fontWeight: '800' }}>{house.id}</Text>
            <Text style={{ color: colors.muted, fontSize: 8, marginTop: 4 }}>{vacant ? 'Vacant' : 'Occupied'}</Text>
            <View style={{ width: '90%', height: 3, borderRadius: 3, backgroundColor: vacant ? colors.marigold : colors.leaf, marginTop: 8 }} />
          </View>;
        })}
      </View>
      <SectionTitle title="This month" note="DECEMBER 2026" />
      <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 19, padding: 16, marginBottom: 22, borderWidth: 1, borderColor: colors.line }}>
        <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 9, letterSpacing: 0.7, fontWeight: '800' }}>RENT COLLECTED</Text><Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800', marginTop: 8 }}>₹61,000</Text><Text style={{ color: colors.muted, fontSize: 9, marginTop: 4 }}>4 occupied houses</Text></View>
        <View style={{ width: 1, backgroundColor: colors.line, marginHorizontal: 13 }} />
        <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 9, letterSpacing: 0.7, fontWeight: '800' }}>OUTSTANDING</Text><Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800', marginTop: 8 }}>₹19,000</Text><Text style={{ color: colors.muted, fontSize: 9, marginTop: 4 }}>GF2 · 1 payment due</Text></View>
      </View>
      <SectionTitle title="A little heads-up" note="1 upcoming move-out" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, padding: 14, borderRadius: 18, backgroundColor: colors.paleClay, marginBottom: 15 }}>
        <View style={{ width: 44, height: 48, borderRadius: 13, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.ink, fontSize: 17, fontWeight: '800' }}>28</Text><Text style={{ color: colors.muted, fontSize: 8, fontWeight: '800' }}>DEC</Text></View>
        <View style={{ flex: 1 }}><Text style={{ color: colors.ink, fontSize: 11, fontWeight: '800' }}>A home may soon be available</Text><Text style={{ color: colors.muted, fontSize: 9, marginTop: 4 }}>SF2 · Planned move-out · 28/12/2026</Text></View><Text style={{ color: colors.leaf, fontSize: 24 }}>›</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[['＋', 'Add charge', 'CreateCharge'], ['↗', 'View reports', 'Overview'], ['⌂', 'Manage houses', 'Property']].map(([icon, label, route]) => <TouchableOpacity key={label} onPress={() => navigation?.navigate(route)} style={{ flex: 1, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 15, paddingVertical: 12, borderWidth: 1, borderColor: colors.line }}><Text style={{ color: colors.leaf, fontSize: 18, fontWeight: '800' }}>{icon}</Text><Text style={{ color: colors.ink, fontSize: 9, fontWeight: '700', marginTop: 4 }}>{label}</Text></TouchableOpacity>)}
      </View>
    </ScrollView>
  );
}
