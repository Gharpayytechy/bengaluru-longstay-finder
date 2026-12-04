import { describe, expect, it } from 'vitest';
import { filterStays, inventory, minimumNightsFor, nights, searchDefaults } from '@/features/explore/inventory';
import { getPersona, personaSearch, personas } from '@/features/explore/personas';
import { allowanceBreakdown, defaultRelocationSearch, initialReviewStatus } from '@/features/explore/relocation';

describe('persona journey system', () => {
  it('provides exactly 12 distinct journey routes', () => {
    expect(personas).toHaveLength(12);
    expect(new Set(personas.map((persona) => persona.slug)).size).toBe(12);
  });

  it('gives every journey curated inventory that exists', () => {
    for (const persona of personas) {
      expect(persona.inventoryIds.length).toBeGreaterThan(0);
      expect(persona.inventoryIds.every((id) => inventory.some((stay) => stay.id === id))).toBe(true);
    }
  });

  it('applies internship purpose, locality, amenities and 28-night dates to search', () => {
    const persona = getPersona('internship')!;
    const search = personaSearch(persona, '2027-02-01');
    expect(search.purpose).toBe('internship');
    expect(search.q).toBe('HSR Layout');
    expect(search.amenities).toBe('WiFi,Workspace');
    expect(search.to).toBe('2027-03-01');
    expect(nights(search.from, search.to)).toBe(28);
    expect(filterStays(search).map((stay) => stay.id)).toContain('stay-2');
  });
});

describe('first 14 days programme', () => {
  it('keeps the regular minimum at 8 nights and the programme minimum at 14', () => {
    expect(minimumNightsFor(searchDefaults)).toBe(8);
    expect(minimumNightsFor({ programme: 'first-14-days' })).toBe(14);
  });

  it('defaults to exactly 14 nights with relocation purpose and office search', () => {
    const search = defaultRelocationSearch();
    expect(nights(search.from, search.to)).toBe(14);
    expect(search.programme).toBe('first-14-days');
    expect(search.purpose).toBe('relocating-employee');
    expect(search.q).toBe('RMZ Ecoworld');
  });

  it('starts employer and allowance pathways at review, never at payment', () => {
    expect(initialReviewStatus('employer')).toBe('Awaiting demo review');
    expect(initialReviewStatus('allowance')).toBe('Awaiting demo review');
    expect(initialReviewStatus('employee')).toBe('Ready for employee review');
  });

  it('separates the exact 14-night stay total from allowance and deposit', () => {
    const stay = inventory.find((item) => item.id === 'stay-1')!;
    const quote = allowanceBreakdown(stay, 14, 20000);
    expect(quote).toEqual({ total: 19651, employeeContribution: 0, unusedAllowance: 349 });
    expect(stay.deposit).toBe(6000);
  });
});
