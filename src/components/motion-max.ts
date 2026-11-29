// Motion's full feature set (drag, for swiping Balloons), loaded only when Balloons are on screen. Kept in its own
// file so screens that never show Balloons, and the tab bar's prefetch of Patterns, do not carry it.
import { domMax } from "motion/react";

export default domMax;
