import { describe, expect, it } from "vitest";
import { addDays, races, season, weekIndexForDate, legacyLabelToIso } from "@/lib/training";
import { paceBands, predictRaceSeconds, renderPaceTokens, vdotFromRace } from "@/lib/training/paces";

const dow = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 = Sun

describe("paces (Daniels VDOT)", () => {
  it("matches known race equivalents", () => {
    expect(vdotFromRace(21097.5, 85 * 60)).toBeCloseTo(54.45, 1); // 1:25 half
    expect(vdotFromRace(21097.5, 80 * 60)).toBeCloseTo(58.4, 1); // sub-1:20
    expect(vdotFromRace(42195, 170 * 60)).toBeCloseTo(57.3, 1); // 2:50
    expect(predictRaceSeconds(58.4, 21097.5) / 60).toBeCloseTo(80, 0);
  });

  it("orders bands sensibly", () => {
    const b = paceBands(55);
    expect(b.E.slow).toBeGreaterThan(b.E.fast);
    expect(b.E.fast).toBeGreaterThan(b.M.slow);
    expect(b.M.fast).toBeGreaterThan(b.T.slow);
    expect(b.T.fast).toBeGreaterThan(b.I.slow);
    expect(Math.round(b.T.fast + 3)).toBe(236); // ~3:56/km at VDOT 55
  });

  it("renders tokens", () => {
    expect(renderPaceTokens("6 × 1 km @ {I}", 55)).toMatch(/@ 3:\d\d–3:\d\d\/km/);
    expect(renderPaceTokens("{HMG}", 50)).toBe("3:46–3:50/km");
  });
});

describe("season", () => {
  it("is contiguous Monday→Sunday weeks with 7 consecutive dates", () => {
    season.forEach((w, i) => {
      expect(dow(w.startDate), w.startDate).toBe(1);
      expect(w.endDate).toBe(addDays(w.startDate, 6));
      expect(w.days).toHaveLength(7);
      w.days.forEach((d, j) => expect(d.date).toBe(addDays(w.startDate, j)));
      if (i > 0) expect(w.startDate).toBe(addDays(season[i - 1].startDate, 7));
      expect(w.number).toBe(i + 1);
    });
  });

  it("spans the archive through the backyard week", () => {
    expect(season[0].startDate).toBe("2026-09-14");
    expect(season.some((w) => w.startDate === "2026-11-02" && w.phaseId === "hyrox")).toBe(true);
    expect(season.some((w) => w.startDate === "2027-09-20")).toBe(true);
  });

  it("puts every race on its calendar date", () => {
    for (const r of races) {
      const w = season[weekIndexForDate(r.date)];
      const day = w.days.find((d) => d.date === r.date)!;
      expect([day.am?.kind, day.pm?.kind], `${r.id} on ${r.date}`).toContain("race");
    }
  });

  it("keeps planned volume inside safe bounds", () => {
    const byStart = Object.fromEntries(season.map((w) => [w.startDate, w.plannedKm]));
    expect(byStart["2026-11-02"]).toBe(52);
    expect(byStart["2027-04-12"]).toBe(86); // marathon peak
    expect(Math.max(...season.map((w) => w.plannedKm))).toBeLessThanOrEqual(88);
  });

  it("migrates legacy completion keys", () => {
    expect(legacyLabelToIso("Sep 14")).toBe("2026-09-14");
    expect(legacyLabelToIso("Nov 1")).toBe("2026-11-01");
  });
});
