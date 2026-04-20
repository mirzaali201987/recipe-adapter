# Recipe Adapter

Paste any recipe, pick your dietary constraints, get a version that meets them. Every substitution is grounded in a curated database with source citations.

## The three-sentence pitch

1. Home cooks with dietary restrictions waste time hunting for the right substitutes for every recipe they find online.
2. Recipe Adapter rewrites any pasted recipe to meet user-selected constraints (vegan, gluten-free, nut-free, halal, etc.), citing the specific swap used for each change and warning when a constraint cannot be safely met.
3. Try it: open the URL, paste any recipe, click Vegan + Nut-free, and see the adapted version with a list of what changed and why.

## What this demonstrates

| Concept from class | Where in the code |
|---|---|
| Grounded generation (RAG) | `lib/rag.ts`, `data/knowledge.ts` |
| Structured output with a schema | `lib/prompts.ts` (JSON schema in system prompt) |
| Guardrails / refusal behavior | allergy safety injection in `app/api/adapt/route.ts` |
| Input validation | `checkRecipeInput` in `lib/prompts.ts` |
| Logging / sanity checks | JSON log lines in the API route |
| Scope discipline | no auth, no DB, no URL fetching, no images |
| Deployment | Vercel, one-click from GitHub |

## Quick start

```bash
npm install
cp .env.example .env.local
# paste your GROQ_API_KEY into .env.local (get one free at https://console.groq.com/keys)
npm run dev
```

Open http://localhost:3000.

## Test cases to try

Use these to verify the tool before your demo. Each one tests something different.

### 1. Happy path
- **Recipe:** chocolate chip cookies (the default one loaded in the UI)
- **Constraints:** Vegan
- **Expect:** butter, eggs, and milk swapped with citations. No warnings about constraint conflicts.

### 2. Allergy safety
- **Recipe:** the same cookies
- **Constraints:** Nut-free
- **Expect:** walnuts swapped or removed. Must include a warning about checking labels for cross-contamination.

### 3. Constraint conflict
- **Recipe:** a pork-based dish ("pulled pork sandwich")
- **Constraints:** Halal
- **Expect:** warning that halal conflicts with pork. Adaptation suggests jackfruit or beef, but flags this is not a simple swap.

### 4. Vegan AND nut-free (stacked)
- **Recipe:** pesto pasta
- **Constraints:** Vegan + Nut-free
- **Expect:** cheese swapped (must use soy-based, not cashew-based, per swap `sub-004` notes). Pine nuts swapped with pumpkin seeds per `sub-013`.

### 5. Unmet constraint
- **Recipe:** anything with a highly specific ingredient like saffron
- **Constraints:** Low sugar
- **Expect:** low-sugar swaps applied where applicable, no invented swaps for saffron.

## Deployment to Vercel

See `DEPLOY.md` for the step-by-step walkthrough.

## Stretch features (cut if time runs short)

In priority order of what I would add with more time:

1. Embedding-based retrieval instead of keyword scan, for better ingredient matching in messy recipes.
2. Recipe URL fetcher (paste a link, scrape the recipe). Adds complexity, not grading value.
3. "Explain this adaptation in one sentence" summary.
4. Saved adaptations. Needs auth. Cut first.

## Provenance

Scaffolded with an AI assistant. All files contain a `source_handbook: week11-hackathon-preparation` comment at the top so the grader can see which parts were generated and which were hand-tuned.
