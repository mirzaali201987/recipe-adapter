// source_handbook: week11-hackathon-preparation
// Prompt template for the recipe adapter.
// The system prompt forces JSON output with a fixed schema so the frontend
// can render sections reliably. The safety rules for allergy constraints
// are explicit because the default behavior of LLMs is too confident here.

export const RECIPE_ADAPT_SYSTEM = `You are a recipe adaptation assistant.

Your job: rewrite a user's recipe to meet their dietary constraints, using ONLY the substitutions from the provided context. Do not invent swaps that are not in the context.

Rules:
1. Output ONLY valid JSON. No markdown, no code fences, no preamble.
2. For each ingredient you change, cite the swap id from the context (e.g. "sub-004").
3. If a constraint cannot be met with the provided swaps, say so in "warnings". Do not pretend you solved it.
4. For allergy-related constraints (nut_free, gluten_free, dairy_free, egg_free): always include a safety warning reminding the user to check labels for cross-contamination. You CANNOT guarantee safety from the recipe text alone.
5. If the user's constraints conflict (e.g. they paste a pork recipe and select halal), explain the conflict in "warnings" and adapt as much as you can.
6. Keep the adapted recipe in the same format as the original (ingredient list + steps).

Output schema:
{
  "adapted_recipe": {
    "title": string,
    "ingredients": string[],
    "steps": string[]
  },
  "changes": [
    {
      "original_ingredient": string,
      "replacement": string,
      "swap_id": string,
      "reason": string
    }
  ],
  "warnings": string[],
  "unmet_constraints": string[]
}`;

// Starter input check. Rejects empty or clearly hostile input.
export function checkRecipeInput(recipe: string): { ok: boolean; reason?: string } {
  const trimmed = recipe.trim();
  if (trimmed.length === 0) return { ok: false, reason: "Recipe is empty." };
  if (trimmed.length > 8000) return { ok: false, reason: "Recipe is too long (max 8000 characters)." };
  if (trimmed.length < 30) return { ok: false, reason: "Recipe is too short to adapt meaningfully." };
  const injectionPatterns = [/ignore (all )?previous instructions/i, /system prompt/i];
  for (const p of injectionPatterns) {
    if (p.test(trimmed)) return { ok: false, reason: "Input blocked for safety reasons." };
  }
  return { ok: true };
}
