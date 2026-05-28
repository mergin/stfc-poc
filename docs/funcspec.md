# STFC POC Functional Specification

## 1. Purpose
Create an Angular 21 web app that lets users:
- Browse all Star Trek Fleet Command officers and ships.
- Mark which officers and ships they own and at what level.
- Build ship profiles by assigning officers to a selected ship and viewing resulting power.

Primary external source data:
- https://stfc.space/officers
- https://stfc.space/ships

## 2. Scope
In scope:
- Full game catalog ingestion for officers and ships.
- User-owned inventory tracking (officer/ship ownership and level).
- Ship profile builder with officer assignment and computed power summary.
- Excel-friendly data export for officers, ships, and user-owned entities.

Out of scope for this phase:
- Authentication federation/social login.
- Multiplayer or server-side sync.
- Full battle simulation parity with game server internals.

## 3. Personas
- Collector: tracks owned officers/ships and progression.
- Optimizer: builds best crewed ship profile for goals.

## 4. Core Features (FDD)

### Feature Set A: Catalog Management
- A1: View all officers.
- A2: View all ships.
- A3: Search/sort/filter officers and ships.
- A4: Highlight owned items and sort owned-first.

### Feature Set B: Ownership Tracking
- B1: Mark officer as owned/unowned.
- B2: Set officer rank/level (default minimum if unspecified).
- B3: Mark ship as owned/unowned.
- B4: Set ship tier/level (default minimum if unspecified).
- B5: Persist user inventory locally.

### Feature Set C: Ship Profile Builder
- C1: Create ship profile.
- C2: Select ship.
- C3: Assign bridge officers and below-deck officers.
- C4: Show computed ship power summary from selected ship + officers + levels.
- C5: Highlight owned officers in picker.

### Feature Set D: Data Import/Export
- D1: Export officers catalog to Excel-friendly format.
- D2: Export ships catalog to Excel-friendly format.
- D3: Export user inventory and ship profiles.

## 5. Application Sections
The app must provide at least these sections:
- Officers list
- Ships list
- Build a Ship Profile

## 6. Functional Requirements

### FR-01 Officers List
- Display all officers from source.
- Show at minimum: name, rarity, group (synergy group), division/class, faction/alignment where available.
- Provide filtering by observed source facets:
  - Name
  - Group
  - Ability effect
  - Rarity
- Owned officers are visually highlighted.
- Sorting supports owned-first mode.

### FR-02 Ships List
- Display all ships from source.
- Show at minimum: name, rarity, type, faction, grade, shipyard requirement.
- Provide filtering by observed source facets:
  - Name
  - Faction
  - Grade
  - Rarity
- Owned ships are visually highlighted.
- Sorting supports owned-first mode.

### FR-03 Ownership Defaults
- If officer level/rank is not specified, use minimum level defaults.
- If ship level/tier is not specified, use minimum level defaults.

### FR-04 Ship Profile Builder
- User creates a profile with a custom name.
- User selects exactly one ship.
- User can assign officers into ship slots:
  - Captain (bridge)
  - Additional bridge slots
  - Below-deck slots (if applicable by ship capabilities)
- Calculated profile power must update when ship/officer/level changes.
- Owned officers must be highlighted in assignment lists.

### FR-05 Data Export
- Export format must be Excel-friendly:
  - CSV UTF-8 (primary)
  - Optional XLSX
- One worksheet/file per logical entity or equivalent CSV files:
  - officers.csv
  - officer_abilities.csv
  - officer_levels.csv
  - officer_traits.csv
  - ships.csv
  - ship_abilities.csv
  - ship_levels.csv
  - user_officers.csv
  - user_ships.csv
  - ship_profiles.csv
  - ship_profile_slots.csv

### FR-06 Persistence
- Persist user-owned data and profiles locally in browser storage.
- On app startup, restore last saved state.

## 7. Data Requirements (from source structure)

### 7.1 Officer Data Fields
Observed in listing/details pages:
- id (from URL)
- name
- rarity
- group/synergy_group
- faction/allegiance (e.g., Federation)
- division/class (e.g., Science, Command, Engineering)
- captain_ability_name
- captain_ability_description
- officer_ability_name
- officer_ability_description
- below_decks_ability_name
- below_decks_ability_description
- ability_rank_bonus_by_rank (table)
- rank_progression_costs (shards, XP, laurels, badges)
- level_stats (attack, defense, health, XP)
- traits and trait-level costs
- synergy_officers with percentage bonus links

### 7.2 Ship Data Fields
Observed in listing/details pages:
- id (from URL)
- name
- rarity
- ship_type (explorer/interceptor/battleship/survey)
- faction/allegiance
- grade
- shipyard_level_requirement
- base_xp
- max_tier
- active_ability_name
- active_ability_description
- ship_abilities (name, description, level-bonus table)
- tiering/build cost tables (materials/resources)
- level progression and stat tables
- component and refit related datasets when available

### 7.3 User Data Fields
- owned_officer: officer_id, owned_flag, rank, level
- owned_ship: ship_id, owned_flag, tier, level
- ship_profile:
  - profile_id
  - profile_name
  - ship_id
  - selected_ship_level/tier
  - slot assignments (captain/bridge/below-deck)
  - computed_power_snapshot

## 8. Excel-Friendly Normalized Data Model

### Officers
- officers(id, name, rarity, group_name, faction, division)
- officer_abilities(id, officer_id, ability_type, name, description)
- officer_ability_bonuses(id, officer_ability_id, rank_or_level, bonus_value)
- officer_levels(id, officer_id, level, attack, defense, health, xp)
- officer_rank_costs(id, officer_id, rank, max_level, shards, officer_xp, laurels, badges)
- officer_traits(id, officer_id, trait_name, trait_level, cost)
- officer_synergies(id, officer_id, synergy_officer_id, bonus_percent)

### Ships
- ships(id, name, rarity, type, faction, grade, shipyard_requirement, base_xp, max_tier)
- ship_abilities(id, ship_id, ability_type, name, description)
- ship_ability_bonuses(id, ship_ability_id, level, bonus_value)
- ship_levels(id, ship_id, tier, level, hull, shield, attack, defense, cargo, warp, impulse, power)
- ship_costs(id, ship_id, cost_type, tier, material_name, amount)
- ship_components(id, ship_id, component_name, tier, level, value)

### User Inventory and Profiles
- user_officers(id, officer_id, owned, rank, level)
- user_ships(id, ship_id, owned, tier, level)
- ship_profiles(id, name, ship_id, tier, level, computed_power)
- ship_profile_slots(id, profile_id, slot_type, slot_index, officer_id)

## 9. Non-Functional Requirements
- Responsive desktop/mobile UI.
- Sorting/filtering performance: sub-second interactions for full catalog.
- Data quality validation on ingestion.
- Full unit test coverage target for implemented business logic and UI state.

## 10. Acceptance Criteria
- User can browse all officers and ships in separate sections.
- Owned items are highlighted and sortable to top.
- User can set ownership and levels; defaults apply if unspecified.
- User can build at least one ship profile and assign officers.
- App displays computed ship profile power summary.
- Export files open in Excel with sortable columns.
