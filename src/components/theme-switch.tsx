"use client";
import { useSyncExternalStore } from "react";
import { Caption, Segmented } from "./ui";
import { setAppReducesMotion, useAppReducesMotion, useDeviceReducesMotion } from "@/lib/client/motion-pref";
import { applyTheme, currentTheme, onThemeChange, type ThemeChoice } from "@/lib/client/theme";

/** Light, dark or the device's setting. Applies at once and is remembered on this device only. */
export function ThemeSwitch() {
  const choice = useSyncExternalStore<ThemeChoice>(onThemeChange, currentTheme, () => "system");
  return (
    <div className="flex flex-col gap-2">
      <p className="t-body-strong">Appearance</p>
      <Segmented label="Appearance" value={choice} onChange={(v) => applyTheme(v)}
        options={[{ value: "system", label: "Same as device" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
    </div>
  );
}

/**
 * Reduce motion for this app, remembered on this device only. It only ever takes motion away: if the
 * device is already set to reduce motion, animations stay off whatever this says.
 */
export function MotionSwitch() {
  const on = useAppReducesMotion();
  const device = useDeviceReducesMotion();
  return (
    <div className="flex flex-col gap-1">
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={on} onChange={(e) => setAppReducesMotion(e.target.checked)} />
        <span>Reduce motion</span>
      </label>
      <Caption>{device ? "Your device is set to reduce motion, so animations are already off." : "Turns off animations in Bloat Buddy on this device. Nothing else changes."}</Caption>
    </div>
  );
}
