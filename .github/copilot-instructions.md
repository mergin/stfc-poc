# STFC POC Copilot Instructions

## Project Context
- This repository is an Angular 21 STFC proof of concept.
- Primary source data is derived from:
  - https://stfc.space/officers
  - https://stfc.space/ships
- Functional and technical specs are in:
  - docs/funcspec.md
  - docs/techspec.md

## Development Approach
- Follow Feature-Driven Development (FDD).
- Keep code organized by feature in `src/app/features`.
- Keep shared and cross-feature logic in `src/app/core` and `src/app/shared`.

## Angular and TypeScript Standards
- Use standalone Angular components and strict TypeScript.
- Use signals and computed values for local/feature state.
- Prefer immutable updates.
- Avoid `any`; use precise interfaces/types.
- Keep components focused and small.
- Use lazy loading for feature routes.
- Document exported classes, public methods, and non-trivial functions with JSDoc.
- Keep JSDoc focused on intent, behavior, inputs, outputs, and constraints.
- Do not duplicate TypeScript type information in JSDoc tags unless there is a non-obvious semantic note.

## Domain Rules
- App sections required: Officers list, Ships list, Build a Ship Profile.
- Owned officers and ships must be highlighted and sorted first.
- If user level/tier is unspecified, default to minimum level/tier.
- Ship profile power must be deterministic from current selected inputs.

## Data Model and Export Rules
- Keep models normalized and Excel-friendly.
- Ensure exports can be sorted and filtered in Excel.
- Use stable column names and consistent scalar formats.

## Testing Requirements
- Add/update unit tests for every behavior change.
- Maintain full test coverage in the implemented feature scope.
- Husky pre-commit hooks must be used to enforce local quality gates before commits.
- Prioritize tests for:
  - owned-first sorting
  - default level/tier fallback
  - power calculation
  - data mapping and persistence

## Non-Goals
- Do not add external services/auth unless explicitly requested.
- Do not include copyrighted game assets unless licensing is clear.
