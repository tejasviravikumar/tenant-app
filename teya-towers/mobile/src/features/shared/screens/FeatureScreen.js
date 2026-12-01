import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../../../components/states/ScreenStates';
import houses from '../../../constants/houseDetails';
import colors from '../../../theme/colors';

const DEMO = {
  TenantBills: { eyebrow: 'YOUR ACCOUNT', title: 'Monthly bills', items: [['Rent · December 2026', '₹18,500', 'Due 05/12/2026', 'Pending'], ['Maintenance · December 2026', '₹2,000', 'Due 05/12/2026', 'Paid']] },
  TenantPayments: { eyebrow: 'YOUR ACCOUNT', title: 'Payment history', items: [['Rent · November 2026', '₹18,500', 'Paid 04/11/2026', 'Successful'], ['Maintenance · November 2026', '₹2,000', 'Paid 03/11/2026', 'Successful']] },
  TenantRequests: { eyebrow: 'YOUR HOME', title: 'Maintenance requests', items: [] },
  TenantNotices: { eyebrow: 'TEYA TOWERS', title: 'Notices & updates', items: [['Water conservation week', 'Let’s help reduce water use across the building.', '28/11/2026', 'Community'], ['Common area upkeep', 'The lobby will be refreshed this weekend.', '24/11/2026', 'Building']] },
  TenantProfile: { eyebrow: 'YOUR ACCOUNT', title: 'Your profile', items: [['Name', 'Aarav Sharma'], ['House', 'GF · Ground Floor, first house'], ['Mobile', '+91 98765 43210'], ['Email', 'aarav@example.com']] },
  AdminTenants: { eyebrow: 'ADMIN DESK', title: 'Tenant management', items: [['GF', 'Aarav Sharma · +91 98765 43210', 'Occupied'], ['GF2', 'Meera Nair · +91 98765 43211', 'Occupied'], ['FF1', 'Kabir Rao · +91 98765 43212', 'Occupied'], ['FF2', 'Available for assignment', 'Vacant'], ['SF2', 'Diya Shah · +91 98765 43214', 'Occupied']] },
  AdminRequests: { eyebrow: 'ADMIN DESK', title: 'Maintenance requests', items: [['Tap leak in kitchen', 'GF · Submitted 29/11/2026', 'Open'], ['Hallway light not working', 'SF2 · Submitted 27/11/2026', 'In progress']] },
  AdminFinance: { eyebrow: 'ADMIN DESK', title: 'Bills & payments', items: [['Rent collected', '₹61,000', 'December 2026'], ['Outstanding rent', '₹19,000', 'GF2 · 1 payment due'], ['Maintenance collected', '₹8,000', 'December 2026'], ['Maintenance expenditure', '₹3,250', 'December 2026']] },
  AdminNotices: { eyebrow: 'ADMIN DESK', title: 'Notices', items: [['Water conservation week', 'Visible to all tenants', '28/11/2026'], ['Common area upkeep', 'Visible to all tenants', '24/11/2026']] },
  OwnerProperty: { eyebrow: 'OWNER VIEW', title: 'Property details', items: houses.map((house) => [house.id, `${house.floor} · ${house.position}`, house.id === 'FF2' ? 'Vacant' : 'Occupied']) },
  OwnerOverview: { eyebrow: 'OWNER VIEW', title: 'Maintenance & payments', items: [['Rent collected', '₹61,000', 'December 2026'], ['Rent outstanding', '₹19,000', 'GF2 · December 2026'], ['Maintenance collected', '₹8,000', 'December 2026'], ['Maintenance expenditure', '₹3,250', 'December 2026']] },
  OwnerNotices: { eyebrow: 'OWNER VIEW', title: 'Notices', items: [['Move-out notice · SF2', 'Requested move-out: 28/12/2026', 'Submitted 28/11/2026'], ['Water conservation week', 'Building notice', '28/11/2026']] },
};

const FORM_META = {
  NewRequest: ['YOUR HOME', 'New maintenance request'],
  AssignTenant: ['HOUSE MANAGEMENT', 'Assign a tenant'],
  CreateCharge: ['BILLING', 'Generate a bill'],
  CreateNotice: ['ANNOUNCEMENTS', 'Create a notice'],
  ChangeRent: ['HOUSE MANAGEMENT', 'Update house rent'],
  ApproveMoveout: ['MOVE-OUT REQUEST', 'Review move-out'],
  IssueRefund: ['PAYMENTS', 'Issue a refund'],
};

function Surface({ children, style }) {
  return <View style={[{ backgroundColor: colors.surface, borderRadius: 17, borderWidth: 1, borderColor: colors.line, padding: 14, marginBottom: 9 }, style]}>{children}</View>;
}

function ActionButton({ title, onPress, secondary = false }) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={{ backgroundColor: secondary ? colors.paleSage : colors.forest, paddingVertical: 12, paddingHorizontal: 15, borderRadius: 14, alignItems: 'center', marginTop: 10 }}><Text style={{ color: secondary ? colors.forest : colors.white, fontSize: 11, fontWeight: '800' }}>{title}</Text></TouchableOpacity>;
}

export default function FeatureScreen({ route, navigation }) {
  const screenKey = route?.params?.screenKey || route?.name || 'TenantBills';
  const config = DEMO[screenKey] || DEMO.TenantBills;
  const [submitting, setSubmitting] = useState(false);
  const [description, setDescription] = useState('');
  const [mobile, setMobile] = useState('+91 ');
  const [amount, setAmount] = useState('');
  const [houseId, setHouseId] = useState('GF');
  const [error, setError] = useState('');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [requestCategory, setRequestCategory] = useState('Plumbing');
  const [chargeType, setChargeType] = useState('Rent');
  const [requestResolved, setRequestResolved] = useState(false);
  const [showErrorPreview, setShowErrorPreview] = useState(false);

  const submit = (kind) => {
    setError('');
    if (kind === 'request' && description.trim().length < 10) return setError('Please describe the issue in at least 10 characters.');
    if (kind === 'tenant' && tenantName.trim().length < 2) return setError('Enter the tenant’s name.');
    if (kind === 'tenant' && !/^\+91\s?[6-9]\d{9}$/.test(mobile.replace(/\s/g, ''))) return setError('Enter a valid Indian mobile number starting with +91.');
    if (['charge', 'rent', 'refund'].includes(kind) && (!Number.isFinite(Number(amount)) || Number(amount) <= 0)) return setError('Enter an amount greater than ₹0.');
    if (kind === 'charge' && chargeType === 'Rent' && houseId === 'FF2') return setError('FF2 is vacant. A vacant house cannot receive tenant rent dues.');
    if (kind === 'notice' && noticeTitle.trim().length < 4) return setError('Add a notice title with at least 4 characters.');
    if (kind === 'notice' && description.trim().length < 10) return setError('Add a notice message with at least 10 characters.');
    if (kind === 'refund' && description.trim().length < 5) return setError('Add a refund reason.');
    if (kind === 'rent' && !/^\d{2}\/\d{2}\/\d{4}$/.test(effectiveDate)) return setError('Enter an effective date as DD/MM/YYYY.');
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      Alert.alert('Saved in preview', 'This is a local UI preview. Your information has not been sent to the server.');
    }, 350);
  };

  const isForm = ['NewRequest', 'AssignTenant', 'CreateCharge', 'CreateNotice', 'ChangeRent', 'ApproveMoveout', 'IssueRefund'].includes(screenKey);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingHorizontal: 21, paddingTop: 5, paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
      <PageHeader eyebrow={FORM_META[screenKey]?.[0] || config.eyebrow || 'TEYA TOWERS'} title={FORM_META[screenKey]?.[1] || config.title || 'Let’s take care of it.'} />
      {isForm ? <>
        <Surface>
          {screenKey === 'NewRequest' ? <>
            <Text style={label}>REQUEST TYPE</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 8, marginBottom: 13 }}>{['Plumbing', 'Electrical', 'Appliance', 'Other'].map((category) => <TouchableOpacity key={category} onPress={() => setRequestCategory(category)} style={{ backgroundColor: requestCategory === category ? colors.forest : colors.paleSage, paddingVertical: 8, paddingHorizontal: 11, borderRadius: 13 }}><Text style={{ color: requestCategory === category ? colors.white : colors.forest, fontSize: 10, fontWeight: '800' }}>{category}</Text></TouchableOpacity>)}</View>
            <Text style={label}>WHAT NEEDS ATTENTION?</Text>
            <TextInput value={description} onChangeText={setDescription} placeholder="Describe the issue…" placeholderTextColor={colors.muted} multiline textAlignVertical="top" maxLength={500} style={inputStyle(true)} />
            <Text style={hint}>Add a few details so the team can help faster.</Text>
          </> : null}
          {screenKey === 'AssignTenant' ? <>
            <Text style={label}>HOUSE</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 8, marginBottom: 16 }}>{houses.map((house) => <TouchableOpacity key={house.id} onPress={() => setHouseId(house.id)} style={{ backgroundColor: houseId === house.id ? colors.forest : colors.paleSage, paddingVertical: 8, paddingHorizontal: 13, borderRadius: 14 }}><Text style={{ color: houseId === house.id ? colors.white : colors.forest, fontSize: 11, fontWeight: '800' }}>{house.id}</Text></TouchableOpacity>)}</View>
            <Text style={label}>TENANT NAME</Text><TextInput value={tenantName} onChangeText={setTenantName} placeholder="Full name" style={inputStyle(false)} />
            <Text style={label}>TENANT MOBILE</Text><TextInput value={mobile} onChangeText={setMobile} keyboardType="phone-pad" placeholder="+91 98765 43210" style={inputStyle(false)} />
          </> : null}
          {screenKey === 'CreateCharge' ? <><Text style={label}>HOUSE · {houseId}</Text><View style={{ flexDirection: 'row', gap: 7, marginVertical: 9 }}>{houses.map((house) => <TouchableOpacity key={house.id} onPress={() => setHouseId(house.id)} style={{ backgroundColor: houseId === house.id ? colors.forest : colors.paleSage, padding: 8, borderRadius: 11 }}><Text style={{ color: houseId === house.id ? colors.white : colors.forest, fontSize: 10, fontWeight: '800' }}>{house.id}</Text></TouchableOpacity>)}</View><Text style={label}>CHARGE TYPE</Text><View style={{ flexDirection: 'row', gap: 7, marginVertical: 9 }}>{['Rent', 'Maintenance', 'Other'].map((type) => <TouchableOpacity key={type} onPress={() => setChargeType(type)} style={{ backgroundColor: chargeType === type ? colors.forest : colors.paleSage, padding: 8, borderRadius: 11 }}><Text style={{ color: chargeType === type ? colors.white : colors.forest, fontSize: 10, fontWeight: '800' }}>{type}</Text></TouchableOpacity>)}</View><Text style={label}>AMOUNT (₹)</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" style={inputStyle(false)} /><Text style={hint}>A vacant house stays visible but does not get tenant rent dues. Backend validation remains authoritative.</Text></> : null}
          {screenKey === 'CreateNotice' ? <><Text style={label}>NOTICE TITLE</Text><TextInput value={noticeTitle} onChangeText={setNoticeTitle} placeholder="e.g. Building water maintenance" style={inputStyle(false)} /><Text style={label}>MESSAGE</Text><TextInput value={description} onChangeText={setDescription} placeholder="Write a clear message for residents…" multiline textAlignVertical="top" style={inputStyle(true)} /></> : null}
          {screenKey === 'ChangeRent' ? <><Text style={label}>HOUSE · {houseId}</Text><View style={{ flexDirection: 'row', gap: 7, marginVertical: 9 }}>{houses.map((house) => <TouchableOpacity key={house.id} onPress={() => setHouseId(house.id)} style={{ backgroundColor: houseId === house.id ? colors.forest : colors.paleSage, padding: 8, borderRadius: 11 }}><Text style={{ color: houseId === house.id ? colors.white : colors.forest, fontSize: 10, fontWeight: '800' }}>{house.id}</Text></TouchableOpacity>)}</View><Text style={label}>NEW MONTHLY RENT (₹)</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" style={inputStyle(false)} /><Text style={label}>EFFECTIVE FROM (DD/MM/YYYY)</Text><TextInput value={effectiveDate} onChangeText={setEffectiveDate} placeholder="01/01/2027" keyboardType="numbers-and-punctuation" style={inputStyle(false)} /></> : null}
          {screenKey === 'ApproveMoveout' ? <><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '800' }}>Move-out request · SF2</Text><Text style={hint}>Requested date: 28/12/2026 · Reason: Relocating for work</Text><Text style={label}>REVIEW NOTE</Text><TextInput value={description} onChangeText={setDescription} placeholder="Optional note for the tenant" multiline style={inputStyle(true)} /></> : null}
          {screenKey === 'IssueRefund' ? <><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '800' }}>Refund payment · GF</Text><Text style={hint}>Payment reference: demo only</Text><Text style={label}>REFUND AMOUNT (₹)</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" style={inputStyle(false)} /><Text style={label}>REASON</Text><TextInput value={description} onChangeText={setDescription} placeholder="Add a refund reason" style={inputStyle(false)} /></> : null}
          {error ? <Text accessibilityRole="alert" style={{ color: colors.danger, fontSize: 11, marginTop: 11 }}>{error}</Text> : null}
          {submitting ? <LoadingState label="Saving in preview…" /> : <ActionButton title={screenKey === 'ApproveMoveout' ? 'Approve move-out' : screenKey === 'IssueRefund' ? 'Review refund' : 'Continue'} onPress={() => submit(screenKey === 'NewRequest' ? 'request' : screenKey === 'AssignTenant' ? 'tenant' : screenKey === 'CreateCharge' ? 'charge' : screenKey === 'CreateNotice' ? 'notice' : screenKey === 'ChangeRent' ? 'rent' : screenKey === 'IssueRefund' ? 'refund' : 'moveout')} />}
        </Surface>
      </> : config.items?.length ? config.items.map((item, index) => (
        <Surface key={`${item[0]}-${index}`}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1 }}><Text style={{ color: colors.ink, fontSize: 13, fontWeight: '800' }}>{item[0]}</Text><Text style={{ color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 5 }}>{item[2] || ''}</Text>{item[3] ? <Text style={{ color: colors.leaf, fontSize: 10, fontWeight: '800', marginTop: 6 }}>{item[3]}</Text> : null}</View>
            {item[1] ? <Text style={{ color: colors.forest, fontSize: 13, fontWeight: '800' }}>{item[1]}</Text> : null}
          </View>
          {screenKey === 'AdminRequests' && index === 0 ? <ActionButton title={requestResolved ? 'Resolved in preview' : 'Mark as resolved'} secondary onPress={() => setRequestResolved(true)} /> : null}
          {screenKey === 'TenantBills' && index === 0 ? <ActionButton title="Pay this bill" onPress={() => Alert.alert('Payment preview', 'Cashfree checkout will be connected in Phase 3.')} /> : null}
        </Surface>
      )) : <EmptyState title="Nothing here yet" body="When there’s an update, you’ll find it here." />}
      {['TenantRequests', 'AdminTenants', 'AdminFinance', 'AdminNotices'].includes(screenKey) ? <ActionButton title={screenKey === 'TenantRequests' ? 'New maintenance request' : screenKey === 'AdminTenants' ? 'Assign a tenant' : screenKey === 'AdminFinance' ? 'Create a charge' : 'Write a notice'} onPress={() => navigation?.navigate(screenKey === 'TenantRequests' ? 'NewRequest' : screenKey === 'AdminTenants' ? 'AssignTenant' : screenKey === 'AdminFinance' ? 'CreateCharge' : 'CreateNotice')} /> : null}
      {screenKey === 'OwnerOverview' ? <View style={{ marginTop: 4 }}><ActionButton title="Assign a tenant" onPress={() => navigation?.navigate('AssignTenant')} /><ActionButton title="Change house rent" secondary onPress={() => navigation?.navigate('ChangeRent')} /><ActionButton title="Create a charge" secondary onPress={() => navigation?.navigate('CreateCharge')} /><ActionButton title="Review move-out request" secondary onPress={() => navigation?.navigate('ApproveMoveout')} /><ActionButton title="Issue a refund" secondary onPress={() => navigation?.navigate('IssueRefund')} /></View> : null}
      <ActionButton title={showErrorPreview ? 'Hide error preview' : 'Preview error state'} secondary onPress={() => setShowErrorPreview(!showErrorPreview)} />
      {showErrorPreview ? <View style={{ marginTop: 11 }}><ErrorState onRetry={() => setShowErrorPreview(false)} /></View> : null}
    </ScrollView>
  );
}

const label = { color: colors.muted, fontSize: 9, letterSpacing: 0.8, fontWeight: '800', marginTop: 6 };
const hint = { color: colors.muted, fontSize: 10, marginTop: 7 };
const inputStyle = (multiline) => ({ backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.line, borderRadius: 13, minHeight: multiline ? 110 : 46, paddingHorizontal: 12, paddingVertical: 11, color: colors.ink, fontSize: 12, marginTop: 8, marginBottom: 13 });
