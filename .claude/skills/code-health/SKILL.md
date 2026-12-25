---
name: code-health
description: Keeping code healthy by the measures CodeScene and SonarQube use - cognitive complexity (max 15 per function), function size, nesting, duplication, argument counts, primitive obsession, low cohesion, plus Sonar's reliability and security rules. Use when writing or refactoring functions, reviewing code, or when Biome's complexity rule fires.
---

# Code health

Code is read far more than written. These limits keep it cheap to change; Biome enforces the first, reviews enforce the rest.

## Cognitive complexity ≤ 15 per function

Sonar's metric (also Biome's `noExcessiveCognitiveComplexity`): +1 for each `if`/`else if`/`else`, ternary, `switch`, loop, `catch`, `&&`/`||` sequence change, recursion and jump to a label, **plus 1 per level of nesting** for the structures inside others.

To bring it down, in this order:

1. **Guard clauses / early returns** instead of nested `if`s.
2. **Extract named helpers** for each idea ("isEligible", "formatRow"); a good name removes a comment.
3. **Lookup tables** (`Record<Kind, Handler>`) instead of long `switch` / `if` chains.
4. **Split loops**: one that filters, one that maps, instead of one doing everything.
5. **Extract components** in UI code when JSX branches pile up.

Never suppress the rule to pass; restructure.

## CodeScene's code-health signals

- **Large method**: aim for functions under ~40 lines; over ~70 is a refactor.
- **Deep nesting**: at most 2–3 levels ("bumpy road" = several nested chunks in one function → split it).
- **Complex conditionals**: name them (`const canEdit = isOwner && !locked`).
- **Many arguments**: more than 4 → pass an options object or a type.
- **Primitive obsession**: give ids, money, dates their own types or branded types.
- **Duplication**: the same logic in 3 places → extract it; similar-looking tests are fine.
- **Low cohesion / god files**: a module does one thing; over ~400 lines, look for the seams.
- **Hotspots**: code that changes often deserves the cleanest structure; refactor where you're working ("boy-scout rule"), in a separate `refactor:` commit.

## Sonar's reliability and security habits

- Handle every promise (`await`, or `void` with a reason); no empty `catch`.
- No hard-coded secrets, tokens or passwords; read them from the environment and validate at startup.
- Validate all external input (request bodies, URLs, env) at the boundary, e.g. with a schema.
- No `any`, no non-null `!` to silence the compiler; narrow types instead.
- Prefer `const`, immutable data and pure functions; keep side effects at the edges.
- Remove dead code and commented-out code; git remembers.
- Escape output; never build HTML, SQL or shell commands by string concatenation.

## Before you call it done

The `check`, `typecheck`, test and build scripts all pass, and no function you touched got harder to read.
