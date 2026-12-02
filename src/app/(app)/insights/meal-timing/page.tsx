import { notFound } from "next/navigation";
import { exploratoryPatternsOn } from "@/server/availability";
import { MealTiming } from "./timing";

export const metadata = { title: "Meal timing" };

export default function Page() {
  if (!exploratoryPatternsOn()) notFound();
  return <MealTiming />;
}
