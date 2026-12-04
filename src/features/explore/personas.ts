import { addDays, parseISO } from 'date-fns';
import { iso, searchDefaults, type SearchValues } from './inventory';

export interface Persona {
  slug: string;
  name: string;
  shortName: string;
  headline: string;
  intro: string;
  job: string;
  pain: string;
  outcomes: string[];
  duration: string;
  suggestedNights: number;
  q: string;
  type: string;
  amenities: string[];
  collection: string;
  inventoryIds: string[];
  priority?: boolean;
}

export const personas: Persona[] = [
  {
    slug: 'relocating-employee', name: 'Relocating for a new role', shortName: 'New job',
    headline: 'Start the job before you solve the whole city.',
    intro: 'A furnished base near work while you learn the commute, the neighbourhood and where you want to live next.',
    job: 'Arrive with a workable home base, begin work on time and search for a permanent home without a rushed lease.',
    pain: 'A new job already brings enough decisions. A long lease, furniture and an unfamiliar commute should not all land on day one.',
    outcomes: ['A practical first base near an office landmark', 'A clear stay total and separate deposit', 'Time to compare neighbourhoods before a lease'],
    duration: '14 nights to start; extend only if the dates are available', suggestedNights: 14,
    q: 'RMZ Ecoworld', type: 'All stays', amenities: ['WiFi', 'Workspace'], collection: '',
    inventoryIds: ['stay-1', 'stay-5', 'stay-10'], priority: true,
  },
  {
    slug: 'internship', name: 'Starting an internship', shortName: 'Internship',
    headline: 'Your first work chapter needs more than a suitcase.',
    intro: 'A manageable room, everyday essentials and a total you can understand before you move.',
    job: 'Find a furnished, practical base for the internship without buying furniture or committing beyond the placement.',
    pain: 'Short placement dates, setup costs and unfamiliar localities make the usual rental search difficult to plan.',
    outcomes: ['Meals or a kitchen, depending on the stay', 'Workspace and WiFi for workdays', 'A price for the full placement, not only a nightly rate'],
    duration: '8–28 nights, matched to the placement', suggestedNights: 28,
    q: 'HSR Layout', type: 'All stays', amenities: ['WiFi', 'Workspace'], collection: 'Interns',
    inventoryIds: ['stay-2', 'stay-5', 'stay-7'], priority: true,
  },
  {
    slug: 'short-course', name: 'Studying a short course', shortName: 'Short course',
    headline: 'Make room for the course, not the move.',
    intro: 'A study-ready base close to your campus for the weeks that matter.',
    job: 'Stay near campus with a workable study routine and no long rental setup.', pain: 'Course dates rarely fit standard leases, and daily logistics can eat into study time.',
    outcomes: ['A campus-area search', 'Workspace and WiFi', 'An all-in duration-based quote'], duration: '8–28 nights', suggestedNights: 21,
    q: 'Christ University', type: 'All stays', amenities: ['WiFi', 'Workspace'], collection: '',
    inventoryIds: ['stay-1', 'stay-9', 'stay-12'],
  },
  {
    slug: 'project-assignment', name: 'Consulting on a project', shortName: 'Project',
    headline: 'A working base for the assignment ahead.',
    intro: 'Space to work, cook and reset between project days, with room for colleagues when needed.',
    job: 'Set up a dependable temporary base for an assignment, alone or with a project team.', pain: 'Hotel rooms can separate work from everyday routines during a long assignment.',
    outcomes: ['Workspace and kitchen options', 'Team-capacity filters', 'Clear extension rules'], duration: '14 nights to several months', suggestedNights: 28,
    q: 'ITPL', type: 'Serviced apartment', amenities: ['WiFi', 'Workspace', 'Kitchen'], collection: 'Project teams',
    inventoryIds: ['stay-3', 'stay-8', 'stay-11'],
  },
  {
    slug: 'remote-worker', name: 'Working remotely', shortName: 'Remote work',
    headline: 'Change the view. Keep your rhythm.',
    intro: 'A neighbourhood base with a real work spot and the essentials for ordinary days.',
    job: 'Live in a different neighbourhood without giving up a dependable work routine.', pain: 'A beautiful room is not enough when calls, meals and laundry still need to work.',
    outcomes: ['A dedicated workspace', 'Kitchen and laundry options', 'Longer-stay sample savings'], duration: '14–28 nights or longer', suggestedNights: 28,
    q: 'Indiranagar', type: 'All stays', amenities: ['WiFi', 'Workspace', 'Laundry'], collection: '',
    inventoryIds: ['stay-10', 'stay-1', 'stay-4'],
  },
  {
    slug: 'business-visitor', name: 'Building a business', shortName: 'Founder',
    headline: 'Stay close to the next conversation.',
    intro: 'A flexible Bengaluru base for meetings, prototypes and the work between them.',
    job: 'Base yourself near an office hub for a business visit without locking into a lease.', pain: 'Meeting locations shift, and a visit can become longer than planned.',
    outcomes: ['Office-landmark search', 'Move-in-ready furnishings', 'Availability-dependent extensions'], duration: '8–21 nights', suggestedNights: 14,
    q: 'Manyata Tech Park', type: 'All stays', amenities: ['WiFi', 'Workspace'], collection: '',
    inventoryIds: ['stay-7', 'stay-3', 'stay-10'],
  },
  {
    slug: 'house-hunting', name: 'Looking for a permanent home', shortName: 'House hunting',
    headline: 'Visit the neighbourhood before you sign the lease.',
    intro: 'Live locally while you compare homes, routes and daily routines.',
    job: 'Create breathing room to choose a permanent home with firsthand local knowledge.', pain: 'Remote viewings and rushed decisions hide the everyday reality of a locality.',
    outcomes: ['A base in the target locality', 'Kitchen and laundry for normal routines', 'Flexible next steps without pressure'], duration: '14–28 nights', suggestedNights: 21,
    q: 'Koramangala', type: 'All stays', amenities: ['Kitchen', 'Laundry'], collection: 'Relocation',
    inventoryIds: ['stay-1', 'stay-10', 'stay-4'],
  },
  {
    slug: 'between-homes', name: 'Between homes or renovating', shortName: 'Between homes',
    headline: 'Life can stay upright while home is in progress.',
    intro: 'A furnished pause between addresses, with room for everyday essentials.',
    job: 'Keep a stable routine while a move, handover or renovation is completed.', pain: 'Dates can move, and living out of boxes makes delays harder.',
    outcomes: ['Furnished move-in-ready spaces', 'Family-capacity options', 'Extensions subject to a new quote'], duration: '14 nights to several months', suggestedNights: 28,
    q: 'Brookfield', type: 'All stays', amenities: ['Kitchen', 'Laundry'], collection: 'Monthly living',
    inventoryIds: ['stay-4', 'stay-10', 'stay-8'],
  },
  {
    slug: 'family-visit', name: 'Visiting with family', shortName: 'Family visit',
    headline: 'More togetherness. Less checking out.',
    intro: 'A shared home base with the space and kitchen routine a longer family visit needs.',
    job: 'Stay together comfortably for a family visit without living out of separate hotel rooms.', pain: 'Hotel layouts and meal schedules can make a longer visit feel fragmented.',
    outcomes: ['Multi-guest homes', 'Kitchen and laundry', 'One full-stay quote'], duration: '8–28 nights', suggestedNights: 14,
    q: 'Yeshwanthpur', type: 'Entire home', amenities: ['Kitchen', 'Laundry'], collection: '',
    inventoryIds: ['stay-8', 'stay-10', 'stay-11'],
  },
  {
    slug: 'caregiver-visitor', name: 'Supporting someone you care for', shortName: 'Caregiver',
    headline: 'A calmer base while you show up for someone.',
    intro: 'A practical furnished stay for family caregivers and visitors. xplore provides accommodation discovery only, not medical advice or services.',
    job: 'Find a practical temporary home base while supporting a family member or visiting someone in Bengaluru.', pain: 'Unfamiliar dates and daily responsibilities leave little energy for complex accommodation arrangements.',
    outcomes: ['Clear house policies', 'Kitchen and laundry options', 'A transparent stay duration and total'], duration: '8–28 nights; choose dates around your own plans', suggestedNights: 14,
    q: 'Yeshwanthpur', type: 'All stays', amenities: ['Kitchen', 'Laundry'], collection: '',
    inventoryIds: ['stay-8', 'stay-9', 'stay-4'],
  },
  {
    slug: 'returning-expat', name: 'Returning from abroad', shortName: 'Returning home',
    headline: 'Land softly. Rebuild your everyday.',
    intro: 'A local base while you reconnect with the city and organise your next permanent address.',
    job: 'Re-establish everyday routines after an international move before choosing a long-term home.', pain: 'A return brings admin, neighbourhood choices and household setup all at once.',
    outcomes: ['A furnished first address', 'Time to revisit neighbourhoods', 'A clear transition checklist'], duration: '14–28 nights', suggestedNights: 21,
    q: 'Indiranagar', type: 'All stays', amenities: ['WiFi', 'Kitchen', 'Laundry'], collection: 'Relocation',
    inventoryIds: ['stay-10', 'stay-1', 'stay-4'],
  },
  {
    slug: 'extended-leisure', name: 'Taking an extended break', shortName: 'Long break',
    headline: 'Stay long enough to find your favourite corner.',
    intro: 'A home base for slower mornings, neighbourhood routines and unhurried exploring.',
    job: 'Experience Bengaluru at a slower pace with a practical home base rather than a short holiday room.', pain: 'Short-stay pricing and hotel routines can work against a longer, quieter break.',
    outcomes: ['Neighbourhood-led discovery', 'Kitchen and laundry options', 'Full-stay pricing and written rules'], duration: '14–28 nights or longer', suggestedNights: 28,
    q: 'Indiranagar', type: 'All stays', amenities: ['Kitchen', 'Laundry'], collection: '',
    inventoryIds: ['stay-10', 'stay-4', 'stay-1'],
  },
];

export function getPersona(slug: string) {
  return personas.find((persona) => persona.slug === slug);
}

export function personaSearch(persona: Persona, from = ''): SearchValues {
  const checkIn = from || iso(addDays(new Date(), 7));
  return {
    ...searchDefaults,
    purpose: persona.slug,
    q: persona.q,
    from: checkIn,
    to: iso(addDays(parseISO(checkIn), persona.suggestedNights)),
    type: persona.type,
    amenities: persona.amenities.join(','),
    collection: persona.collection,
    programme: persona.slug === 'relocating-employee' ? 'first-14-days' : '',
  };
}

export const commonFaqs = [
  {
    question: 'What does the displayed price include?',
    answer: 'The sample all-in stay total includes accommodation for the selected nights, the extended-stay discount where applicable, one-time cleaning and the 4% service fee after savings. The refundable deposit is shown separately. Each fictional listing shows its exact calculation; no universal real-world inclusion is implied.',
  },
  {
    question: 'Why not a hotel or a standard rental?',
    answer: 'Hotels can suit short visits and services, while rentals can suit a settled long-term address and may cost less once established. xplore is designed for the in-between: furnished stays with a full-duration quote. Compare location, services, lease commitments, deposits and house rules for your own situation rather than assuming one option always wins.',
  },
  {
    question: 'Can I extend the stay?',
    answer: 'You can preview an extension request. Extra nights depend on the sample availability calendar and require a new written quote; savings and availability are never guaranteed. Nothing is sent to a host in this demo.',
  },
  {
    question: 'Are these real homes, photos or reviews?',
    answer: 'No. Every listing is fictional demo inventory, rates and availability are samples, and all room photos are illustrative rather than matched to a listing. The experience includes no reviews, ratings or verification claims.',
  },
];
