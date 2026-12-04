import photo0 from '@/assets/room-0.asset.json';
import photo1 from '@/assets/room-1.asset.json';
import photo2 from '@/assets/room-2.asset.json';
import photo3 from '@/assets/room-3.asset.json';
import photo4 from '@/assets/room-4.asset.json';
import photo5 from '@/assets/room-5.asset.json';
import photo6 from '@/assets/room-6.asset.json';
import { addDays, differenceInCalendarDays, format, isValid, parseISO, startOfDay } from 'date-fns';

export const stayConfig = { minimumNights: 8 };
export const photos = [photo5.url, photo0.url, photo1.url, photo3.url, photo2.url, photo4.url, photo6.url];
export const propertyTypes = ['All stays', 'Studio', 'Private room', 'Serviced apartment', 'Entire home'] as const;
export type PropertyType = Exclude<(typeof propertyTypes)[number], 'All stays'>;
export const amenityOptions = ['WiFi', 'Workspace', 'Kitchen', 'Laundry', 'Housekeeping', 'Food', 'AC', 'Power backup'] as const;
export type Amenity = (typeof amenityOptions)[number];
export const localities = ['Koramangala', 'HSR Layout', 'Whitefield', 'Brookfield', 'Bellandur', 'Mahadevapura', 'Manyata', 'Yeshwanthpur', 'BTM Layout', 'Indiranagar'];
export const destinations = [...localities.map(name => ({name, locality:name, kind:'Locality'})),
  {name:'Christ University',locality:'Koramangala',kind:'University'}, {name:'ITPL',locality:'Whitefield',kind:'Office hub'},
  {name:'RMZ Ecoworld',locality:'Bellandur',kind:'Office hub'}, {name:'Manyata Tech Park',locality:'Manyata',kind:'Office hub'},
  {name:'Bagmane Tech Park',locality:'Mahadevapura',kind:'Office hub'}, {name:'PES University',locality:'BTM Layout',kind:'University'}];
export interface Stay {id:string; name:string; locality:string; type:PropertyType; capacity:number; beds:number; nightly:number; deposit:number; amenities:Amenity[]; gender:'All guests'|'Women only'|'Men only'; collection:string; photo:string; description:string; blocked:{from:string;to:string}[]; availableFrom:string; availableTo:string;}
const seeds: [string,string,PropertyType,number,number,number,string,number][] = [
 ['The Courtyard Studio','Koramangala','Studio',2,1450,6000,'Relocation',0],
 ['A little room of your own','HSR Layout','Private room',1,790,3000,'Interns',1],
 ['The workday retreat','Whitefield','Serviced apartment',3,2100,8000,'Project teams',3],
 ['Brookfield light-filled suite','Brookfield','Serviced apartment',2,1650,6000,'Monthly living',0],
 ['The quiet corner','Bellandur','Private room',1,920,4000,'Interns',2],
 ['Mahadevapura city studio','Mahadevapura','Studio',2,1250,5000,'Relocation',4],
 ['Manyata garden room','Manyata','Private room',1,850,3500,'Interns',1],
 ['Yeshwanthpur shared home','Yeshwanthpur','Entire home',4,2400,10000,'Project teams',6],
 ['BTM everyday studio','BTM Layout','Studio',2,1100,4500,'Monthly living',3],
 ['Indiranagar neighbourhood home','Indiranagar','Entire home',4,3100,12000,'Relocation',0],
 ['HSR team apartment','HSR Layout','Entire home',6,3800,15000,'Project teams',6],
 ['Koramangala calm residence','Koramangala','Private room',1,980,4000,'Monthly living',4],
];
export const inventory:Stay[] = seeds.map(([name,locality,type,capacity,nightly,deposit,collection,index],i) => ({
 id:`stay-${i+1}`,name,locality,type,capacity,beds:Math.ceil(capacity/2),nightly,deposit,collection,
 photo:photos[index] ?? photo0.url, gender:i===5?'Women only':i===11?'Men only':'All guests',
 amenities: ['WiFi','Workspace','Housekeeping','Power backup', ...(type==='Private room'?['Food','Laundry'] as Amenity[]:['Kitchen','Laundry','AC'] as Amenity[])],
 description:`A furnished ${type.toLowerCase()} in ${locality}, designed for the everyday rhythm of a longer Bengaluru stay. A dedicated work spot, practical storage and room to settle in.`,
 availableFrom:'2026-12-04',availableTo:'2028-12-31',blocked:[{from:i%2===0?'2026-12-24':'2027-01-12',to:i%2===0?'2026-12-28':'2027-01-18'}],
}));
export interface SearchValues {q:string;from:string;to:string;guests:number;type:string;amenities:string;gender:string;max:number;sort:string;collection:string;purpose:string;programme:string;}
export const searchDefaults:SearchValues = {q:'',from:'',to:'',guests:1,type:'All stays',amenities:'',gender:'Any',max:200000,sort:'match',collection:'',purpose:'',programme:''};
export function minimumNightsFor(search:Pick<SearchValues,'programme'>) {return search.programme==='first-14-days'?14:stayConfig.minimumNights;}
export function addNights(from:string,count:number) {return iso(addDays(parseISO(from),count));}
export function validateSearch(raw:Record<string,unknown>):SearchValues {
 const s=(k:string,d='')=>typeof raw[k]==='string'?raw[k] as string:d;
 const n=(k:string,d:number)=>Number.isFinite(Number(raw[k]))?Number(raw[k]):d;
 return {q:s('q'),from:s('from'),to:s('to'),guests:n('guests',1),type:s('type','All stays'),amenities:s('amenities'),gender:s('gender','Any'),max:n('max',200000),sort:s('sort','match'),collection:s('collection'),purpose:s('purpose'),programme:s('programme')};
}
export const money=(n:number)=>`₹${Math.round(n).toLocaleString('en-IN')}`;
export const iso=(d:Date)=>format(d,'yyyy-MM-dd');
export function nights(from:string,to:string) {const a=parseISO(from),b=parseISO(to); return isValid(a)&&isValid(b)?differenceInCalendarDays(b,a):0;}
export function dateError(from:string,to:string,minimum=stayConfig.minimumNights,today=iso(new Date())) {
 if(!from&&!to)return '';
 if(!from||!to)return 'Choose both check-in and check-out dates.';
 const a=parseISO(from),b=parseISO(to);
 if(!isValid(a)||!isValid(b)||iso(a)!==from||iso(b)!==to)return 'Enter valid dates.';
 if(a<startOfDay(parseISO(today)))return 'Check-in cannot be in the past.';
 if(b<=a)return 'Check-out must be after check-in.';
 if(nights(from,to)<minimum)return `Extended stays start at ${minimum} nights. Add ${minimum-nights(from,to)} more nights.`;
 return '';
}
export function isAvailable(stay:Stay,from:string,to:string,minimum=stayConfig.minimumNights) {
 if(!from||!to)return true;
 if(dateError(from,to,minimum))return false;
 return from>=stay.availableFrom && to<=stay.availableTo && !stay.blocked.some(b=>from<b.to&&to>b.from);
}
export function price(stay:Stay,count:number) {
 const discount=count>=28?0.2:count>=8?0.1:0;
 const base=stay.nightly*count, savings=Math.round(base*discount), cleaning=650, service=Math.round((base-savings)*0.04);
 return {base,savings,cleaning,service,total:base-savings+cleaning+service,discount,deposit:stay.deposit};
}
export function filterStays(search:SearchValues) {
 const d=destinations.find(d=>d.name.toLowerCase()===search.q.toLowerCase());const query=(d?.locality??search.q).toLowerCase();
 if(dateError(search.from,search.to,minimumNightsFor(search)))return [];
 const amenities=search.amenities.split(',').filter(Boolean);
 const count=nights(search.from,search.to)||28;
 const result=inventory.filter(p=>(!query||`${p.locality} ${p.name}`.toLowerCase().includes(query)) && (search.type==='All stays'||p.type===search.type) && p.capacity>=Math.max(1,search.guests) && (search.gender==='Any'||p.gender===search.gender) && (!search.collection||p.collection===search.collection) && amenities.every(a=>p.amenities.includes(a as Amenity)) && price(p,count).total<=search.max && isAvailable(p,search.from,search.to));
 return search.sort==='price-low'?result.sort((a,b)=>a.nightly-b.nightly):search.sort==='price-high'?result.sort((a,b)=>b.nightly-a.nightly):result;
}
export interface DemoTrip {id:string;stayId:string;from:string;to:string;guests:number;mode:'Stay request'|'Virtual tour'|'In-person tour';status:string;extensionTo?:string;}
