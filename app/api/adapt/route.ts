// source_handbook: week11-hackathon-preparation
// POST /api/adapt
// body: { recipe: string, constraints: Constraint[] }
// response: AdaptResult or { error: string }
//
// Uses Groq (free tier) via the groq-sdk. The SDK is OpenAI-compatible,
// so if you swap to OpenAI later, the code changes are minimal.

import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";
import { retrieveSwaps, formatSwapContext, hasHighStakesConstraint } from "@/lib/rag";
import { RECIPE_ADAPT_SYSTEM, checkRecipeInput } from "@/lib/prompts";
import { Constraint } from "@/data/knowledge";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Model choice:
// - "llama-3.3-70b-versatile" is reliable and handles JSON well.
// - "openai/gpt-oss-120b" is more capable if you need stronger reasoning.
// - "llama-3.1-8b-instant" is fastest and cheapest, use if rate-limited.
const MODEL = "llama-3.3-70b-versatile";

type AdaptResult = {
  adapted_recipe: {
    title: string;
    ingredients: string[];
    steps: string[];
  };
  changes: {
    original_ingredient: string;
    replacement: string;
    swap_id: string;
    reason: string;
  }[];
  warnings: string[];
  unmet_constraints: string[];
};

export async function POST(req: NextRequest) {
  const startedAt = Date.now();

  try {
    const body = await req.json();
    const recipe: string = body.recipe ?? "";
    const constraints: Constraint[] = body.constraints ?? [];

    // Input validation
    const check = checkRecipeInput(recipe);
    if (!check.ok) {
      return NextResponse.json({ error: check.reason }, { status: 400 });
    }
    if (constraints.length === 0) {
      return NextResponse.json(
        { error: "Select at least one dietary constraint." },
        { status: 400 }
      );
    }

    // Retrieval
    const swaps = retrieveSwaps(recipe, constraints);
    const context = formatSwapContext(swaps);

    // Generation
    const userMessage =
      `Available substitutions (use ONLY these):\n${context}\n\n` +
      `User's constraints: ${constraints.join(", ")}\n\n` +
      `Original recipe:\n${recipe}`;

    const response = await groq.chat.completions.create({
      model: MODEL,
      max_tokens: 2000,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: RECIPE_ADAPT_SYSTEM },
        { role: "user", content: userMessage },
      ],
    });

    const rawText = response.choices[0]?.message?.content ?? "";

    // Parse JSON. With response_format=json_object the model should return
    // valid JSON, but we still parse defensively.
    let parsed: AdaptResult;
    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error({ event: "json_parse_failed", raw: rawText.slice(0, 500) });
      return NextResponse.json(
        { error: "Model did not return valid JSON. Try again." },
        { status: 502 }
      );
    }

    // Safety injection: guarantee a warning exists for high-stakes constraints
    // even if the model forgot. Belt and suspenders.
    if (hasHighStakesConstraint(constraints)) {
      const warnings = parsed.warnings || [];
      const hasAllergyWarning = warnings.some((w) =>
        /check labels|cross-contamination|verify/i.test(w)
      );
      if (!hasAllergyWarning) {
        warnings.unshift(
          "Always check ingredient labels for cross-contamination warnings. This tool cannot guarantee allergen safety based on recipe text alone."
        );
      }
      parsed.warnings = warnings;
    }

    // Defensive defaults in case the model omits fields
    parsed.changes = parsed.changes || [];
    parsed.warnings = parsed.warnings || [];
    parsed.unmet_constraints = parsed.unmet_constraints || [];

    console.log(
      JSON.stringify({
        event: "adapt",
        ms: Date.now() - startedAt,
        constraints,
        swaps_retrieved: swaps.length,
        changes_made: parsed.changes.length,
        warnings_count: parsed.warnings.length,
      })
    );

    return NextResponse.json(parsed);
  } catch (err: any) {
    console.error({ event: "adapt_error", message: err?.message });
    return NextResponse.json(
      { error: "Something went wrong. Check server logs." },
      { status: 500 }
    );
  }
}
