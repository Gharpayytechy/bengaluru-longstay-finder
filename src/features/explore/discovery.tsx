import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, Building2, Check, Home, MapPin, ShieldCheck, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchBar, FilterDrawer } from './search-controls';
import { StayCard, EmptyState } from './shared';
import { inventory, searchDefaults, filterStays, dateError, nights, minimumNightsFor, photos, type SearchValues } from './inventory';
import { PersonaStrip, WhyXplore } from './journeys';
import { personaSearch, personas } from './personas';

export function DiscoveryPage() {
  const navigate = useNavigate();
  const relocationSearch = personaSearch(personas[0]!);
  return (
    <>
      <section className="home-hero page-width">
        <img src={photos[0]} alt="Illustrative warm furnished room interior" />
        <span className="photo-label">ILLUSTRATIVE PHOTO · NOT A LISTING</span>
        <div className="home-hero-copy">
          <span className="hero-kicker">A HOME FOR EVERYTHING LIFE BRINGS NEXT.</span>
          <h1>New city. New chapter.<br /><em>Somewhere to call home.</em></h1>
          <p>Furnished longer stays for the moves, beginnings and in-between moments that bring you to Bengaluru.</p>
        </div>
      </section>
      <div className="home-search page-width"><SearchBar /></div>
      <section className="persona-section page-width" aria-labelledby="persona-heading">
        <div className="section-heading"><div><span className="eyebrow">START WITH YOUR SITUATION</span><h2 id="persona-heading">What brings you here?</h2><p>Choose a chapter. We’ll suggest a useful duration, locality and everyday essentials.</p></div></div>
        <PersonaStrip />
      </section>
      <section className="page-width inventory-section">
        <div className="section-heading"><div><span className="eyebrow">A FEW GOOD PLACES TO START</span><h2>Stay a while. Feel at home.</h2><p>Sample stays for 28 nights · the full-stay total, with the refundable deposit separate.</p></div><Button variant="link" asChild><Link to="/explore/search" search={searchDefaults}>Explore all 12 stays <ArrowRight /></Link></Button></div>
        <div className="stay-grid">{inventory.slice(0, 4).map((stay) => <StayCard stay={stay} key={stay.id} />)}</div>
        <p className="demo-inline">DEMO INVENTORY · Illustrative photos and sample rates. Not actual bookable properties.</p>
      </section>
      <section className="first-fourteen page-width">
        <div className="fourteen-number">14<span>nights to<br />find your feet</span></div>
        <div><span className="eyebrow">YOUR FIRST 14 DAYS</span><h2>Start work with a home base.<br />Find your forever place later.</h2><p>A configurable 14-night relocation programme near an office landmark. Review the complete stay total and refundable deposit, then choose how the stay is funded.</p><ul className="check-list"><li><Check />Furnished and move-in-ready sample stays</li><li><Check />Employee chooses location and dates</li><li><Check />Employer-sponsored, allowance or employee-pays demo pathways</li></ul><div className="hero-actions"><Button size="lg" asChild><Link to="/relocate">Plan your first 14 days <ArrowRight /></Link></Button><Button size="lg" variant="outline" asChild><Link to="/companies">For HR & People Ops</Link></Button></div></div>
        <aside><span className="eyebrow">A GENTLER LANDING</span><p>Arrival essentials. First-workday planning. A permanent-home checklist. Optional next steps, only if you ask.</p><Link to="/relocate">See the relocation checklist <ArrowRight /></Link></aside>
      </section>
      <WhyXplore />
      <section className="handoff-section page-width">
        <div><Building2 /><span className="eyebrow">FOR HR & PEOPLE OPS</span><h2>Give every new joiner a softer landing.</h2><p>Configure a synthetic cohort and allowance, review demo requests and preview an invite link. No emails or personal data.</p><Button variant="outline" asChild><Link to="/companies">Open the company demo <ArrowRight /></Link></Button></div>
        <div><Home /><span className="eyebrow">FOR OWNERS</span><h2>Make room for someone’s next chapter.</h2><p>Draft a sample Stay Passport with your own rate floor, availability and written terms. Nothing is submitted.</p><Button variant="outline" asChild><Link to="/explore/for-owners">Preview an owner draft <ArrowRight /></Link></Button></div>
      </section>
      <section className="page-width final-search"><ShieldCheck /><div><h2>Clarity before commitment.</h2><p>Explore by locality, trip purpose, exact stay total and written sample terms.</p></div><Button asChild><Link to="/explore/search" search={relocationSearch}>Start with 14 nights <ArrowRight /></Link></Button></section>
    </>
  );
}

export function SearchPage({ search }: { search: SearchValues }) {
  const navigate = useNavigate();
  const stays = filterStays(search);
  const error = dateError(search.from, search.to, minimumNightsFor(search));
  const apply = (value: SearchValues) => void navigate({ to: '/explore/search', search: value });
  const activePurpose = personas.find((persona) => persona.slug === search.purpose)?.shortName;
  return (
    <>
      <div className="sticky-search search-page-bar"><div className="page-width"><SearchBar key={JSON.stringify(search)} initial={search} /></div></div>
      <section className="page-width search-results">
        <div className="section-heading"><div><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h1>{search.q || search.collection || activePurpose || 'Stays in Bengaluru'}</h1><p>{stays.length} sample stays · {nights(search.from, search.to) || 28}-night all-in prices · deposit separate{search.programme === 'first-14-days' ? ' · First 14 Days programme' : ''}</p></div><div className="flex gap-2 items-center"><label className="sr-only" htmlFor="sort">Sort stays</label><select id="sort" value={search.sort} onChange={(event) => apply({ ...search, sort: event.target.value })}><option value="match">Best match</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><FilterDrawer value={search} onApply={apply} /></div></div>
        <div className="active-filters">{[search.type !== 'All stays' ? search.type : '', search.amenities, search.gender !== 'Any' ? search.gender : '', search.collection, activePurpose ?? ''].filter(Boolean).map((filter) => <span key={filter}>{filter}</span>)}<Button variant="link" size="sm" onClick={() => apply({ ...searchDefaults, from: search.from, to: search.to })}>Clear filters</Button><Button variant="link" size="sm" onClick={async (event) => { try { await navigator.clipboard.writeText(window.location.href); event.currentTarget.textContent = 'Link copied'; } catch { event.currentTarget.textContent = 'Use your address bar to share'; } }}>Share search</Button></div>
        {error && <p className="validation-error" role="alert">{error}</p>}
        {stays.length ? <div className="stay-grid">{stays.map((stay) => <StayCard key={stay.id} stay={stay} search={search} />)}</div> : <EmptyState title={error ? 'Let’s fix those dates' : 'No stays fit just yet'} text={error || 'Try another locality, a higher total, fewer filters or a different date range.'}><Button onClick={() => apply(searchDefaults)}>Reset search</Button></EmptyState>}
        <p className="demo-inline">Sample availability runs through December 2028. Demo photos are illustrative; no reviews or verification claims.</p>
      </section>
    </>
  );
}
