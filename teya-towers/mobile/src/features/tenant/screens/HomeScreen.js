import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { SectionTitle, SummaryCard, StatusPill } from '../../../components/cards/InfoCard';
import colors from '../../../theme/colors';

const page = { flex: 1, backgroundColor: colors.canvas };
const content = { paddingHorizontal: 21, paddingTop: 5, paddingBottom: 28 };

function HomeIllustration() {
  return (
    <View style={{ width: 126, height: 112, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={{ position: 'absolute', right: 8, top: 5, width: 68, height: 68, borderRadius: 35, backgroundColor: '#F7D98F' }} />
      <View style={{ width: 82, height: 36, backgroundColor: colors.clay, borderRadius: 10, transform: [{ rotate: '-7deg' }], marginBottom: -8, zIndex: 2 }} />
      <View style={{ width: 80, height: 70, backgroundColor: colors.surface, borderRadius: 12, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{ width: 22, height: 42, backgroundColor: colors.leaf, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
        <View style={{ position: 'absolute', width: 15, height: 15, backgroundColor: colors.marigold, borderRadius: 5, right: 8, top: 17 }} />
      </View>
      <View style={{ position: 'absolute', left: 5, bottom: 2, width: 3, height: 28, backgroundColor: colors.leaf, transform: [{ rotate: '-10deg' }] }} />
      <View style={{ position: 'absolute', left: 0, bottom: 22, width: 17, height: 10, borderRadius: 9, backgroundColor: colors.leaf, transform: [{ rotate: '-28deg' }] }} />
    </View>
  );
}

function QuickAction({ icon, title, subtitle, color, onPress }) {
  return (
    <TouchableOpacity accessibilityRole="button" onPress={onPress} style={{ width: '48%', flexGrow: 1, minHeight: 110, padding: 13, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
      <View style={{ width: 32, height: 32, borderRadius: 11, backgroundColor: color, alignItems: 'center', justifyContent: 'center', marginBottom: 9 }}><Text style={{ color: colors.forest, fontSize: 17, fontWeight: '800' }}>{icon}</Text></View>
      <Text style={{ color: colors.ink, fontSize: 12, fontWeight: '800' }}>{title}</Text>
      <Text style={{ color: colors.muted, fontSize: 10, marginTop: 3 }}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  return (
    <View style={page}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={content}>
        <PageHeader eyebrow="TEYA TOWERS  ·  YOUR HOME" title={'A little home,\na lot of comfort.'} onNotifications={() => navigation?.navigate('Notices')} />
        <View style={{ backgroundColor: colors.paleGold, borderRadius: 25, padding: 19, marginBottom: 25 }}>
          <View style={{ minHeight: 110, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View><Text style={{ color: colors.leaf, fontSize: 10, letterSpacing: 1, fontWeight: '800' }}>YOUR HOUSE</Text><Text style={{ color: colors.forest, fontSize: 45, fontWeight: '800', marginTop: 4 }}>GF</Text><Text style={{ color: colors.muted, fontSize: 11 }}>Ground Floor · First house</Text></View>
            <HomeIllustration />
          </View>
          <View style={{ height: 1, backgroundColor: 'rgba(41,75,58,0.14)', marginVertical: 13 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View><Text style={{ color: colors.muted, fontSize: 9, letterSpacing: 0.8, fontWeight: '800' }}>MONTHLY RENT</Text><Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800', marginTop: 4 }}>₹18,500</Text></View>
            <StatusPill>Occupied</StatusPill>
          </View>
        </View>
        <SectionTitle title="Your month, at a glance" note="DECEMBER 2026" />
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 23 }}>
          <SummaryCard label="NEXT RENT" value="₹18,500" note="Due 05/12/2026" tone="paper" />
          <SummaryCard label="MAINTENANCE" value="All clear" note="Nothing pending" tone="sage" />
        </View>
        <SectionTitle title="Make yourself at home" note="" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 18 }}>
          <QuickAction icon="↗" title="Pay rent" subtitle="Secure one-time payment" color={colors.paleGold} onPress={() => navigation?.navigate('Bills')} />
          <QuickAction icon="⌁" title="Get help" subtitle="Raise a maintenance request" color={colors.paleSage} onPress={() => navigation?.navigate('NewRequest')} />
          <QuickAction icon="▤" title="Receipts" subtitle="Your payment history" color={colors.paleClay} onPress={() => navigation?.navigate('Payments')} />
          <QuickAction icon="✿" title="Community" subtitle="Tower announcements" color={colors.paleSage} onPress={() => navigation?.navigate('Notices')} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.paleSage, borderRadius: 19, padding: 15 }}>
          <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.leaf, fontSize: 21 }}>☀</Text></View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.ink, fontSize: 12, fontWeight: '800' }}>A greener home, together</Text><Text style={{ color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 3 }}>Small steps make a brighter place to live. Read this month’s sustainability note.</Text></View>
          <Text style={{ color: colors.leaf, fontSize: 24 }}>›</Text>
        </View>
      </ScrollView>
    </View>
  );
}
