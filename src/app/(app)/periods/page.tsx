import { redirect } from "next/navigation";
import { periodsAvailable } from "@/server/periods";
import { cookieClient } from "@/server/supabase";
import { loadAnswers } from "@/server/userdata";
import { Periods } from "./periods";

export const metadata = { title: "Periods" };

export default async function Page({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const db = await cookieClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/sign-in?next=%2Fperiods");
  if (!periodsAvailable(await loadAnswers(db, user.id))) redirect("/insights");
  const { date } = await searchParams;
  return <Periods initialDate={typeof date === "string" ? date : ""} />;
}
