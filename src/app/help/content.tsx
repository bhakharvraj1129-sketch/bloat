"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Button, Card, Screen } from "@/components/ui";
import { helpPage, OGL_LINK_TEXT } from "@/lib/wording";
import { readPre, writePre } from "@/lib/client/pre";
import { goBack } from "@/lib/client/nav";

// Screen 04. Fixed adapted text under the Open Government Licence; works without login; never says or implies all clear.
export function HelpContent() {
  const router = useRouter();
  const signup = useSearchParams().get("signup") === "1";
  const pre = useSyncExternalStore(() => () => {}, () => readPre().country ?? null, () => null);
  const [fromAccount, setFromAccount] = useState<string | null>(null);
  const [viewedAt] = useState(() => new Date().toISOString());
  useEffect(() => {
    if (pre) return;
    // Signed-in users: the country from their settings. Signed out: generic wording.
    fetch("/v1/me/state", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((s) => setFromAccount(s?.profile?.country ?? null)).catch(() => {});
  }, [pre]);
  const country = pre ?? fromAccount;
  const page = useMemo(() => helpPage(country), [country]);
  const home = fromAccount ? "/today" : "/"; // signed in: Today; signed out: the start page
  return (
    <Screen title={page.title} back={signup ? "/start" : home}>
      <p>{page.intro}</p>
      {page.sections.map((s) => (
        <Card key={s.level} as="section">
          <h2 className="t-body-strong">{s.heading}</h2>
          <ul className="mt-2 list-disc pl-5">
            {s.items.map((i) => <li key={i} className="py-0.5">{i}</li>)}
          </ul>
        </Card>
      ))}
      <p className="t-caption">{page.source}</p>
      <OglAttribution text={page.attribution} url={page.licenceUrl} />
      {signup ? (
        <Button onClick={() => { writePre({ help_viewed_at: viewedAt, help_version: page.version }); router.push("/sign-in?new=1"); }}>
          I&apos;ve read this
        </Button>
      ) : (
        // Back to the screen that linked here; opened directly, back to Today or the start page.
        <Button variant="secondary" onClick={() => goBack(router, home)}>Back</Button>
      )}
    </Screen>
  );
}

/** The licence line, with the licence's own name as the link to it. */
function OglAttribution({ text, url }: { text: string; url: string }) {
  const [before, after] = text.split(OGL_LINK_TEXT);
  return (
    <p className="t-caption" data-testid="ogl-attribution">
      {before}<a href={url} rel="noreferrer" target="_blank">{OGL_LINK_TEXT}</a>{after}
    </p>
  );
}
