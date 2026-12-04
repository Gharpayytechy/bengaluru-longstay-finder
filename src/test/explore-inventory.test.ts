import { describe, expect, it } from "vitest";

import {
  dateError,
  filterStays,
  inventory,
  isAvailable,
  money,
  nights,
  price,
  searchDefaults,
  stayConfig,
  validateSearch,
} from "@/features/explore/inventory";

// A fixed "today" keeps the date rules deterministic instead of drifting with the clock.
const TODAY = "2026-12-04";

function stay(id: string) {
  const found = inventory.find((p) => p.id === id);
  if (!found) throw new Error(`missing demo stay ${id}`);
  return found;
}

describe("minimum stay length", () => {
  it("requires eight nights", () => {
    expect(stayConfig.minimumNights).toBe(8);
  });

  it("rejects seven nights and says how many more are needed", () => {
    expect(dateError("2027-01-05", "2027-01-12", stayConfig.minimumNights, TODAY)).toBe(
      "Extended stays start at 8 nights. Add 1 more nights.",
    );
  });

  it("accepts exactly eight nights", () => {
    expect(dateError("2027-01-05", "2027-01-13", stayConfig.minimumNights, TODAY)).toBe("");
  });

  it("counts nights as calendar days between the two dates", () => {
    expect(nights("2027-01-05", "2027-01-13")).toBe(8);
  });

  it("requires both dates, a future check-in and a check-out after check-in", () => {
    expect(dateError("2027-01-05", "", stayConfig.minimumNights, TODAY)).toBe(
      "Choose both check-in and check-out dates.",
    );
    expect(dateError("2026-12-01", "2026-12-20", stayConfig.minimumNights, TODAY)).toBe(
      "Check-in cannot be in the past.",
    );
    expect(dateError("2027-01-13", "2027-01-05", stayConfig.minimumNights, TODAY)).toBe(
      "Check-out must be after check-in.",
    );
  });

  it("rejects a malformed date", () => {
    expect(dateError("2027-13-45", "2027-01-13", stayConfig.minimumNights, TODAY)).toBe(
      "Enter valid dates.",
    );
  });
});

describe("longer-stay pricing", () => {
  it("charges no discount below eight nights", () => {
    const p = price(stay("stay-1"), 7);
    expect(p.discount).toBe(0);
    expect(p.base).toBe(1450 * 7);
    expect(p.savings).toBe(0);
    expect(p.total).toBe(1450 * 7 + 650 + 406);
  });

  it("gives 10% from eight nights", () => {
    const p = price(stay("stay-1"), 8);
    expect(p.discount).toBe(0.1);
    expect(p.base).toBe(11600);
    expect(p.savings).toBe(1160);
    expect(p.cleaning).toBe(650);
    expect(p.service).toBe(418);
    expect(p.total).toBe(11508);
    expect(p.deposit).toBe(6000);
  });

  it("gives 20% from 28 nights", () => {
    const p = price(stay("stay-1"), 28);
    expect(p.discount).toBe(0.2);
    expect(p.savings).toBe(8120);
    expect(p.service).toBe(1299);
    expect(p.total).toBe(34429);
  });

  it("builds the total from base minus savings plus cleaning and service", () => {
    const p = price(stay("stay-1"), 8);
    expect(p.total).toBe(p.base - p.savings + p.cleaning + p.service);
  });

  it("formats money in Indian rupees", () => {
    expect(money(11508)).toBe("₹11,508");
    expect(money(34429)).toBe("₹34,429");
  });
});

describe("availability", () => {
  it("treats an open date range as available", () => {
    expect(isAvailable(stay("stay-1"), "", "")).toBe(true);
  });

  it("refuses a stay whose blocked dates overlap the request", () => {
    expect(isAvailable(stay("stay-1"), "2026-12-20", "2026-12-31")).toBe(false);
  });

  it("allows a request that misses the blocked dates", () => {
    expect(isAvailable(stay("stay-1"), "2027-01-05", "2027-01-20")).toBe(true);
  });

  it("refuses a request outside the stay's availability window", () => {
    expect(isAvailable(stay("stay-1"), "2029-01-05", "2029-02-05")).toBe(false);
  });

  it("refuses an invalid date range even when the calendar is clear", () => {
    expect(isAvailable(stay("stay-1"), "2027-01-05", "2027-01-08")).toBe(false);
  });
});

describe("search filtering", () => {
  it("returns nothing when the dates break the minimum stay", () => {
    expect(
      filterStays({ ...searchDefaults, from: "2027-01-05", to: "2027-01-08" }),
    ).toEqual([]);
  });

  it("keeps only stays matching the locality and guest count", () => {
    const results = filterStays({
      ...searchDefaults,
      q: "Koramangala",
      from: "2027-01-05",
      to: "2027-02-05",
      guests: 2,
    });
    expect(results.map((p) => p.id)).toContain("stay-1");
    expect(results.every((p) => p.locality === "Koramangala")).toBe(true);
    expect(results.every((p) => p.capacity >= 2)).toBe(true);
  });

  it("sorts by nightly price when asked", () => {
    const results = filterStays({
      ...searchDefaults,
      from: "2027-01-05",
      to: "2027-02-05",
      sort: "price-low",
    });
    const nightlies = results.map((p) => p.nightly);
    expect(nightlies).toEqual([...nightlies].sort((a, b) => a - b));
  });
});

describe("search params", () => {
  it("falls back to defaults for missing or malformed values", () => {
    const s = validateSearch({ guests: "abc", max: "nope" });
    expect(s).toEqual(searchDefaults);
  });

  it("keeps valid values from the URL", () => {
    const s = validateSearch({ q: "HSR", from: "2027-01-05", to: "2027-02-05", guests: "3", sort: "price-low" });
    expect(s.q).toBe("HSR");
    expect(s.guests).toBe(3);
    expect(s.sort).toBe("price-low");
  });
});
