import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BriefcaseBusiness, CalendarDays, Check, CheckCircle2, ClipboardCheck, Home, MapPin, ShieldCheck } from 'lucide-react';
import { addDays, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateRangePicker } from './search-controls';
import { EmptyState, PriceBreakdown, StayCard } from './shared';
import { destinations, filterStays, inventory, iso, minimumNightsFor, nights, price, type SearchValues, type Stay } from './inventory';
import { personaSearch, personas } from './personas';

type Funding = 'employer' | 'allowance' | 'employee';
export type ReviewStatus = 'Awaiting demo review' | 'Approved in demo' | 'Ready for employee review' | 'Extension requested in demo';

export function initialReviewStatus(funding: Funding): ReviewStatus {
  return funding === 'employee' ? 'Ready for employee review' : 'Awaiting demo review';
}

export function allowanceBreakdown(stay: Stay, count: number, allowance: number) {
  const total = price(stay, count).total;
  return { total, employeeContribution: Math.max(0, total - allowance), unusedAllowance: Math.max(0, allowance - total) };
}

const checklist = [
  { group: 'Before arrival', items: ['Save check-in window and host instructions', 'Plan the route from arrival point to the stay', 'Keep government ID and joining documents with you'] },
  { group: 'First workday', items: ['Test the commute at the actual workday time', 'Check WiFi and workspace for your first calls', 'Locate breakfast, water and everyday essentials'] },
  { group: 'Settle in', items: ['Confirm house rules and deposit terms in writing', 'Find laundry, groceries and a nearby pharmacy', 'Give yourself a weekend to learn the neighbourhood'] },
  { group: 'Search for a permanent home', items: ['Compare morning and evening commute routes', 'Visit homes at different times of day', 'Read lease, notice and deposit terms before signing'] },
];

const officeLandmarks = destinations.filter((destination) => destination.kind === 'Office hub');

export function defaultRelocationSearch(): SearchValues {
  return { ...personaSearch(personas[0]!), collection: '', q: 'RMZ Ecoworld' };
}

export function RelocatePage() {
  const [search, setSearch] = useState<SearchValues>(defaultRelocationSearch);
  const [funding, setFunding] = useState<Funding>('employer');
  const [allowance, setAllowance] = useState(45000);
  const [stayId, setStayId] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [requestId, setRequestId] = useState('');
  const [status, setStatus] = useState<ReviewStatus>('Awaiting demo review');
  const [extension, setExtension] = useState(false);
  const [extensionTo, setExtensionTo] = useState('');
  const [concierge, setConcierge] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [nextStep, setNextStep] = useState('');
  const minimum = minimumNightsFor(search);
  const results = useMemo(() => filterStays({ ...search, collection: '' }), [search]);
  const stay = inventory.find((item) => item.id === stayId);
  const count = nights(search.from, search.to);
  const error = search.from && search.to && count < minimum ? `This programme starts at 14 nights. Add ${minimum - count} more nights.` : '';

  const selectDates = (from: string, to: string) => {
    setSearch({ ...search, from, to });
    setStayId(''); setReviewing(false); setRequestId('');
  };
  const chooseDuration = (duration: number) => {
    const from = search.from || iso(addDays(new Date(), 7));
    selectDates(from, iso(addDays(parseISO(from), duration)));
  };
  const submitReview = () => {
    if (!stay || error) return;
    setRequestId(`RELO-DEMO-${Date.now().toString(36).toUpperCase()}`);
    setStatus(initialReviewStatus(funding));
  };

  return (
    <>
      <section className="relocation-hero page-width">
        <div><span className="eyebrow"><BriefcaseBusiness /> YOUR FIRST 14 DAYS</span><h1>A soft landing for your first workday.</h1><p>Choose a furnished base near work, understand the full stay cost, and leave room to find a permanent home at your own pace.</p></div>
        <div className="programme-facts"><span><strong>14</strong> nights by default</span><span><strong>3</strong> funding pathways</span><span><strong>0</strong> payments collected</span></div>
      </section>
      <section className="relocation-planner page-width">
        <div className="planner-controls">
          <span className="eyebrow">1 · CHOOSE YOUR BASE</span><h2>Near work, on your dates.</h2>
          <label className="field-label">Office or commute landmark<select value={search.q} onChange={(event) => { setSearch({ ...search, q: event.target.value }); setStayId(''); setReviewing(false); }}>{officeLandmarks.map((landmark) => <option value={landmark.name} key={landmark.name}>{landmark.name} · {landmark.locality}</option>)}</select></label>
          <div className="planner-duration"><span>Programme length</span>{[14, 21, 28].map((duration) => <Button key={duration} size="sm" variant={count === duration ? 'default' : 'outline'} onClick={() => chooseDuration(duration)}>{duration} nights</Button>)}</div>
          <DateRangePicker from={search.from} to={search.to} minimum={minimum} onChange={selectDates} />
          <p className="fine-print">The 14-day programme requires at least 14 nights. Regular xplore searches still start at 8 nights. Extensions always depend on availability and a new quote.</p>
          {error && <p className="validation-error" role="alert">{error}</p>}
        </div>
        <aside className="framed-tool"><span className="eyebrow">2 · HOW THE STAY IS FUNDED</span><h2>Choose a demo pathway.</h2><div className="funding-options">{([
          ['employer', 'Employer sponsored', 'Employer reviews the full stay total in this demo.'],
          ['allowance', 'Relocation allowance', 'Compare the stay total with a sample allowance.'],
          ['employee', 'Employee pays', 'Review the stay yourself; no payment is collected.'],
        ] as const).map(([value, label, description]) => <label className={funding === value ? 'funding-option selected' : 'funding-option'} key={value}><input type="radio" name="funding" value={value} checked={funding === value} onChange={() => { setFunding(value); setRequestId(''); }} /><span><strong>{label}</strong><small>{description}</small></span></label>)}</div>
          {funding === 'allowance' && <label className="field-label">Sample allowance (₹)<Input type="number" min="0" value={allowance} onChange={(event) => setAllowance(Number(event.target.value))} /></label>}
          <p className="notice">No employer partnership is implied. This interactive status is a local product demo, not an approval system or a submitted request.</p>
        </aside>
      </section>
      <section className="page-width inventory-section">
        <div className="section-heading"><div><span className="eyebrow">3 · REVIEW SAMPLE STAYS</span><h2>Choose where your chapter begins.</h2><p>{search.q} · {search.from} to {search.to} · {count} nights</p></div><span className="fine-print">Fictional inventory · illustrative photos</span></div>
        {results.length ? <div className="relocation-results">{results.map((item) => <article className={stayId === item.id ? 'relocation-choice selected' : 'relocation-choice'} key={item.id}><StayCard stay={item} search={search} /><Button variant={stayId === item.id ? 'default' : 'outline'} className="choice-label" onClick={() => { setStayId(item.id); setReviewing(false); setRequestId(''); }}>{stayId === item.id ? <><CheckCircle2 /> Selected for review</> : 'Choose this stay'}</Button></article>)}</div> : <EmptyState title="No sample stays fit this office and date range" text="Try another landmark or shift your dates. You can also use the full search to adjust price and stay type."><Button asChild><Link to="/explore/search" search={{ ...search, collection: '' }}>Open full search</Link></Button></EmptyState>}
      </section>
      {stay && <RelocationReview stay={stay} search={search} funding={funding} allowance={allowance} reviewing={reviewing} requestId={requestId} status={status} onReview={() => setReviewing(true)} onSubmit={submitReview} onStatus={setStatus} extension={extension} extensionTo={extensionTo} onExtension={(open) => { setExtension(open); setExtensionTo(iso(addDays(parseISO(search.to), 7))); }} onExtensionTo={setExtensionTo} />}
      <section className="concierge-section page-width">
        <div><span className="eyebrow"><ClipboardCheck /> OPTIONAL RELOCATION CONCIERGE</span><h2>A checklist for the life around the stay.</h2><p>Nothing is booked, sent or activated. Tick only what helps; there is no pressure to take another Gharpayy product.</p><label className="checkbox-label terms-checkbox"><input type="checkbox" checked={concierge} onChange={(event) => setConcierge(event.target.checked)} />Include the optional arrival and settling-in checklist in this demo.</label></div>
        {concierge && <div className="checklist-grid">{checklist.map((group) => <article key={group.group}><h3>{group.group}</h3>{group.items.map((item) => <label className="checkbox-label" key={item}><input type="checkbox" checked={checked.includes(item)} onChange={() => setChecked((current) => current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item])} />{item}</label>)}</article>)}<article className="next-stay-options"><h3>Only if you want a next step</h3><p className="fine-print">These are optional product directions, not recommendations based on your circumstances.</p>{['Gharpayy Super Stays', 'Gharpayy Homes', 'No next step for now'].map((option) => <label className="checkbox-label" key={option}><input type="radio" name="next-step" checked={nextStep === option} onChange={() => setNextStep(option)} />{option}</label>)}</article></div>}
      </section>
    </>
  );
}

function RelocationReview({ stay, search, funding, allowance, reviewing, requestId, status, onReview, onSubmit, onStatus, extension, extensionTo, onExtension, onExtensionTo }: {
  stay: Stay; search: SearchValues; funding: Funding; allowance: number; reviewing: boolean; requestId: string; status: ReviewStatus;
  onReview: () => void; onSubmit: () => void; onStatus: (status: ReviewStatus) => void; extension: boolean; extensionTo: string; onExtension: (open: boolean) => void; onExtensionTo: (date: string) => void;
}) {
  const count = nights(search.from, search.to);
  return <section className="relocation-review page-width"><div><span className="eyebrow">4 · ITEMIZED REVIEW</span><h2>{stay.name}</h2><p><MapPin />{stay.locality} · {count} nights · employee-selected dates and location</p><PriceBreakdown stay={stay} count={count} />{funding === 'allowance' && <div className="allowance-math"><span>Sample allowance</span><strong>₹{allowance.toLocaleString('en-IN')}</strong><span>Employee contribution after allowance</span><strong>₹{allowanceBreakdown(stay, count, allowance).employeeContribution.toLocaleString('en-IN')}</strong><span>Unused allowance, if any</span><strong>₹{allowanceBreakdown(stay, count, allowance).unusedAllowance.toLocaleString('en-IN')}</strong><small>Stay total only; the refundable deposit remains separate.</small></div>}<p className="notice">No payment before review—and no payment at all in this demo. The refundable deposit remains separate from the stay total.</p></div><aside className="framed-tool"><span className="eyebrow">DEMO APPROVAL STATUS</span>{!reviewing ? <><h2>Ready for your review.</h2><p className="muted-copy">Check the stay, dates, funding pathway and exact itemized quote.</p><Button className="w-full" onClick={onReview}>Review demo request <ArrowRight /></Button></> : !requestId ? <><h2>Nothing has been sent.</h2><p className="muted-copy">Create a local demo status to preview the {funding === 'employee' ? 'employee review' : 'employer review'} pathway.</p><Button className="w-full" onClick={onSubmit}>Create demo review status <ArrowRight /></Button></> : <><span className="status-pill" role="status">{status}</span><h2>{requestId}</h2><p className="fine-print">Stored only in this page’s temporary state. Refreshing clears it. No host, employer or employee is contacted.</p>{status === 'Awaiting demo review' && <Button className="w-full" onClick={() => onStatus('Approved in demo')}>Simulate demo approval <Check /></Button>}{status === 'Approved in demo' && <><p className="notice"><ShieldCheck /> Demo approved. No booking exists and no money is due.</p><Button variant="outline" className="w-full" onClick={() => onExtension(true)}>Preview a flexible extension</Button></>}{status === 'Ready for employee review' && <p className="notice">The employee-pays pathway is ready for review. There is deliberately no checkout.</p>}</>}</aside>{extension && <div className="extension-preview"><h3>Optional extension preview</h3><label className="field-label">New check-out<Input type="date" min={search.to} value={extensionTo} onChange={(event) => onExtensionTo(event.target.value)} /></label><p className="fine-print">Extra nights need sample availability and a new quote. Creating this preview does not alter the stay.</p><Button variant="outline" disabled={!extensionTo || nights(search.to, extensionTo) <= 0} onClick={() => onStatus('Extension requested in demo')}>Create extension demo status <CalendarDays /></Button></div>}</section>;
}
