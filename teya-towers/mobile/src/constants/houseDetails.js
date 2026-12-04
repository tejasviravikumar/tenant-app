// This is the complete tenant-house catalog. SF1 is intentionally excluded.
export const DEFAULT_TENANT_HOUSE_ID = 'GF1';

const houses = [
  { id: DEFAULT_TENANT_HOUSE_ID, floor: 'Ground Floor', position: 'First house' },
  { id: 'GF2', floor: 'Ground Floor', position: 'Second house' },
  { id: 'FF1', floor: 'First Floor', position: 'First house' },
  { id: 'FF2', floor: 'First Floor', position: 'Second house' },
  { id: 'SF2', floor: 'Second Floor', position: 'Second house' },
];

export const HOUSE_IDS = houses.map((house) => house.id);
export default houses;
