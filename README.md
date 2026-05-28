# STFC POC

Angular 21 proof-of-concept application for Star Trek Fleet Command (STFC) that lets users:

- Browse officers and ships.
- Track owned officers and ships with levels.
- Build and save ship profiles.
- Export normalized, Excel-friendly CSV datasets.

Primary source references:

- https://stfc.space/officers
- https://stfc.space/ships

Project specifications:

- Functional specification: `docs/funcspec.md`
- Technical specification: `docs/techspec.md`
- Copilot project instructions: `.github/copilot-instructions.md`

## Current Feature Scope

- Officers list with owned-first highlighting and level controls.
- Ships list with owned-first highlighting and level controls.
- Ship profile builder with:
	- ship selection
	- bridge officer assignment
	- deterministic computed power
	- local save/load/delete profile workflow
- CSV export button in the app shell for required export files:
	- `officers.csv`
	- `officer_abilities.csv`
	- `officer_levels.csv`
	- `officer_traits.csv`
	- `ships.csv`
	- `ship_abilities.csv`
	- `ship_levels.csv`
	- `user_officers.csv`
	- `user_ships.csv`
	- `ship_profiles.csv`
	- `ship_profile_slots.csv`

## Tech Stack

- Angular 21 standalone API
- TypeScript strict mode
- SCSS
- Angular unit-test builder with Vitest coverage
- localStorage persistence (phase 1)

## Project Structure

```text
src/app/
	core/
		data/
		models/
		services/
	features/
		officers/
		ships/
		ship-profile-builder/
	shared/
		utils/
```

## Prerequisites

- Node.js 20+
- npm 11+

## Getting Started

Install dependencies:

```bash
npm install
```

Start local development server:

```bash
npm start
```

Open:

- http://localhost:4200

## Scripts

- `npm start`: run dev server.
- `npm run build`: production build.
- `npm run watch`: development build in watch mode.
- `npm test`: test runner in interactive mode.
- `npm run test:ci`: run tests once with coverage.
- `npm run precommit:verify`: local pre-commit verification command.
- `npm run prepare`: installs Husky hooks.

## Testing and Coverage

Run full test and coverage gate:

```bash
npm run test:ci
```

Current policy:

- 100% statements
- 100% branches
- 100% functions
- 100% lines

## Husky Pre-commit

This repository uses Husky and requires pre-commit checks.

- Hook file: `.husky/pre-commit`
- Gate command: `npm run precommit:verify`

When committing, Husky runs the verification command before allowing the commit.

If hooks are missing after cloning, run:

```bash
npm run prepare
```

## Persistence Model (Phase 1)

Local storage keys:

- `stfc.user.officers`
- `stfc.user.ships`
- `stfc.ship.profiles`

Behavior:

- Missing levels default to minimum level 1.
- Stored profile data is normalized and invalid payloads are safely ignored.

## Documentation Standard

Code is expected to include focused JSDoc comments for:

- exported classes
- public methods
- non-trivial functions

JSDoc should describe intent and behavior, not restate TypeScript type information.

## Notes

- This POC uses seeded sample data in `src/app/core/data/stfc.seed.ts`.
- Full ingestion/scraping pipeline from source sites is planned as a later phase.
