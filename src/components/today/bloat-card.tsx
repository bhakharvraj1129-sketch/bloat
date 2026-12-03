import { Card } from "@/components/ui";
import { formatClock } from "@/lib/time";
import type { State } from "./types";

type Reading = { strength: number; observed_at: string };

function latest(samples: Reading[]): Reading | undefined {
  return samples.reduce<Reading | undefined>((previous, reading) =>
    !previous || Date.parse(reading.observed_at) > Date.parse(previous.observed_at) ? reading : previous, undefined);
}

export function BloatCard({ state }: { state: State }) {
  const { today, profile, open_episode: episode } = state;
  const clock = (at: string) => formatClock(Date.parse(at), profile.time_zone, profile.units);
  const lastEpisode = state.timeline.findLast((entry) => entry.kind === "episode");
  const reading = episode ? latest(episode.samples) : latest(lastEpisode?.samples ?? []);
  const mark = today.provisional_zero && !episode;
  const strength = mark ? 0 : reading?.strength;
  const at = mark ? today.no_bloating_at : reading?.observed_at;
  const label = episode ? "Ongoing" : mark ? "No bloating so far" : lastEpisode?.ended_at ? "Ended" : today.episodes > 0 ? "Episode recorded" : "No bloating entry yet.";

  return (
    <Card as="section" aria-labelledby="feeling" className="flex flex-col gap-4 border-edge bg-brand-tint">
      <h2 id="feeling" className="t-section">Bloating now</h2>
      <div role="status" className="flex flex-col gap-1.5">
        <p className="t-body-strong">{label}</p>
        {strength !== undefined ? <>
          <p className="flex items-baseline gap-2">
            <strong className="t-score">{strength} / 10</strong>
          </p>
          {at && <p className="t-caption">Last recorded at <time dateTime={at}>{clock(at)}</time></p>}
        </> : episode ? <p className="t-caption">Strength has not been recorded.</p> : null}
        {!episode && !mark && lastEpisode?.ended_at && <p className="t-caption">Ended at {clock(lastEpisode.ended_at)}</p>}
      </div>
    </Card>
  );
}
