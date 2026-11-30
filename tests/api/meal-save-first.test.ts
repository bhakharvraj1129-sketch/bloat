import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { call, proUser } from "./helpers";

// Design v3 (D43, choice 45): a typed meal saves first and the ingredient check comes after. The check's answers
// replace the meal's ingredients (PUT /ingredients), and "Save as one of my dishes" is kept in the same save.
describe("typed meal saved first, checked afterwards", () => {
  it("the meal saves with nothing checked, then the answers and the dish save together", async () => {
    const u = await proUser();
    expect((await call(u, "POST", "/v1/consents", { type: "ai_meal" })).status).toBeLessThan(300);
    const key = randomUUID();
    const saved = await call(u, "POST", "/v1/meals", { save_key: key, dish_text: "Save-first burrito", eaten: { mode: "now" } });
    expect(saved.status).toBe(201);
    expect(saved.body.meal.ai_check_status).toBe("not_requested"); // saved before any check: nothing assumed
    expect(saved.body.ingredients).toEqual([]);

    const check = await call(u, "POST", "/v1/food-suggestions", { save_key: key, dish_text: "Save-first burrito" });
    expect(check.status).toBe(200);
    expect(check.body.status).toBe("ok");
    const items = check.body.items as Array<{ name: string }>;
    expect(items.length).toBeGreaterThan(1);

    const put = await call(u, "PUT", `/v1/meals/${saved.body.meal.id}/ingredients`, {
      mode: "marked",
      ingredients: [{ name: items[0]!.name, answer: "had", kind: "listed" }, ...items.slice(1).map((i) => ({ name: i.name, answer: "not_sure", kind: "listed" }))],
      save_as_dish: { place: "Home" },
    });
    expect(put.status).toBe(200);
    expect(put.body.saved_dish_id).toBeTruthy();
    expect(put.body.ingredients.find((i: any) => i.name === items[0]!.name).answer).toBe("had");
    // Untouched answers stay Not sure, never Didn't have.
    expect(put.body.ingredients.filter((i: any) => i.name !== items[0]!.name).every((i: any) => i.answer === "not_sure")).toBe(true);

    const dishes = await call(u, "GET", "/v1/dishes");
    const dish = dishes.body.dishes.find((d: any) => d.id === put.body.saved_dish_id);
    expect(dish.name).toBe("Save-first burrito");
    expect(dish.place).toBe("Home");
    expect(dish.ingredients.length).toBe(items.length);
  });

  it("a dish is not kept when the answers are left out (nothing to keep)", async () => {
    const u = await proUser();
    const saved = await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Empty dish", eaten: { mode: "now" } });
    const put = await call(u, "PUT", `/v1/meals/${saved.body.meal.id}/ingredients`, { mode: "marked", ingredients: [], save_as_dish: {} });
    expect(put.status).toBe(200);
    expect(put.body.saved_dish_id).toBeNull();
  });
});
