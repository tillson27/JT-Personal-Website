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
    expect(renderPaceTokens("{HMG}", 50)).toBe("3:40–3:44/km");
    expect(renderPaceTokens("2 km WU · 10 × 400 m @ {P1}", 55)).toBe("2 km WU · 10 × 400 m @ 3:05–3:10/km");
    expect(renderPaceTokens("{PM}", 50)).toBe("3:55–4:00/km");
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

  it("matches the Vancouver plan spreadsheet's weekly km", () => {
    const byStart = Object.fromEntries(season.map((w) => [w.startDate, w]));
    expect(byStart["2026-11-02"].plannedKm).toBe(52);
    // Sheet totals W1–W16 (Jan 11 → Apr 26). W3 is Hyrox week (sheet: 78, long run replaced by the race).
    const sheet = [68, 73, null, 83, 86, 91, 97, 81, 99, 102, 104, 109, 111, 95, 73, 30];
    sheet.forEach((km, i) => {
      const w = byStart[addDays("2027-01-11", i * 7)];
      if (km !== null) expect(w.plannedKm, w.startDate).toBe(km);
    });
    expect(byStart["2027-01-25"].raceKm).toBe(8);
    expect(byStart["2027-04-26"].raceKm).toBe(42.2);
    expect(Math.max(...season.map((w) => w.plannedKm))).toBe(111);
  });

  it("schedules two major lifts and a stability day in full plan weeks", () => {
    const full = season.filter((w) => w.startDate >= "2027-01-11" && w.startDate <= "2027-04-05" && w.startDate !== "2027-01-25");
    for (const w of full) {
      const titles = w.days.flatMap((d) => [d.am, d.pm]).filter((s) => s?.kind === "lift").map((s) => s!.title);
      expect(titles.filter((t) => t.includes("Major lift") || t.includes("Light lift")), w.startDate).toHaveLength(2);
      expect(titles.filter((t) => t.startsWith("Stability")), w.startDate).toHaveLength(1);
    }
  });

  it("migrates legacy completion keys", () => {
    expect(legacyLabelToIso("Sep 14")).toBe("2026-09-14");
    expect(legacyLabelToIso("Nov 1")).toBe("2026-11-01");
  });
});
