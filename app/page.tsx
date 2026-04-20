// source_handbook: week11-hackathon-preparation
"use client";

import { useState } from "react";

const CONSTRAINT_OPTIONS = [
  { value: "vegan", label: "Vegan" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "gluten_free", label: "Gluten-free" },
  { value: "dairy_free", label: "Dairy-free" },
  { value: "nut_free", label: "Nut-free" },
  { value: "egg_free", label: "Egg-free" },
  { value: "halal", label: "Halal" },
  { value: "kosher", label: "Kosher" },
  { value: "low_sodium", label: "Low sodium" },
  { value: "low_sugar", label: "Low sugar" },
];

const SAMPLE_RECIPE = `Classic Chocolate Chip Cookies

Ingredients:
- 2 1/4 cups wheat flour
- 1 cup butter, softened
- 3/4 cup white sugar
- 3/4 cup brown sugar
- 2 large eggs
- 1 tsp vanilla
- 1 tsp baking soda
- 1 tsp salt
- 2 cups chocolate chips
- 1 cup chopped walnuts

Steps:
1. Preheat oven to 375F.
2. Cream butter and sugars until fluffy.
3. Beat in eggs and vanilla.
4. Mix in flour, baking soda, and salt.
5. Stir in chocolate chips and walnuts.
6. Drop spoonfuls on baking sheet, bake 9-11 minutes.`;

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

export default function Page() {
  const [recipe, setRecipe] = useState(SAMPLE_RECIPE);
  const [constraints, setConstraints] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AdaptResult | null>(null);
  const [error, setError] = useState("");

  function toggleConstraint(value: string) {
    setConstraints((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]
    );
  }

  async function onAdapt() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/adapt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe, constraints }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Request failed");
      else setResult(data);
    } catch (e: any) {
      setError(e.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: 820,
        margin: "0 auto",
        padding: "48px 24px 80px",
      }}
    >
      <header style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, margin: 0, letterSpacing: "-0.02em" }}>
          Recipe Adapter
        </h1>
        <p style={{ color: "#666", marginTop: 8, fontSize: 15 }}>
          Paste a recipe, pick your constraints, get a version that fits. Every swap is grounded in a substitution database with citations.
        </p>
      </header>

      <section style={{ marginBottom: 24 }}>
        <label
          style={{
            display: "block",
            fontWeight: 600,
            fontSize: 14,
            marginBottom: 8,
          }}
        >
          Your recipe
        </label>
        <textarea
          value={recipe}
          onChange={(e) => setRecipe(e.target.value)}
          rows={14}
          style={{
            width: "100%",
            padding: 14,
            fontSize: 14,
            fontFamily: "ui-monospace, Menlo, monospace",
            border: "1px solid #d4d4d0",
            borderRadius: 8,
            boxSizing: "border-box",
            background: "#fff",
            lineHeight: 1.5,
          }}
        />
      </section>

      <section style={{ marginBottom: 24 }}>
        <label
          style={{
            display: "block",
            fontWeight: 600,
            fontSize: 14,
            marginBottom: 8,
          }}
        >
          Dietary constraints
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {CONSTRAINT_OPTIONS.map((opt) => {
            const active = constraints.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleConstraint(opt.value)}
                style={{
                  padding: "8px 14px",
                  fontSize: 14,
                  border: active ? "1px solid #1a1a1a" : "1px solid #d4d4d0",
                  background: active ? "#1a1a1a" : "#fff",
                  color: active ? "#fff" : "#1a1a1a",
                  borderRadius: 999,
                  cursor: "pointer",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      <button
        onClick={onAdapt}
        disabled={loading || constraints.length === 0 || !recipe.trim()}
        style={{
          padding: "12px 24px",
          fontSize: 15,
          fontWeight: 600,
          background: "#1a1a1a",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          cursor:
            loading || constraints.length === 0 ? "default" : "pointer",
          opacity:
            loading || constraints.length === 0 || !recipe.trim() ? 0.4 : 1,
        }}
      >
        {loading ? "Adapting..." : "Adapt recipe"}
      </button>

      {error && (
        <div
          style={{
            marginTop: 20,
            padding: 14,
            background: "#fee",
            border: "1px solid #fcc",
            borderRadius: 8,
            color: "#900",
            fontSize: 14,
          }}
        >
          {error}
        </div>
      )}

      {result && (
        <section style={{ marginTop: 40 }}>
          {result.warnings.length > 0 && (
            <div
              style={{
                padding: 16,
                background: "#fff4e5",
                border: "1px solid #f5c77e",
                borderRadius: 8,
                marginBottom: 24,
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
                Warnings
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {result.unmet_constraints.length > 0 && (
            <div
              style={{
                padding: 16,
                background: "#fee",
                border: "1px solid #f5a5a5",
                borderRadius: 8,
                marginBottom: 24,
                fontSize: 14,
              }}
            >
              <strong>Could not fully meet:</strong>{" "}
              {result.unmet_constraints.join(", ")}
            </div>
          )}

          <h2 style={{ fontSize: 22, marginBottom: 12 }}>
            {result.adapted_recipe.title}
          </h2>

          <h3 style={{ fontSize: 15, marginTop: 20, marginBottom: 8 }}>Ingredients</h3>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, fontSize: 14 }}>
            {result.adapted_recipe.ingredients.map((ing, i) => (
              <li key={i}>{ing}</li>
            ))}
          </ul>

          <h3 style={{ fontSize: 15, marginTop: 20, marginBottom: 8 }}>Steps</h3>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, fontSize: 14 }}>
            {result.adapted_recipe.steps.map((step, i) => (
              <li key={i} style={{ marginBottom: 6 }}>{step}</li>
            ))}
          </ol>

          {result.changes.length > 0 && (
            <>
              <h3 style={{ fontSize: 15, marginTop: 28, marginBottom: 12 }}>
                What changed and why
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {result.changes.map((c, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 12,
                      background: "#fff",
                      border: "1px solid #e4e4e0",
                      borderRadius: 8,
                      fontSize: 13,
                    }}
                  >
                    <div style={{ marginBottom: 4 }}>
                      <strong>{c.original_ingredient}</strong>{" "}
                      <span style={{ color: "#888" }}>became</span>{" "}
                      <strong>{c.replacement}</strong>
                    </div>
                    <div style={{ color: "#555", marginBottom: 4 }}>{c.reason}</div>
                    <div style={{ color: "#888", fontSize: 12, fontFamily: "monospace" }}>
                      Source: {c.swap_id}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
