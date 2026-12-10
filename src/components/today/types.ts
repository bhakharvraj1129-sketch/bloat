import type { DueReminder } from "@/lib/domain/reminders";
export type State = {
  typed_meal_review?: boolean;
  photo_coming_soon?: boolean;
  onboarded: boolean;
  plan: "free" | "pro";
  /** Feature keys this deployment does not offer (invited beta): their buttons and links are hidden. */
  unavailable?: string[];
  paused: boolean;
  profile: {
    gender?: string | null;
    periods_choice?: string | null;
    preferred_name?: string | null; name_available?: boolean; country: string; region?: string | null; time_zone: string; analysis_time_zone: string; units: "us" | "metric"; date_format: "MM/DD" | "DD/MM";
    logging_mode: "full" | "keep_an_eye"; watched_groups: string[]; goals: string[]; cuisines: string[]; food_preferences?: string[];
    keep_meal_photos: boolean; hide_charts: boolean; revision: number;
  };
  today: { date: string; highest_logged: number | null; provisional_zero: boolean; no_bloating_at?: string | null; episodes: number; duration_ms: number; duration_partial: boolean };
  today_overview?: {
    started: string;
    days: Array<{ date: string; status: string; score: number | null; highest_logged: number | null; meals: number; episodes: number }>;
    seven_day_average: { available: boolean; value?: number; days: number; needed?: number } | null;
  };
  open_episode: null | {
    id: string; started_at: string; start_precision: string; revision: number; current_strength: number | null;
    samples: Array<{ strength: number; observed_at: string }>; ask_still_happening: boolean;
  };
  pending_review: null | { date: string; highest_logged: number | null };
  reminders_due?: DueReminder[];
  weekly_impact_due: boolean;
  followed: string[];
  cycle_context: boolean;
  periods_available?: boolean;
  health_context?: { options: string[]; age_range: string | null; cycle_stage: string | null };
  progress: { days_logged: number; confirmed_days: number; confirmed_needed: number };
  week: Array<{ date: string; logged: boolean; future: boolean }>;
  /** Required consents to confirm again because their wording changed (D33). */
  consents_due?: Array<"health_data" | "wellness_ack">;
  timeline: Array<{ kind: "meal" | "episode" | "activity" | "bowel" | "exercise" | "action"; followup?: boolean; episodeId?: string; minutes?: number; id: string; activity_id?: string; at: string | null; text: string; strongest?: number | null; open?: boolean; ended_at?: string | null; samples?: Array<{ strength: number; observed_at: string }> }>;
  pro: null | {
    phase?: { label: string } | null;
    experiment?: { id: string; name: string; day: number; of: number; phase: string; answered_today: boolean } | null;
    card?: { id: string; title: string; kind: string } | null;
    next_best_log?: { id: string; text: string } | null;
    shortcuts?: Array<{ href: string; label: string }>;
    adaptive?: { more_activities: string[]; more_symptoms: string[] };
    frequent_dishes?: string[];
    saved_dishes?: Array<{ id: string; name: string; place: string | null; current_version: number }>;
  };
  recent_dishes?: string[];
  recent_items?: string[];
  adaptive?: { more_activities: string[]; more_symptoms: string[] };
};
