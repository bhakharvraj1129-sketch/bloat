import { ok, route } from "@/server/http";

// Public and tiny: which build this server runs (a commit name, no user data), so a page left open since an
// older build can offer to reload. The browser compares it with the build it was loaded from.
export const GET = route({ auth: false }, async () => ok({ build: process.env.NEXT_PUBLIC_BLOAT_BUILD ?? null }));
