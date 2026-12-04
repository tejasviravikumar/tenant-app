import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import PageHeader from '../../../components/headers/PageHeader';
import { EmptyState } from '../../../components/states/ScreenStates';
import { StatusPill } from '../../../components/cards/InfoCard';
import { usePreviewData } from '../../../context/PreviewDataContext';
import colors from '../../../theme/colors';

const FORM_META = {
  NewRequest: ['YOUR HOUSE', 'New maintenance request'],
  MoveOutRequest: ['YOUR HOUSE', 'Request to move out'],
  AssignTenant: ['HOUSE MANAGEMENT', 'Assign a tenant'],
  CreateCharge: ['BILLING', 'Create a charge'],
  CreateNotice: ['ANNOUNCEMENTS', 'Create a notice'],
  ChangeRent: ['HOUSE MANAGEMENT', 'Change house rent'],
  ApproveMoveout: ['MOVE-OUT REQUESTS', 'Review request'],
  IssueRefund: ['PAYMENTS', 'Prepare a refund'],
};

const formatMoney = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

function isValidIndianDate(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return false;
  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function isAtLeastThirtyDaysAway(value) {
  if (!isValidIndianDate(value)) return false;
  const [day, month, year] = value.split('/').map(Number);
  const requestedDate = new Date(year, month - 1, day);
  requestedDate.setHours(0, 0, 0, 0);
  const earliest = new Date();
  earliest.setHours(0, 0, 0, 0);
  earliest.setDate(earliest.getDate() + 30);
  return requestedDate >= earliest;
}

function ActionButton({ title, onPress, secondary = false }) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={{ backgroundColor: secondary ? colors.surface : colors.forest, borderWidth: 1, borderColor: colors.forest, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 12, marginTop: 9, alignItems: 'center' }}><Text style={{ color: secondary ? colors.forest : colors.white, fontSize: 12, fontWeight: '600' }}>{title}</Text></TouchableOpacity>;
}

function Card({ children }) {
  return <View style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 13, marginBottom: 8 }}>{children}</View>;
}

function Field({ label, value, onChangeText, placeholder, keyboardType, multiline = false }) {
  return <View style={{ marginTop: 10 }}><Text style={{ color: colors.muted, fontSize: 10, fontWeight: '600' }}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.muted} keyboardType={keyboardType} multiline={multiline} textAlignVertical={multiline ? 'top' : 'center'} style={{ minHeight: multiline ? 96 : 42, borderWidth: 1, borderColor: colors.line, borderRadius: 6, backgroundColor: colors.surface, paddingHorizontal: 10, paddingVertical: 9, color: colors.ink, fontSize: 12, marginTop: 5 }} /></View>;
}

function ChoiceRow({ label, items, selected, onSelect, disabledValues = [] }) {
  return <View style={{ marginTop: 11 }}><Text style={{ color: colors.muted, fontSize: 10, fontWeight: '600' }}>{label}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>{items.map((item) => { const disabled = disabledValues.includes(item.value); return <TouchableOpacity key={item.value} disabled={disabled} accessibilityState={{ selected: selected === item.value, disabled }} onPress={() => onSelect(item.value)} style={{ borderWidth: 1, borderColor: selected === item.value ? colors.forest : colors.line, backgroundColor: selected === item.value ? colors.paleSage : colors.surface, borderRadius: 5, paddingVertical: 7, paddingHorizontal: 9, opacity: disabled ? 0.45 : 1 }}><Text style={{ color: colors.ink, fontSize: 10 }}>{item.label}</Text></TouchableOpacity>; })}</View></View>;
}

export default function FeatureScreen({ route, navigation }) {
  const screenKey = route?.params?.screenKey || route?.name || 'TenantBills';
  const {
    houses: liveHouses, rentHistory, requests, charges, payments, expenses, notices, moveOuts, refunds,
    addRequest, addMoveOut, resolveRequest, assignTenant, changeRent, addCharge, addNotice, reviewMoveOut, addRefund,
  } = usePreviewData();
  const [description, setDescription] = useState('');
  const [mobile, setMobile] = useState('+91 ');
  const [amount, setAmount] = useState('');
  const [houseId, setHouseId] = useState(screenKey === 'AssignTenant' ? 'FF2' : 'GF');
  const [error, setError] = useState('');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [requestCategory, setRequestCategory] = useState('Plumbing');
  const [chargeType, setChargeType] = useState('Rent');
  const [requestedMoveOutDate, setRequestedMoveOutDate] = useState('');
  const [selectedMoveOutId, setSelectedMoveOutId] = useState(route?.params?.moveOutId || '');
  const [selectedPaymentId, setSelectedPaymentId] = useState(payments[0]?.id || '');
  const [localNote, setLocalNote] = useState('');

  const pendingMoveOuts = moveOuts.filter((item) => item.status === 'Pending');
  const selectedMoveOut = moveOuts.find((item) => item.id === (selectedMoveOutId || pendingMoveOuts[0]?.id));
  const selectedPayment = payments.find((item) => item.id === selectedPaymentId);
  const config = useMemo(() => {
    const propertyRows = liveHouses.map((house) => ({ title: house.id, subtitle: `${house.floor} · ${house.position}`, amount: formatMoney(house.rent), status: house.occupancy, vacant: house.occupancy === 'Vacant' }));
    const listForHouse = (list) => list.filter((item) => item.houseId === 'GF');
    const rows = {
      TenantBills: listForHouse(charges).map((item) => ({ title: item.description, subtitle: `Due ${item.dueDate || '—'}`, amount: formatMoney(item.amount), status: item.status })),
      TenantPayments: listForHouse(payments).map((item) => ({ title: item.description, subtitle: `Paid ${item.paidAt}`, amount: formatMoney(item.amount), status: item.status })),
      TenantRequests: listForHouse(requests).map((item) => ({ title: `${item.category} · ${item.description}`, subtitle: `Submitted ${item.createdAt}`, status: item.status })),
      TenantNotices: notices.map((item) => ({ title: item.title, subtitle: item.message, status: item.date })),
      TenantProfile: [{ title: 'Name', subtitle: 'Aarav Sharma' }, { title: 'House', subtitle: 'GF · Ground Floor, first house' }, { title: 'Mobile', subtitle: '+91 98765 43210' }, { title: 'Email', subtitle: 'aarav@example.com' }],
      AdminTenants: propertyRows.map((house) => { const item = liveHouses.find((record) => record.id === house.title); return { ...house, subtitle: `${item.tenant || 'Available for assignment'} · ${item.mobile || 'No tenant assigned'}` }; }),
      AdminRequests: requests.map((item) => ({ title: `${item.category} · ${item.description}`, subtitle: `${item.houseId} · ${item.createdAt}`, status: item.status, id: item.id })),
      AdminFinance: [...charges.map((item) => ({ title: item.description, subtitle: `${item.houseId} · ${item.dueDate || 'No due date'}`, amount: formatMoney(item.amount), status: item.status })), ...payments.map((item) => ({ title: item.description, subtitle: `${item.houseId} · Paid ${item.paidAt}`, amount: formatMoney(item.amount), status: item.status })), ...expenses.map((item) => ({ title: item.description, subtitle: `${item.houseId} · ${item.date}`, amount: formatMoney(item.amount), status: 'Expenditure' }))],
      AdminNotices: notices.map((item) => ({ title: item.title, subtitle: item.message, status: item.date })),
      OwnerProperty: propertyRows,
      OwnerOverview: [
        { title: 'Rent collected', subtitle: 'Recorded payments', amount: formatMoney(payments.filter((item) => item.type === 'Rent').reduce((total, item) => total + item.amount, 0)) },
        { title: 'Rent outstanding', subtitle: 'Pending rent charges', amount: formatMoney(charges.filter((item) => item.type === 'Rent' && item.status === 'Pending').reduce((total, item) => total + item.amount, 0)) },
        { title: 'Maintenance collected', subtitle: 'Recorded payments', amount: formatMoney(payments.filter((item) => item.type === 'Maintenance').reduce((total, item) => total + item.amount, 0)) },
        { title: 'Maintenance expenditure', subtitle: 'Recorded expenses', amount: formatMoney(expenses.filter((item) => item.type === 'Maintenance').reduce((total, item) => total + item.amount, 0)) },
        { title: 'Rent history records', subtitle: `${rentHistory.length} rent entries recorded` },
        { title: 'Charges and payments', subtitle: `${charges.length} charges · ${payments.length} payments` },
        { title: 'Refunds', subtitle: `${refunds.length} refund drafts` },
        ...moveOuts.map((item) => ({ title: `Move-out · ${item.houseId}`, subtitle: `${item.reason} · requested ${item.requestedDate}`, status: item.status, id: item.id })),
      ],
      OwnerNotices: notices.map((item) => ({ title: item.title, subtitle: item.message, status: item.date })),
    };
    const titles = {
      TenantBills: ['YOUR ACCOUNT', 'Monthly bills'], TenantPayments: ['YOUR ACCOUNT', 'Payment history'], TenantRequests: ['YOUR HOUSE', 'Maintenance requests'], TenantNotices: ['TEYA TOWERS', 'Notices and announcements'], TenantProfile: ['YOUR ACCOUNT', 'Profile'],
      AdminTenants: ['ADMIN', 'Tenant management'], AdminRequests: ['ADMIN', 'Maintenance requests'], AdminFinance: ['ADMIN', 'Bills and payments'], AdminNotices: ['ADMIN', 'Notices'],
      OwnerProperty: ['OWNER', 'Property details'], OwnerOverview: ['OWNER', 'Maintenance and payments'], OwnerNotices: ['OWNER', 'Notices'],
    };
    return { eyebrow: titles[screenKey]?.[0] || 'TEYA TOWERS', title: titles[screenKey]?.[1] || 'Details', rows: rows[screenKey] || [] };
  }, [screenKey, liveHouses, rentHistory, requests, charges, payments, expenses, notices, moveOuts, refunds]);

  const isForm = Boolean(FORM_META[screenKey]);
  const updateAction = (kind, options = {}) => {
    setError('');
    setLocalNote('');
    try {
      if (kind === 'request') {
        if (description.trim().length < 10) throw new Error('Describe the issue in at least 10 characters.');
        addRequest({ houseId: 'GF', category: requestCategory, description: description.trim() });
        setLocalNote('Request added to this device’s preview only.');
        setDescription('');
      } else if (kind === 'moveout') {
        if (description.trim().length < 5) throw new Error('Enter a reason for moving out.');
        if (!isAtLeastThirtyDaysAway(requestedMoveOutDate)) throw new Error('Choose a date at least 30 days from today, formatted DD/MM/YYYY.');
        addMoveOut({ houseId: 'GF', requestedDate: requestedMoveOutDate, reason: description.trim() });
        setLocalNote('Move-out request added to this device’s preview only.');
        setDescription('');
      } else if (kind === 'tenant') {
        if (tenantName.trim().length < 2) throw new Error('Enter the tenant’s name.');
        if (!/^\+91\s?[6-9]\d{9}$/.test(mobile.replace(/\s/g, ''))) throw new Error('Enter a valid Indian mobile number starting with +91.');
        assignTenant({ houseId, tenant: tenantName.trim(), mobile: mobile.trim() });
        setLocalNote(`Tenant assignment shown locally for ${houseId}. No server request was sent.`);
        setTenantName('');
      } else if (kind === 'charge') {
        const parsedAmount = Number(amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) throw new Error('Enter an amount greater than ₹0.');
        addCharge({ houseId, type: chargeType, description: `${chargeType} · December 2026`, amount: parsedAmount, dueDate: '05/12/2026' });
        setLocalNote('Charge added to this device’s preview only.');
        setAmount('');
      } else if (kind === 'notice') {
        if (noticeTitle.trim().length < 4) throw new Error('Enter a title with at least 4 characters.');
        if (description.trim().length < 10) throw new Error('Enter a notice message with at least 10 characters.');
        addNotice({ title: noticeTitle.trim(), message: description.trim() });
        setLocalNote('Notice added to this device’s preview only.');
        setNoticeTitle('');
        setDescription('');
      } else if (kind === 'rent') {
        const parsedAmount = Number(amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) throw new Error('Enter an amount greater than ₹0.');
        if (!isValidIndianDate(effectiveDate)) throw new Error('Enter a real effective date as DD/MM/YYYY.');
        changeRent({ houseId, amount: parsedAmount, effectiveDate });
        setLocalNote(`Rent history updated in this device’s preview for ${houseId}.`);
        setAmount('');
      } else if (kind === 'moveoutReview') {
        if (!selectedMoveOut) throw new Error('There are no pending move-out requests.');
        reviewMoveOut({ moveOutId: selectedMoveOut.id, approved: options.approved, note: description.trim() });
        setLocalNote(`Request for ${selectedMoveOut.houseId} marked ${options.approved ? 'approved' : 'declined'} in this device’s preview.`);
      } else if (kind === 'refund') {
        const parsedAmount = Number(amount);
        if (!selectedPayment) throw new Error('Choose a payment record.');
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > selectedPayment.amount) throw new Error('Enter a refund amount between ₹1 and the original payment amount.');
        if (description.trim().length < 5) throw new Error('Enter a refund reason.');
        addRefund({ paymentId: selectedPayment.id, houseId: selectedPayment.houseId, amount: parsedAmount, reason: description.trim() });
        setLocalNote('Refund draft added locally. No refund was issued.');
        setAmount('');
        setDescription('');
      }
    } catch (caught) {
      setError(caught.message || 'Unable to update this local preview.');
    }
  };

  const back = navigation?.canGoBack() ? () => navigation.goBack() : undefined;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
      <PageHeader eyebrow={FORM_META[screenKey]?.[0] || config.eyebrow} title={FORM_META[screenKey]?.[1] || config.title} onBack={back} />
      {screenKey === 'TenantProfile' ? <Card><Text style={rowTitle}>Aarav Sharma</Text><Text style={rowSub}>Resident · GF</Text></Card> : null}
      {isForm ? <FormFields {...{ screenKey, houses: liveHouses, requests: pendingMoveOuts, payments, selectedMoveOut, selectedMoveOutId, setSelectedMoveOutId, selectedPaymentId, setSelectedPaymentId, houseId, setHouseId, tenantName, setTenantName, mobile, setMobile, amount, setAmount, description, setDescription, requestCategory, setRequestCategory, chargeType, setChargeType, noticeTitle, setNoticeTitle, effectiveDate, setEffectiveDate, requestedMoveOutDate, setRequestedMoveOutDate, error, localNote, onSubmit: updateAction }} /> : <ListContent {...{ screenKey, rows: config.rows, navigation, resolveRequest, onMoveOut: (id) => navigation?.navigate('ApproveMoveout', { moveOutId: id }) }} />}
      {!isForm && ['TenantRequests', 'AdminTenants', 'AdminFinance', 'AdminNotices'].includes(screenKey) ? <ActionButton title={screenKey === 'TenantRequests' ? 'New maintenance request' : screenKey === 'AdminTenants' ? 'Assign tenant' : screenKey === 'AdminFinance' ? 'Create charge' : 'Create notice'} onPress={() => navigation?.navigate(screenKey === 'TenantRequests' ? 'NewRequest' : screenKey === 'AdminTenants' ? 'AssignTenant' : screenKey === 'AdminFinance' ? 'CreateCharge' : 'CreateNotice')} /> : null}
      {!isForm && ['TenantRequests', 'TenantProfile'].includes(screenKey) ? <ActionButton secondary title="Request to move out" onPress={() => navigation?.navigate('MoveOutRequest')} /> : null}
      {!isForm && screenKey === 'OwnerOverview' ? <View style={{ marginTop: 12, gap: 7 }}><ActionButton title="Assign tenant" onPress={() => navigation?.navigate('AssignTenant')} /><ActionButton title="Change house rent" onPress={() => navigation?.navigate('ChangeRent')} /><ActionButton title="Create charge" onPress={() => navigation?.navigate('CreateCharge')} /><ActionButton title="Review move-out requests" onPress={() => navigation?.navigate('ApproveMoveout')} /><ActionButton title="Prepare refund" onPress={() => navigation?.navigate('IssueRefund')} /></View> : null}
    </ScrollView>
  );
}

function FormFields(props) {
  const { screenKey, houses, requests, payments, selectedMoveOut, selectedMoveOutId, setSelectedMoveOutId, selectedPaymentId, setSelectedPaymentId, houseId, setHouseId, tenantName, setTenantName, mobile, setMobile, amount, setAmount, description, setDescription, requestCategory, setRequestCategory, chargeType, setChargeType, noticeTitle, setNoticeTitle, effectiveDate, setEffectiveDate, requestedMoveOutDate, setRequestedMoveOutDate, error, localNote, onSubmit } = props;
  const vacantHouseIds = houses.filter((house) => house.occupancy === 'Vacant').map((house) => house.id);
  return <Card>
    {screenKey === 'NewRequest' ? <><ChoiceRow label="REQUEST TYPE" selected={requestCategory} onSelect={setRequestCategory} items={['Plumbing', 'Electrical', 'Appliance', 'Other'].map((value) => ({ value, label: value }))} /><Field label="ISSUE DESCRIPTION" value={description} onChangeText={setDescription} placeholder="Describe what needs attention" multiline /></> : null}
    {screenKey === 'MoveOutRequest' ? <><Field label="REASON FOR MOVING OUT" value={description} onChangeText={setDescription} placeholder="Required" multiline /><Field label="REQUESTED MOVE-OUT DATE (DD/MM/YYYY)" value={requestedMoveOutDate} onChangeText={setRequestedMoveOutDate} placeholder="02/01/2027" keyboardType="numbers-and-punctuation" /><Text style={rowSub}>At least 30 days’ notice is required. Local preview only.</Text></> : null}
    {screenKey === 'AssignTenant' ? <><ChoiceRow label="VACANT HOUSE" selected={houseId} onSelect={setHouseId} items={houses.map((house) => ({ value: house.id, label: `${house.id} · ${house.occupancy.toLowerCase()}` }))} disabledValues={houses.filter((house) => house.occupancy !== 'Vacant').map((house) => house.id)} /><Field label="TENANT NAME" value={tenantName} onChangeText={setTenantName} placeholder="Full name" /><Field label="MOBILE NUMBER" value={mobile} onChangeText={setMobile} placeholder="+91 98765 43210" keyboardType="phone-pad" /></> : null}
    {screenKey === 'CreateCharge' ? <><ChoiceRow label="HOUSE" selected={houseId} onSelect={setHouseId} items={houses.map((house) => ({ value: house.id, label: house.id }))} /><ChoiceRow label="CHARGE TYPE" selected={chargeType} onSelect={setChargeType} items={['Rent', 'Maintenance', 'Other'].map((value) => ({ value, label: value }))} /><Field label="AMOUNT (₹)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" /><Text style={rowSub}>Rent charges cannot be added to a vacant house.</Text></> : null}
    {screenKey === 'CreateNotice' ? <><Field label="TITLE" value={noticeTitle} onChangeText={setNoticeTitle} placeholder="Notice title" /><Field label="MESSAGE" value={description} onChangeText={setDescription} placeholder="Message for residents" multiline /></> : null}
    {screenKey === 'ChangeRent' ? <><ChoiceRow label="HOUSE" selected={houseId} onSelect={setHouseId} items={houses.map((house) => ({ value: house.id, label: house.id }))} /><Field label="NEW MONTHLY RENT (₹)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" /><Field label="EFFECTIVE DATE (DD/MM/YYYY)" value={effectiveDate} onChangeText={setEffectiveDate} placeholder="01/01/2027" keyboardType="numbers-and-punctuation" /></> : null}
    {screenKey === 'ApproveMoveout' ? <><ChoiceRow label="PENDING REQUEST" selected={selectedMoveOutId || selectedMoveOut?.id} onSelect={setSelectedMoveOutId} items={requests.map((item) => ({ value: item.id, label: `${item.houseId} · ${item.requestedDate}` }))} /><Text style={rowSub}>{selectedMoveOut?.reason || 'No pending request selected.'}</Text><Field label="REVIEW NOTE" value={description} onChangeText={setDescription} placeholder="Optional note" multiline /><View style={{ flexDirection: 'row', gap: 8 }}><ActionButton title="Approve" onPress={() => onSubmit('moveoutReview', { approved: true })} /><ActionButton title="Decline" secondary onPress={() => onSubmit('moveoutReview', { approved: false })} /></View></> : null}
    {screenKey === 'IssueRefund' ? <><ChoiceRow label="PAYMENT" selected={selectedPaymentId} onSelect={setSelectedPaymentId} items={payments.map((item) => ({ value: item.id, label: `${item.houseId} · ${item.description} · ${formatMoney(item.amount)}` }))} /><Field label="REFUND AMOUNT (₹)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" /><Field label="REASON" value={description} onChangeText={setDescription} placeholder="Required" multiline /><Text style={rowSub}>This creates a local refund draft only. No refund is sent.</Text></> : null}
    {screenKey !== 'ApproveMoveout' ? <ActionButton title={screenKey === 'IssueRefund' ? 'Save refund draft locally' : 'Save to local preview'} onPress={() => onSubmit(screenKey === 'NewRequest' ? 'request' : screenKey === 'MoveOutRequest' ? 'moveout' : screenKey === 'AssignTenant' ? 'tenant' : screenKey === 'CreateCharge' ? 'charge' : screenKey === 'CreateNotice' ? 'notice' : screenKey === 'ChangeRent' ? 'rent' : 'refund')} /> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: colors.danger, fontSize: 11, marginTop: 10 }}>{error}</Text> : null}
    {localNote ? <Text accessibilityRole="status" style={{ color: colors.forest, fontSize: 11, marginTop: 10 }}>{localNote}</Text> : null}
  </Card>;
}

function ListContent({ screenKey, rows, navigation, resolveRequest, onMoveOut }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" body="New records will appear here when they are added." actionLabel={screenKey === 'TenantRequests' ? 'Create maintenance request' : undefined} onAction={() => navigation?.navigate('NewRequest')} />;
  return <>{rows.map((row) => <Card key={row.id || `${row.title}-${row.subtitle}`}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><View style={{ flex: 1 }}><Text style={rowTitle}>{row.title}</Text>{row.subtitle ? <Text style={rowSub}>{row.subtitle}</Text> : null}</View>{row.amount ? <Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700' }}>{row.amount}</Text> : null}</View>
    {row.status ? <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}><StatusPill vacant={row.vacant || ['Pending', 'Open', 'Vacant'].includes(row.status)}>{row.status}</StatusPill>{screenKey === 'AdminRequests' && row.status !== 'Resolved' ? <TouchableOpacity onPress={() => resolveRequest(row.id)}><Text style={{ color: colors.forest, fontSize: 11, fontWeight: '600' }}>Mark resolved</Text></TouchableOpacity> : null}{screenKey === 'OwnerOverview' && row.id?.startsWith('moveout') && row.status === 'Pending' ? <TouchableOpacity onPress={() => onMoveOut(row.id)}><Text style={{ color: colors.forest, fontSize: 11, fontWeight: '600' }}>Review</Text></TouchableOpacity> : null}</View> : null}
    {screenKey === 'TenantBills' && row.status === 'Pending' && row.title.toLowerCase().includes('rent') ? <ActionButton secondary title="Payment unavailable in this preview" onPress={() => Alert.alert('Payment not connected', 'No payment was started. Cashfree will be integrated in Phase 3.')} /> : null}
  </Card>)}</>;
}

const rowTitle = { color: colors.ink, fontSize: 12, fontWeight: '700' };
const rowSub = { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 4 };
