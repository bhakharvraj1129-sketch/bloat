import { z } from "zod";
import { ok, route } from "@/server/http";
import { FDC_META, searchFoodNames } from "@/server/food-names";

// Food-name suggestions from the local USDA FoodData Central list (D56). A POST so the typed text never
// appears in an address or a request log. Names only: nothing about a food's contents is returned.
const body = z.strictObject({ q: z.string().max(120) });

export const POST = route({ body }, async (ctx) => ok({
  names: searchFoodNames(ctx.body.q),
  source: { name: FDC_META.source, version: FDC_META.version, licence: FDC_META.licence, url: FDC_META.url },
}));
