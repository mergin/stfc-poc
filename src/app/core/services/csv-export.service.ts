import { Injectable, inject } from '@angular/core';
import { OFFICERS, SHIPS } from '../data/stfc.seed';
import { ShipProfile } from '../models/stfc.models';
import { InventoryService } from './inventory.service';

interface CsvFile {
  filename: string;
  content: string;
}

/**
 * Produces Excel-friendly UTF-8 CSV exports for catalog and user data.
 */
@Injectable({ providedIn: 'root' })
export class CsvExportService {
  private readonly inventory = inject(InventoryService);
  private readonly profilesStorageKey = 'stfc.ship.profiles';

  /**
   * Builds all export files required by the functional specification.
   */
  buildExportFiles(): readonly CsvFile[] {
    const userOfficers = Object.values(this.inventory.ownedOfficers()).sort(
      (a, b) => a.officerId - b.officerId
    );
    const userShips = Object.values(this.inventory.ownedShips()).sort((a, b) => a.shipId - b.shipId);
    const profiles = this.readProfiles();
    const profileSlots = profiles.flatMap((profile) =>
      (profile.bridgeOfficerIds ?? [])
        .filter((officerId) => officerId > 0)
        .map((officerId, slotIndex) => ({
          id: `${profile.id}-${slotIndex + 1}`,
          profile_id: profile.id,
          slot_type: slotIndex === 0 ? 'captain' : 'bridge',
          slot_index: slotIndex,
          officer_id: officerId
        }))
    );

    return [
      {
        filename: 'officers.csv',
        content: this.toCsv(
          ['id', 'name', 'rarity', 'group_name', 'faction', 'division'],
          OFFICERS.map((officer) => [
            officer.id,
            officer.name,
            officer.rarity,
            officer.group,
            officer.faction,
            officer.division
          ])
        )
      },
      {
        filename: 'officer_abilities.csv',
        content: this.toCsv(['id', 'officer_id', 'ability_type', 'name', 'description'], [])
      },
      {
        filename: 'officer_levels.csv',
        content: this.toCsv(['id', 'officer_id', 'level', 'attack', 'defense', 'health', 'xp'], [])
      },
      {
        filename: 'officer_traits.csv',
        content: this.toCsv(['id', 'officer_id', 'trait_name', 'trait_level', 'cost'], [])
      },
      {
        filename: 'ships.csv',
        content: this.toCsv(
          ['id', 'name', 'rarity', 'type', 'faction', 'grade', 'shipyard_requirement', 'base_power'],
          SHIPS.map((ship) => [
            ship.id,
            ship.name,
            ship.rarity,
            ship.type,
            ship.faction,
            ship.grade,
            ship.shipyardLevel,
            ship.basePower
          ])
        )
      },
      {
        filename: 'ship_abilities.csv',
        content: this.toCsv(['id', 'ship_id', 'ability_type', 'name', 'description'], [])
      },
      {
        filename: 'ship_levels.csv',
        content: this.toCsv(
          ['id', 'ship_id', 'tier', 'level', 'hull', 'shield', 'attack', 'defense', 'cargo', 'warp', 'impulse', 'power'],
          SHIPS.map((ship) => [
            `${ship.id}-1`,
            ship.id,
            1,
            1,
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            ship.basePower
          ])
        )
      },
      {
        filename: 'user_officers.csv',
        content: this.toCsv(
          ['id', 'officer_id', 'owned', 'rank', 'level'],
          userOfficers.map((item) => [item.officerId, item.officerId, true, 1, item.level])
        )
      },
      {
        filename: 'user_ships.csv',
        content: this.toCsv(
          ['id', 'ship_id', 'owned', 'tier', 'level'],
          userShips.map((item) => [item.shipId, item.shipId, true, 1, item.level])
        )
      },
      {
        filename: 'ship_profiles.csv',
        content: this.toCsv(
          ['id', 'name', 'ship_id', 'tier', 'level', 'computed_power'],
          profiles.map((profile) => [
            profile.id,
            profile.name,
            profile.shipId,
            1,
            1,
            this.profilePower(profile)
          ])
        )
      },
      {
        filename: 'ship_profile_slots.csv',
        content: this.toCsv(
          ['id', 'profile_id', 'slot_type', 'slot_index', 'officer_id'],
          profileSlots.map((slot) => [
            slot.id,
            slot.profile_id,
            slot.slot_type,
            slot.slot_index,
            slot.officer_id
          ])
        )
      }
    ];
  }

  /**
   * Downloads every CSV file as an individual UTF-8 file.
   */
  downloadAllCsv(): void {
    const files = this.buildExportFiles();

    for (const file of files) {
      const blob = new Blob([`\uFEFF${file.content}`], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = globalThis.document.createElement('a');
      anchor.href = url;
      anchor.download = file.filename;
      anchor.click();
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Converts a table definition into an RFC 4180 friendly CSV string.
   */
  private toCsv(headers: readonly string[], rows: ReadonlyArray<ReadonlyArray<unknown>>): string {
    const header = headers.map((item) => this.escape(item)).join(',');
    const lines = rows.map((row) => row.map((cell) => this.escape(cell)).join(','));
    return [header, ...lines].join('\n');
  }

  /**
   * Escapes a CSV cell and preserves empty values as empty strings.
   */
  private escape(value: unknown): string {
    const text = value === null || value === undefined ? '' : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  }

  /**
   * Reads persisted ship profiles while tolerating missing or malformed storage.
   */
  private readProfiles(): ShipProfile[] {
    try {
      const raw = globalThis.localStorage.getItem(this.profilesStorageKey);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ShipProfile[]) : [];
    } catch {
      return [];
    }
  }

  /**
   * Computes profile power from persisted ship and assigned bridge officers.
   */
  private profilePower(profile: ShipProfile): number {
    const ship = SHIPS.find((item) => item.id === profile.shipId);
    if (!ship) {
      return 0;
    }

    return this.inventory.computeShipProfilePower(ship.basePower, profile.bridgeOfficerIds ?? []);
  }
}