import type { CSSProperties } from "react";
import { formatClock } from "@/lib/time";
import type { State } from "./types";

type Reading = { strength: number; observed_at: string };

function latest(samples: Reading[]): Reading | undefined {
  return samples.reduce<Reading | undefined>((previous, reading) =>
    !previous || Date.parse(reading.observed_at) > Date.parse(previous.observed_at) ? reading : previous, undefined);
}

export function BloatCard({ state }: { state: State }) {
  const { today, profile, open_episode: episode } = state;
  const clock = (at: string) => formatClock(Date.parse(at), profile.time_zone, profile.units).replace(/\b(am|pm)\b/g, (period) => period.toUpperCase());
  const lastEpisode = state.timeline.findLast((entry) => entry.kind === "episode");
  const reading = episode ? latest(episode.samples) : latest(lastEpisode?.samples ?? []);
  const mark = today.provisional_zero && !episode;
  const strength = mark ? 0 : reading?.strength;
  const at = mark ? today.no_bloating_at : reading?.observed_at;
  const label = episode ? "Ongoing" : mark ? "No bloating so far" : lastEpisode?.ended_at ? "Ended" : today.episodes > 0 ? "Episode recorded" : "No bloating entry yet.";

  return (
    <section aria-labelledby="feeling" className="bloating-reading">
      <h2 id="feeling" className="workspace-serif">Bloating now</h2>
      <div role="status" className="bloating-reading-main">
        <div className="bloating-dial" data-ongoing={episode ? "true" : undefined}>
          <span aria-hidden="true" className="bloating-dial-track" />
          {strength !== undefined && <span aria-hidden="true" className="bloating-dial-fill"
            key={at ?? strength} style={{ "--reading-angle": `${strength / 10}turn` } as CSSProperties} />}
          {strength !== undefined
            ? <strong className="bloating-dial-value"><span>{strength}</span><small> / 10</small></strong>
            : <span aria-hidden="true" className="bloating-dial-value">—</span>}
        </div>
        <div className="bloating-reading-detail">
          <p className="bloating-reading-status">{label}</p>
          {at && <p className="t-caption">Logged at <time dateTime={at}>{clock(at)}</time></p>}
          {strength === undefined && episode && <p className="t-caption">Strength has not been recorded.</p>}
          {!episode && !mark && lastEpisode?.ended_at && <p className="t-caption">Ended at {clock(lastEpisode.ended_at)}</p>}
        </div>
      </div>
    </section>
  );
}
