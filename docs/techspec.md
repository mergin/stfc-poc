# STFC POC Technical Specification

## 1. Technical Stack
- Framework: Angular 21 (standalone API)
- Language: TypeScript (strict)
- Styling: SCSS
- Unit tests: Vitest (Angular test setup)
- Local persistence: localStorage (phase 1)
- Data interchange: JSON + CSV export

## 2. Architecture
Feature-Driven Development package layout:

src/app/
- core/
  - models/
  - services/
  - storage/
  - data-source/
- features/
  - officers/
  - ships/
  - ship-profile-builder/
- shared/
  - ui/
  - pipes/
  - utils/

## 3. Feature Modules (standalone)
- Officers feature:
  - Officers page component
  - Officers filter/sort component
  - Officer repository service
- Ships feature:
  - Ships page component
  - Ships filter/sort component
  - Ship repository service
- Ship Profile Builder feature:
  - Profile list component
  - Profile editor component
  - Assignment panel component
  - Power calculator service

## 4. Routing
- /officers
- /ships
- /build
- / redirects to /officers

All feature routes should be lazy loaded.

## 5. Data Contracts
Use normalized interfaces aligned with funcspec tables.

Core interfaces:
- Officer
- OfficerAbility
- OfficerLevelStat
- OfficerTrait
- Ship
- ShipAbility
- ShipLevelStat
- UserOfficer
- UserShip
- ShipProfile
- ShipProfileSlot

## 6. Data Ingestion Strategy
Phase 1:
- Maintain curated snapshot JSON files generated from stfc.space structure.
- Data source adapters convert raw source fields to normalized app models.

Phase 2:
- Add ingestion script pipeline (Node) that scrapes/parses source pages and updates snapshots.

Validation:
- Schema validation for required fields and numeric ranges.

## 7. State Management
- Use Angular signals for local and feature state.
- Core store services expose read-only computed signals.
- Derived lists:
  - owned-first sorted officers
  - owned-first sorted ships
  - filtered collections per section

## 8. Power Calculation
Initial POC formula:
- Base ship power from ship level/tier record.
- Add officer stat contributions from assigned officer level stats.
- Apply ability scalar modifiers from selected officer/ship abilities.

Output:
- Numeric score (computed_power)
- Breakdown rows for explainability in UI and export.

## 9. Persistence
Storage keys:
- stfc.user.officers
- stfc.user.ships
- stfc.ship.profiles

Persistence rules:
- Serialize on write with version field.
- Migrate old versions on read.

## 10. Testing Strategy
Goal: full unit test coverage for implemented scope.

Must cover:
- Model mapping/adapters.
- Filter/sort utilities (including owned-first behavior).
- Default level logic when unspecified.
- Power calculator deterministic scenarios.
- Persistence service read/write/migrate behavior.
- Feature component rendering and interactions.

CI gate:
- test command with coverage threshold at 100% lines/branches/functions/statements for app code in implemented modules.
- Husky pre-commit hook must run local verification before allowing a commit.

## 11. Performance and UX
- Use track-by strategies on large lists.
- Debounced text filtering.
- Virtualization optional if catalog size affects rendering.
- Mobile-first responsive layout.

## 12. Security and Licensing Notes
- Store only non-sensitive local user data.
- Keep source attribution to stfc.space in about/help section.
- Do not redistribute copyrighted assets (images/logos) unless explicitly permitted.

## 13. Documentation Standards
- Code must be properly documented with JSDoc for exported classes, public methods, and non-trivial functions.
- JSDoc comments should explain behavior, decisions, side effects, and invariants.
- Do not repeat TypeScript type declarations in JSDoc, since type information is already provided by TypeScript.
