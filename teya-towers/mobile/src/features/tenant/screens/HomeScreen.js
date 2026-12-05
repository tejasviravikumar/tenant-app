import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { SectionTitle, SummaryCard, StatusPill } from '../../../components/cards/InfoCard';
import { DEFAULT_TENANT_HOUSE_ID } from '../../../constants/houseDetails';
import { usePreviewData } from '../../../context/PreviewDataContext';
import colors from '../../../theme/colors';

const page = { flex: 1, backgroundColor: colors.canvas };
const content = { paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24 };

function QuickAction({ icon, title, subtitle, onPress }) {
  return (
    <TouchableOpacity accessibilityRole="button" onPress={onPress} style={{ width: '48%', flexGrow: 1, minHeight: 76, padding: 12, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, justifyContent: 'center' }}>
      <Text style={{ color: colors.forest, fontSize: 12, fontWeight: '700' }}>{icon}  {title}</Text>
      <Text style={{ color: colors.muted, fontSize: 10, marginTop: 4 }}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const { houses, charges, notices } = usePreviewData();
  const house = houses.find((item) => item.id === DEFAULT_TENANT_HOUSE_ID) || houses[0];
  const rent = charges.find((charge) => charge.houseId === house?.id && charge.type === 'Rent');
  const latestNotice = notices[0];
  return (
    <View style={page}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={content}>
        <PageHeader eyebrow="TEYA TOWERS  ·  YOUR HOME" title={'A little home,\na lot of comfort.'} onNotifications={() => navigation?.navigate('Notices')} />
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 21, borderWidth: 1, borderColor: colors.line }}>
          <Text style={{ color: colors.muted, fontSize: 11, fontWeight: '600' }}>YOUR HOUSE</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 7 }}>
            <View><Text style={{ color: colors.ink, fontSize: 28, fontWeight: '700' }}>{house?.id || DEFAULT_TENANT_HOUSE_ID}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 2 }}>{house?.floor} · {house?.position}</Text></View>
            <StatusPill>{house?.occupancy || 'Occupied'}</StatusPill>
          </View>
          <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 12 }} />
          <View><Text style={{ color: colors.muted, fontSize: 10 }}>MONTHLY RENT</Text><Text style={{ color: colors.ink, fontSize: 18, fontWeight: '700', marginTop: 3 }}>₹{(house?.rent || 0).toLocaleString('en-IN')}</Text></View>
        </View>
        <SectionTitle title="Your month" note="DECEMBER 2026" />
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 23 }}>
          <SummaryCard label="NEXT RENT" value={`₹${(rent?.amount || house?.rent || 0).toLocaleString('en-IN')}`} note={`Due ${rent?.dueDate || '05/12/2026'}`} />
          <SummaryCard label="MAINTENANCE" value="View bills" note="Monthly charges" tone="sage" />
        </View>
        <SectionTitle title="Make yourself at home" note="" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 18 }}>
          <QuickAction icon="₹" title="Bills" subtitle="View monthly charges" onPress={() => navigation?.navigate('Bills')} />
          <QuickAction icon="+" title="Maintenance" subtitle="Submit a request" onPress={() => navigation?.navigate('NewRequest')} />
          <QuickAction icon="↗" title="Payments" subtitle="View payment history" onPress={() => navigation?.navigate('Payments')} />
          <QuickAction icon="≡" title="Notices" subtitle="Building announcements" onPress={() => navigation?.navigate('Notices')} />
        </View>
        {latestNotice ? <TouchableOpacity onPress={() => navigation?.navigate('Notices')} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 14 }}><Text style={{ color: colors.muted, fontSize: 10 }}>LATEST NOTICE</Text><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700', marginTop: 5 }}>{latestNotice.title}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 4 }}>{latestNotice.message}</Text></TouchableOpacity> : null}
      </ScrollView>
    </View>
  );
}
