import React, { createContext, useContext, useMemo, useState } from 'react';
import { DEFAULT_TENANT_HOUSE_ID } from '../constants/houseDetails';

const PreviewDataContext = createContext(null);

const initialHouses = [
  { id: DEFAULT_TENANT_HOUSE_ID, floor: 'Ground Floor', position: 'First house', rent: 18500, tenant: 'Aarav Sharma', mobile: '+91 98765 43210', occupancy: 'Occupied' },
  { id: 'GF2', floor: 'Ground Floor', position: 'Second house', rent: 19000, tenant: 'Meera Nair', mobile: '+91 98765 43211', occupancy: 'Occupied' },
  { id: 'FF1', floor: 'First Floor', position: 'First house', rent: 20500, tenant: 'Kabir Rao', mobile: '+91 98765 43212', occupancy: 'Occupied' },
  { id: 'FF2', floor: 'First Floor', position: 'Second house', rent: 21000, tenant: '', mobile: '', occupancy: 'Vacant' },
  { id: 'SF2', floor: 'Second Floor', position: 'Second house', rent: 22000, tenant: 'Diya Shah', mobile: '+91 98765 43214', occupancy: 'Occupied' },
];

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PreviewDataProvider({ children }) {
  const [houses, setHouses] = useState(initialHouses);
  const [rentHistory, setRentHistory] = useState(initialHouses.map(({ id, rent }) => ({ id: makeId('rent'), houseId: id, amount: rent, effectiveDate: '01/12/2026' })));
  const [requests, setRequests] = useState([
    { id: 'request-1', houseId: DEFAULT_TENANT_HOUSE_ID, category: 'Plumbing', description: 'Tap leak in kitchen', createdAt: '29/11/2026', status: 'Open' },
    { id: 'request-2', houseId: 'SF2', category: 'Electrical', description: 'Hallway light not working', createdAt: '27/11/2026', status: 'In progress' },
  ]);
  const [charges, setCharges] = useState([
    { id: 'charge-1', houseId: DEFAULT_TENANT_HOUSE_ID, type: 'Rent', description: 'Rent · December 2026', amount: 18500, status: 'Pending', dueDate: '05/12/2026' },
    { id: 'charge-2', houseId: DEFAULT_TENANT_HOUSE_ID, type: 'Maintenance', description: 'Maintenance · December 2026', amount: 2000, status: 'Pending', dueDate: '05/12/2026' },
  ]);
  const [payments] = useState([
    { id: 'payment-1', houseId: DEFAULT_TENANT_HOUSE_ID, type: 'Rent', description: 'Rent · November 2026', amount: 18500, status: 'Successful', paidAt: '04/11/2026' },
    { id: 'payment-2', houseId: DEFAULT_TENANT_HOUSE_ID, type: 'Maintenance', description: 'Maintenance · November 2026', amount: 2000, status: 'Successful', paidAt: '03/11/2026' },
  ]);
  const [expenses] = useState([{ id: 'expense-1', houseId: DEFAULT_TENANT_HOUSE_ID, type: 'Maintenance', description: 'Hallway light repair', amount: 3250, date: '26/11/2026' }]);
  const [notices, setNotices] = useState([
    { id: 'notice-1', title: 'Water supply maintenance', message: 'Water supply may be interrupted on Saturday morning.', date: '28/11/2026', audience: 'All residents' },
    { id: 'notice-2', title: 'Common area upkeep', message: 'The lobby will be refreshed this weekend.', date: '24/11/2026', audience: 'All residents' },
  ]);
  const [moveOuts, setMoveOuts] = useState([
    { id: 'moveout-1', houseId: 'SF2', requestedDate: '28/12/2026', submittedAt: '28/11/2026', reason: 'Relocating for work', status: 'Pending' },
  ]);
  const [refunds, setRefunds] = useState([]);

  const actions = useMemo(() => ({
    addRequest: (request) => setRequests((items) => [{ ...request, id: makeId('request'), createdAt: '02/12/2026', status: 'Open' }, ...items]),
    resolveRequest: (requestId) => setRequests((items) => items.map((item) => item.id === requestId ? { ...item, status: 'Resolved' } : item)),
    assignTenant: ({ houseId, tenant, mobile }) => {
      const selected = houses.find((house) => house.id === houseId);
      if (!selected || selected.occupancy !== 'Vacant') throw new Error('Choose a vacant tenant house.');
      setHouses((items) => items.map((house) => house.id === houseId ? { ...house, tenant, mobile, occupancy: 'Occupied' } : house));
    },
    changeRent: ({ houseId, amount, effectiveDate }) => {
      const selected = houses.find((house) => house.id === houseId);
      if (!selected) throw new Error('Choose one of the five tenant houses.');
      setHouses((items) => items.map((house) => house.id === houseId ? { ...house, rent: amount } : house));
      setRentHistory((items) => [{ id: makeId('rent'), houseId, amount, effectiveDate }, ...items]);
    },
    addCharge: (charge) => {
      const selected = houses.find((house) => house.id === charge.houseId);
      if (!selected) throw new Error('Choose one of the five tenant houses.');
      if (charge.type === 'Rent' && selected.occupancy === 'Vacant') throw new Error('A vacant house cannot receive tenant rent dues.');
      setCharges((items) => [{ ...charge, id: makeId('charge'), status: 'Pending' }, ...items]);
    },
    addNotice: (notice) => setNotices((items) => [{ ...notice, id: makeId('notice'), date: '02/12/2026', audience: 'All residents' }, ...items]),
    addMoveOut: (moveOut) => setMoveOuts((items) => [{ ...moveOut, id: makeId('moveout'), submittedAt: '02/12/2026', status: 'Pending' }, ...items]),
    reviewMoveOut: ({ moveOutId, approved, note }) => setMoveOuts((items) => items.map((item) => item.id === moveOutId ? { ...item, status: approved ? 'Approved' : 'Declined', reviewNote: note } : item)),
    addRefund: (refund) => setRefunds((items) => [{ ...refund, id: makeId('refund'), status: 'Refund draft' }, ...items]),
  }), [houses]);

  const value = useMemo(() => ({ houses, rentHistory, requests, charges, payments, expenses, notices, moveOuts, refunds, ...actions }), [houses, rentHistory, requests, charges, payments, expenses, notices, moveOuts, refunds, actions]);
  return <PreviewDataContext.Provider value={value}>{children}</PreviewDataContext.Provider>;
}

export function usePreviewData() {
  const context = useContext(PreviewDataContext);
  if (!context) throw new Error('usePreviewData must be used inside PreviewDataProvider.');
  return context;
}
