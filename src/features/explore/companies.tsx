import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BarChart3, Building2, CalendarDays, Check, Copy, Link2, Users } from 'lucide-react';
import { addDays, isValid, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { inventory, iso, money, price } from './inventory';

interface CohortRequest {
  id: string;
  stayId: string;
  from: string;
  to: string;
  funding: 'Employer sponsored' | 'Allowance' | 'Employee pays';
  status: 'Pending review' | 'Approved (demo)' | 'Extension requested' | 'Extension approved (demo)';
  allowance: number;
}

const initialRequests: CohortRequest[] = [
  { id: 'EMP-DEMO-001', stayId: 'stay-1', from: '2027-02-01', to: '2027-02-15', funding: 'Employer sponsored', status: 'Pending review', allowance: 0 },
  { id: 'EMP-DEMO-002', stayId: 'stay-5', from: '2027-02-08', to: '2027-02-22', funding: 'Allowance', status: 'Approved (demo)', allowance: 25000 },
  { id: 'EMP-DEMO-003', stayId: 'stay-10', from: '2027-02-15', to: '2027-03-01', funding: 'Employee pays', status: 'Pending review', allowance: 0 },
];

export function CompaniesPage() {
  const [cohort, setCohort] = useState('February 2027 new joiners');
  const [from, setFrom] = useState('2027-02-01');
  const [nights, setNights] = useState(14);
  const [allowance, setAllowance] = useState(45000);
  const [requests, setRequests] = useState(initialRequests);
  const [copied, setCopied] = useState(false);
  const to = from && isValid(parseISO(from)) ? iso(addDays(parseISO(from), nights)) : '';
  const totals = useMemo(() => requests.map((request) => {
    const stay = inventory.find((item) => item.id === request.stayId);
    const count = Math.round((parseISO(request.to).getTime() - parseISO(request.from).getTime()) / 86400000);
    return stay ? price(stay, count).total : 0;
  }), [requests]);
  const allocated = totals.reduce((sum, total) => sum + total, 0);
  const pending = requests.filter((request) => request.status === 'Pending review').length;
  const extensionCount = requests.filter((request) => request.status.includes('Extension')).length;
  const update = (id: string, status: CohortRequest['status']) => setRequests((current) => current.map((request) => request.id === id ? { ...request, status } : request));
  const allocate = (id: string, stayId: string) => setRequests((current) => current.map((request) => request.id === id ? { ...request, stayId } : request));
  const invitePreview = `/relocate?cohort=${encodeURIComponent(cohort || 'DEMO-COHORT')}`;

  return (
    <>
      <section className="company-hero page-width">
        <div><span className="eyebrow"><Building2 /> XPLORE FOR HR & PEOPLE OPS</span><h1>Help new joiners land before day one.</h1><p>Offer a 14-day starting point, a clear allowance and an employee-led choice of location and dates—without asking your team to solve every move themselves.</p><div className="hero-actions"><Button size="lg" asChild><Link to="/relocate">Preview the employee journey <ArrowRight /></Link></Button><Button size="lg" variant="outline" asChild><a href="#company-dashboard">Open synthetic dashboard</a></Button></div></div>
        <div className="company-value"><article><Users /><h2>Less relocation friction</h2><p>One link can explain the stay, full-duration pricing, deposit and settling-in checklist before a new joiner chooses.</p></article><article><CalendarDays /><h2>Dates that fit the cohort</h2><p>Set a default arrival and 14-night programme. Employees still choose their own sample stay and dates.</p></article><article><BarChart3 /><h2>Costs you can review</h2><p>See sample requests, allocation and extension states with aggregate stay totals—not invented savings.</p></article></div>
      </section>
      <section className="company-config page-width">
        <div><span className="eyebrow">CONFIGURABLE DEMO COHORT</span><h2>Set the starting policy.</h2><p>These controls update the preview only. They do not create a company account or a benefits policy.</p></div>
        <div className="cohort-form framed-tool"><label className="field-label">Synthetic cohort name<Input value={cohort} onChange={(event) => setCohort(event.target.value)} /></label><div className="date-inputs"><label className="field-label">Default arrival<Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label><label className="field-label">Programme nights<select value={nights} onChange={(event) => setNights(Number(event.target.value))}>{[14, 21, 28].map((duration) => <option key={duration} value={duration}>{duration} nights</option>)}</select></label></div><label className="field-label">Default allowance (₹)<Input type="number" min="0" value={allowance} onChange={(event) => setAllowance(Number(event.target.value))} /></label><p className="notice">Preview: {from} → {to} · {nights} nights · {money(allowance)} sample allowance</p></div>
      </section>
      <section className="invite-preview page-width"><Link2 /><div><span className="eyebrow">INVITE LINK PREVIEW ONLY</span><h2>Offer one clear starting point.</h2><p>No real email is sent, no invite is activated, and no employee name, email or other personal information belongs in this demo.</p><code>{invitePreview}</code></div><Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(`${window.location.origin}${invitePreview}`); setCopied(true); } catch { setCopied(false); } }}><Copy />{copied ? 'Preview copied' : 'Copy preview link'}</Button></section>
      <section className="company-dashboard page-width" id="company-dashboard">
        <div className="section-heading"><div><span className="eyebrow">SYNTHETIC COMPANY DASHBOARD</span><h2>{cohort || 'Demo cohort'}</h2><p>All employee identifiers and requests below are synthetic. No backend or external approval workflow is implemented.</p></div><span className="status-pill">LOCAL DEMO · NOT SUBMITTED</span></div>
        <div className="reporting-grid"><article><span>Requests</span><strong>{requests.length}</strong><small>{pending} pending review</small></article><article><span>Sample stay allocation</span><strong>{money(allocated)}</strong><small>Full stay totals; deposits excluded</small></article><article><span>Extensions</span><strong>{extensionCount}</strong><small>Requested or approved in demo</small></article><article><span>Default allowance</span><strong>{money(allowance)}</strong><small>Per employee preview setting</small></article></div>
        <div className="dashboard-table"><table><thead><tr><th>Synthetic employee</th><th>Dates & allocation</th><th>Funding</th><th>Sample stay total</th><th>Status & actions</th></tr></thead><tbody>{requests.map((request, index) => { const stay = inventory.find((item) => item.id === request.stayId); return <tr key={request.id}><td><strong>{request.id}</strong><small>No name or contact data</small></td><td>{request.from} → {request.to}<label className="allocation-select"><span className="sr-only">Allocate stay for {request.id}</span><select value={request.stayId} onChange={(event) => allocate(request.id, event.target.value)}>{inventory.map((item) => <option key={item.id} value={item.id}>{item.locality} · {item.name}</option>)}</select></label></td><td>{request.funding}{request.funding === 'Allowance' && <small>{money(request.allowance)} synthetic allowance</small>}</td><td><strong>{money(totals[index] ?? 0)}</strong>{stay && <small>Deposit {money(stay.deposit)} separate</small>}</td><td><span className="status-pill">{request.status}</span><div className="table-actions">{request.status === 'Pending review' && <Button size="sm" onClick={() => update(request.id, 'Approved (demo)')}><Check />Approve in demo</Button>}{request.status === 'Approved (demo)' && <Button size="sm" variant="outline" onClick={() => update(request.id, 'Extension requested')}>Request extension</Button>}{request.status === 'Extension requested' && <Button size="sm" onClick={() => update(request.id, 'Extension approved (demo)')}>Approve extension</Button>}</div></td></tr>; })}</tbody></table></div>
        <p className="demo-inline">REPORTING LIMITATIONS · Totals are calculated from fictional inventory and sample rates in this browser. They are not spend, invoices, savings, bookings or payroll data. Refreshing restores the synthetic starting requests.</p>
      </section>
      <section className="company-bottom page-width"><div><h2>See what your new joiner sees.</h2><p>The employee journey includes date and location choice, an itemized total, three funding pathways and an optional settling-in checklist.</p></div><Button asChild><Link to="/relocate">Open employee demo <ArrowRight /></Link></Button></section>
    </>
  );
}
