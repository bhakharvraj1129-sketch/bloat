// The prototype's settings, read from the app's own configuration and question files (docs/data), never retyped.
import configFile from "@data/Bloat_Config_v4.3.json";
import questionsFile from "@data/Bloat_Questions_v4.3.json";

type Option = { value: string; label: string };
type Question = { id: string; prompt: string; input?: { options?: Option[]; optional_amount?: { units?: string[] } } };

const cfg = configFile as unknown as {
  personalisation: { baseline: { min_confirmed_days: number } };
  thresholds: { your_usual_min_confirmed_days: number; worth_watching_min_difference: number };
  doctor_line: { days_min: number; window_days: number; sentence: string };
  food_tags: Array<{ id: string; label: string }>;
};

export const config = {
  minConfirmed: cfg.personalisation.baseline.min_confirmed_days,
  yourUsualMin: cfg.thresholds.your_usual_min_confirmed_days,
  worthMin: cfg.thresholds.worth_watching_min_difference,
  doctorDaysMin: cfg.doctor_line.days_min,
  doctorWindow: cfg.doctor_line.window_days,
  doctorSentence: cfg.doctor_line.sentence,
  foodGroups: cfg.food_tags.map((t) => t.label),
};

const questions: Question[] = Array.isArray(questionsFile)
  ? (questionsFile as unknown as Question[])
  : ((Object.values(questionsFile as Record<string, unknown>).find(Array.isArray) ?? []) as Question[]);

/** A question's prompt and options, exactly as stored. `hide` drops options the app hides on this screen. */
export function question(id: string, hide: string[] = []): { prompt: string; options: Option[]; units: string[] } {
  const q = questions.find((x) => x.id === id);
  if (!q) throw new Error(`Unknown question ${id}`);
  return { prompt: q.prompt, options: (q.input?.options ?? []).filter((o) => !hide.includes(o.value)), units: q.input?.optional_amount?.units ?? [] };
}
