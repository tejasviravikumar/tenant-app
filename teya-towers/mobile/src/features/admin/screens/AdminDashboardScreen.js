import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { SectionTitle } from '../../../components/cards/InfoCard';
import colors from '../../../theme/colors';

const supportAreas = [
  { route: 'Tickets', title: 'Technical support tickets', description: 'Review login and app support requests.' },
  { route: 'Users', title: 'Account access', description: 'Manage application accounts and invitations.' },
  { route: 'Issues', title: 'App issues', description: 'Track application bugs and resolutions.' },
];

export default function AdminDashboardScreen({ navigation }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <PageHeader eyebrow="TEYA TOWERS · ADMIN" title="Support dashboard" onNotifications={() => navigation?.navigate('Notices')} />
      <View accessibilityRole="summary" style={{ backgroundColor: colors.paleGold, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 14, marginBottom: 18 }}>
        <Text style={{ color: colors.ink, fontSize: 12, fontWeight: '700' }}>Support data is not connected</Text>
        <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 5 }}>This local preview has no account, ticket, or issue service. No live support counts are available.</Text>
      </View>
      <SectionTitle title="Technical operations" note="Preview only" />
      {supportAreas.map((area) => <TouchableOpacity key={area.route} accessibilityRole="button" accessibilityLabel={`${area.title}. ${area.description}`} onPress={() => navigation?.navigate(area.route)} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 13, marginBottom: 9 }}>
        <Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700' }}>{area.title}</Text>
        <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 4 }}>{area.description}</Text>
      </TouchableOpacity>)}
    </ScrollView>
  );
}
