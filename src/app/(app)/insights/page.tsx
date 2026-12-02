import { exploratoryPatternsOn } from "@/server/availability";
import { Triggers } from "./triggers";
export const metadata = { title: "Possible triggers" };
export default function Page() { return <Triggers mealTiming={exploratoryPatternsOn()} />; }
