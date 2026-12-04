import { exploratoryPatternsOn } from "@/server/availability";
import { Patterns } from "./patterns";

export const metadata = { title: "Patterns" };
export default function Page() { return <Patterns mealTiming={exploratoryPatternsOn()} />; }
