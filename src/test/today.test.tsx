import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { season, weekIndexForDate } from "@/lib/training";
import { TodayCard, WeekStrip } from "@/components/workouts/TodayCard";
import type { TrainingSummary } from "@/lib/training/summary";

const at = (date: string) => {
  const week = season[weekIndexForDate(date)];
  const day = week.days.find((d) => d.date === date)!;
  return { week, day };
};

const noop = () => {};

const summary: TrainingSummary = {
  source: "strava",
  generatedAt: "2027-01-12T03:00:00Z",
  range: { activitiesFrom: "2026-12-01", wellnessFrom: "2027-01-12", to: "2027-01-12" },
  athlete: { maxHr: 196, lthr: 173, restingHr: 51, zoneFloors: [0, 140, 151, 163, 175] },
  activities: [
    {
      date: "2027-01-12",
      start: "2027-01-12T17:00:00",
      sport: "run",
      type: "Run",
      km: 10.1,
      durationSec: 2900,
      movingSec: 2800,
      paceSecPerKm: 277,
      gapSecPerKm: null,
      avgHr: 158,
      maxHr: 182,
      elevGainM: 20,
      hrZoneSec: [600, 900, 600, 500, 200],
      relativeEffort: 80,
      best: null,
    },
  ],
  days: [],
};

describe("TodayCard", () => {
  it("renders a track session with steps, plan paces and the Strava log", () => {
    const { week, day } = at("2027-01-12");
    render(<TodayCard week={week} day={day} summary={summary} done={false} onToggleDone={noop} onSeeDay={noop} />);
    expect(screen.getAllByText("10 × 400 m")).toHaveLength(2); // title + step row
    expect(screen.getByText(/Warm-up · 2 km/)).toBeInTheDocument();
    expect(screen.getAllByText("3:05–3:10/km").length).toBeGreaterThan(0);
    expect(screen.getByText(/Logged on Strava/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Done/ })).toBeInTheDocument();
  });

  it.each(["2026-12-21", "2027-01-11", "2027-01-30", "2027-03-06", "2027-04-10", "2027-05-02"])("renders %s", (date) => {
    const { week, day } = at(date);
    const { container } = render(<TodayCard week={week} day={day} summary={null} done={false} onToggleDone={noop} onSeeDay={noop} />);
    expect(container.textContent).toContain(day.am?.title ?? day.pm?.title ?? "");
  });

  it("marks the week strip from Strava", () => {
    const { week } = at("2027-01-13");
    render(<WeekStrip week={week} today="2027-01-13" summary={summary} isDone={(d) => d === "2027-01-12"} onSeeDay={noop} />);
    expect(screen.getByText("10.1 / 68 km")).toBeInTheDocument();
    expect(screen.getByText("missed")).toBeInTheDocument(); // Monday's lift
  });
});
