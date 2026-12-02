import { Card } from "@/components/ui";
import { formatClock } from "@/lib/time";
import type { State } from "./types";

export function BloatCard({ state }: { state: State }) {
  const { today, profile, open_episode: episode } = state;
  const clock = (at: string) => formatClock(Date.parse(at), profile.time_zone, profile.units);
  const reading = episode?.samples.reduce<(typeof episode.samples)[number] | undefined>(
    (latest, item) => !latest || Date.parse(item.observed_at) > Date.parse(latest.observed_at) ? item : latest, undefined,
  );
  const lastEpisode = state.timeline.findLast((entry) => entry.kind === "episode");

  return (
    <Card as="section" aria-labelledby="feeling" className="flex flex-col gap-2">
      <h2 id="feeling" className="t-section">Bloating now</h2>
      <div role="status" className="flex flex-col gap-1">
        {episode ? (
          <>
            <p className="t-body-strong">Ongoing</p>
            {reading ? <p>Strength <strong>{reading.strength} / 10</strong> at <time dateTime={reading.observed_at}>{clock(reading.observed_at)}</time></p> : <p>Strength has not been recorded.</p>}
          </>
        ) : today.provisional_zero ? (
          <p>No bloating so far{today.no_bloating_at ? <> · <time dateTime={today.no_bloating_at}>{clock(today.no_bloating_at)}</time></> : ""}.</p>
        ) : today.episodes > 0 ? (
          <>
            <p className="t-body-strong">{lastEpisode?.ended_at ? <>Ended at <time dateTime={lastEpisode.ended_at}>{clock(lastEpisode.ended_at)}</time></> : "Episode recorded"}</p>
            {today.highest_logged !== null && <p>Highest strength today: {today.highest_logged} / 10</p>}
          </>
        ) : <p>No bloating entry yet.</p>}
      </div>
    </Card>
  );
}
