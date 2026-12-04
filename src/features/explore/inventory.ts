import hero from '@/assets/room-5.asset.json';
import { addDays, differenceInCalendarDays, format, isValid, parseISO, startOfDay } from 'date-fns';
import { propertyCatalogue } from './catalogue';

export const stayConfig = { minimumNights: 8 };
export const photos = [hero.url];
export const retrievedAt = '2026-12-04';
export const officialBookingUrl = 'https://cal.com/gharpayy.com/stay';
export const officialContactUrl = 'https://api.whatsapp.com/send?phone=+918307396042';
export const officialContactSource = { url: 'https://gharpayy.com/', retrievedAt };
export const monthlyPgBands = [
 { name: 'BASIC', min: 7000, max: 11000 },
 { name: 'CLASSICS', min: 12000, max: 17000 },
 { name: 'PRIVE', min: 17000, max: 26000 },
 { name: 'LUXE MAX', min: 25000, max: 45000 },
] as const;
export const propertyTypes = ['All stays', 'Private', 'Shared'] as const;
export const amenityOptions = ['WiFi', 'Workspace', 'Kitchen', 'Laundry', 'Housekeeping', 'Food', 'AC', 'Power backup'] as const;
export const localityGuide = [
 { name: 'Koramangala', landmarks: ['Forum Mall', 'Christ University', 'Jyoti Nivas'] },
 { name: 'Bellandur', landmarks: ['RMZ Ecoworld', 'Embassy Tech', 'ORR'] },
 { name: 'Mahadevapura', landmarks: ['RMZ Ecoworld', 'Sarjapur'] },
 { name: 'Manyata', landmarks: ['IBM Manyata', 'Elements Mall', 'Hebbal'] },
 { name: 'Whitefield', landmarks: ['ITPL', 'EPIP Zone', 'Phoenix'] },
 { name: 'Vasanth Nagar', landmarks: ['MG Road', 'Brigade Road', 'UB City'] },
 { name: 'Nagawara', landmarks: ['Manyata Tech Park', 'IBM Manyata'] },
 { name: 'Marathahalli', landmarks: ['RMZ Ecoworld', 'Embassy TechVillage'] },
 { name: 'Brookfield', landmarks: ['ITPL', 'EPIP Zone', 'Hope Farm'] },
 { name: 'YPR', landmarks: ['Yeshwanthpur', 'Peenya', 'Rajajinagar'] },
 { name: 'Electronic City', landmarks: ['Infosys', 'Wipro', 'TCS', 'Biocon'] },
].map(item => ({ ...item, sourceUrl: 'https://gharpayy.com/', retrievedAt }));
export const localities = localityGuide.map(item => item.name);
export const destinations = [
 ...localities.map(name => ({ name, locality: name, kind: 'Locality' })),
 ...localityGuide.flatMap(item => item.landmarks.map(name => ({ name, locality: item.name, kind: name === 'Christ University' || name === 'Jyoti Nivas' ? 'University' : 'Office hub' }))),
 { name: 'Manyata Tech Park', locality: 'Manyata', kind: 'Office hub' },
].filter((item, index, all) => all.findIndex(other => other.name === item.name) === index);
export interface Stay {
 id: string; name: string; locality: string; kind: 'property' | 'locality'; sourceUrl: string; retrievedAt: string;
 publishedStayMonths: readonly [number, number] | null; monthlyBand: readonly [number, number] | null;
 roomOptions: readonly string[];
 images: readonly { url: string; sourceUrl: string; matchedHeading: string; verifiedAt: string }[];
}
export const inventory: Stay[] = [
 ...propertyCatalogue,
 ...localityGuide.filter(item => !propertyCatalogue.some(property => property.locality === item.name)).map(item => ({
  id: `locality-${item.name.toLowerCase().replaceAll(' ', '-')}`, name: `Gharpayy ${item.name}`, locality: item.name,
  kind: 'locality' as const, sourceUrl: item.sourceUrl, retrievedAt, publishedStayMonths: null, monthlyBand: null,
  roomOptions: ['Private', 'Shared'], images: [],
 })),
];
export interface SearchValues { q: string; from: string; to: string; guests: number; type: string; amenities: string; gender: string; max: number; sort: string; collection: string; purpose: string; programme: string; }
export const searchDefaults: SearchValues = { q: '', from: '', to: '', guests: 1, type: 'All stays', amenities: '', gender: 'Any', max: 200000, sort: 'match', collection: '', purpose: '', programme: '' };
export function minimumNightsFor(search: Pick<SearchValues, 'programme'>) { return search.programme === 'first-14-days' ? 14 : stayConfig.minimumNights; }
export function addNights(from: string, count: number) { return iso(addDays(parseISO(from), count)); }
export function validateSearch(raw: Record<string, unknown>): SearchValues {
 const s = (k: string, d = '') => typeof raw[k] === 'string' ? raw[k] as string : d;
 const n = (k: string, d: number) => Number.isFinite(Number(raw[k])) ? Number(raw[k]) : d;
 return { q: s('q'), from: s('from'), to: s('to'), guests: Math.min(6, Math.max(1, Math.floor(n('guests', 1)))), type: s('type', 'All stays'), amenities: s('amenities'), gender: s('gender', 'Any'), max: n('max', 200000), sort: s('sort', 'match'), collection: s('collection'), purpose: s('purpose'), programme: s('programme') };
}
export const money = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const iso = (d: Date) => format(d, 'yyyy-MM-dd');
export function nights(from: string, to: string) { const a = parseISO(from), b = parseISO(to); return isValid(a) && isValid(b) ? differenceInCalendarDays(b, a) : 0; }
export function dateError(from: string, to: string, minimum = stayConfig.minimumNights, today = iso(new Date())) {
 if (!from && !to) return '';
 if (!from || !to) return 'Choose both check-in and check-out dates.';
 const a = parseISO(from), b = parseISO(to);
 if (!isValid(a) || !isValid(b) || iso(a) !== from || iso(b) !== to) return 'Enter valid dates.';
 if (a < startOfDay(parseISO(today))) return 'Check-in cannot be in the past.';
 if (b <= a) return 'Check-out must be after check-in.';
 if (nights(from, to) < minimum) return `Extended stays start at ${minimum} nights. Add ${minimum - nights(from, to)} more nights.`;
 return '';
}
// No public source confirms date-level availability or an exact xplore quote.
export function availabilityFor(_stay: Stay) { return 'on-request' as const; }
export function quoteFor(_stay: Stay, _count: number) { return { total: null, deposit: null, status: 'on-request' as const }; }
export function filterStays(search: SearchValues) {
 if (dateError(search.from, search.to, minimumNightsFor(search))) return [];
 const destination = destinations.find(item => item.name.toLowerCase() === search.q.toLowerCase());
 const query = (destination?.locality ?? search.q).toLowerCase();
 // Guest count, amenities and gender are request preferences, not unverified property facts.
 const result = inventory.filter(stay => (!query || `${stay.locality} ${stay.name}`.toLowerCase().includes(query)) &&
  (search.type === 'All stays' || !propertyTypes.includes(search.type as typeof propertyTypes[number]) || stay.roomOptions.includes(search.type)));
 return search.sort === 'name' ? result.sort((a, b) => a.name.localeCompare(b.name)) : result;
}
export interface DemoTrip { id: string; stayId: string; from: string; to: string; guests: number; mode: 'Stay request' | 'Virtual tour' | 'In-person tour'; status: 'Request not sent'; extensionTo?: string; funding?: string; allowance?: number; }
export function createDraft(stayId: string, search: SearchValues, mode: DemoTrip['mode'] = 'Stay request', funding?: string, allowance?: number): DemoTrip {
 return { id: `PLAN-${Date.now().toString(36).toUpperCase()}`, stayId, from: search.from, to: search.to, guests: search.guests, mode, status: 'Request not sent', ...(funding ? { funding } : {}), ...(allowance !== undefined ? { allowance } : {}) };
}
export function contactLink(stay: Stay | undefined, search?: SearchValues, mode = 'Stay quote', funding = '', allowance?: number) {
 const text = ['Hello Gharpayy, I would like to request a quote.', stay ? `${stay.name} · ${stay.locality}` : 'Bengaluru stay enquiry',
  search ? `Proposed dates: ${search.from || 'to confirm'} to ${search.to || 'to confirm'}; ${search.guests} guest(s).` : '',
  mode, funding ? `Proposed funding: ${funding}${allowance !== undefined ? `; allowance ${money(allowance)}` : ''}. Subject to approval.` : '',
  search?.amenities ? `Requirements to confirm: ${search.amenities}.` : '', search?.type && search.type !== 'All stays' ? `Preferred room: ${search.type}.` : '', search?.gender && search.gender !== 'Any' ? `Guest policy preference: ${search.gender}.` : '',
  'Please confirm availability, room suitability, full stay quote, deposit and written terms.'].filter(Boolean).join('\n');
 return `${officialContactUrl}&text=${encodeURIComponent(text)}`;
}
