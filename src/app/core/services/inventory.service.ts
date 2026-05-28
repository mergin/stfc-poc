import { computed, Injectable, signal } from '@angular/core';
import { OwnedOfficer, OwnedShip, ShipProfile } from '../models/stfc.models';

const OFFICERS_STORAGE_KEY = 'stfc.user.officers';
const SHIPS_STORAGE_KEY = 'stfc.user.ships';
const PROFILES_STORAGE_KEY = 'stfc.ship.profiles';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly ownedOfficersState = signal<Record<number, OwnedOfficer>>(this.readOfficers());
  private readonly ownedShipsState = signal<Record<number, OwnedShip>>(this.readShips());
  private readonly shipProfilesState = signal<Record<string, ShipProfile>>(this.readProfiles());

  readonly ownedOfficers = computed(() => this.ownedOfficersState());
  readonly ownedShips = computed(() => this.ownedShipsState());
  readonly shipProfiles = computed(() =>
    Object.values(this.shipProfilesState()).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
  );

  isOfficerOwned(officerId: number): boolean {
    return this.ownedOfficersState()[officerId] !== undefined;
  }

  isShipOwned(shipId: number): boolean {
    return this.ownedShipsState()[shipId] !== undefined;
  }

  officerLevel(officerId: number): number {
    return this.ownedOfficersState()[officerId]?.level ?? 1;
  }

  shipLevel(shipId: number): number {
    return this.ownedShipsState()[shipId]?.level ?? 1;
  }

  setOfficerOwned(officerId: number, owned: boolean): void {
    this.ownedOfficersState.update((current) => {
      const next = { ...current };
      if (owned) {
        next[officerId] = next[officerId] ?? { officerId, level: 1 };
      } else {
        delete next[officerId];
      }
      this.write(OFFICERS_STORAGE_KEY, next);
      return next;
    });
  }

  setShipOwned(shipId: number, owned: boolean): void {
    this.ownedShipsState.update((current) => {
      const next = { ...current };
      if (owned) {
        next[shipId] = next[shipId] ?? { shipId, level: 1 };
      } else {
        delete next[shipId];
      }
      this.write(SHIPS_STORAGE_KEY, next);
      return next;
    });
  }

  setOfficerLevel(officerId: number, level: number): void {
    const normalizedLevel = Math.max(1, Math.floor(level || 1));
    this.ownedOfficersState.update((current) => {
      const next = { ...current };
      next[officerId] = { officerId, level: normalizedLevel };
      this.write(OFFICERS_STORAGE_KEY, next);
      return next;
    });
  }

  setShipLevel(shipId: number, level: number): void {
    const normalizedLevel = Math.max(1, Math.floor(level || 1));
    this.ownedShipsState.update((current) => {
      const next = { ...current };
      next[shipId] = { shipId, level: normalizedLevel };
      this.write(SHIPS_STORAGE_KEY, next);
      return next;
    });
  }

  computeShipProfilePower(shipBasePower: number, officerIds: readonly number[]): number {
    const officersPower = officerIds
      .filter((id) => id > 0)
      .map((id) => this.officerLevel(id) * 1000)
      .reduce((sum, item) => sum + item, 0);

    return shipBasePower + officersPower;
  }

  /**
   * Creates or updates a ship profile and persists it to local storage.
   */
  upsertShipProfile(profile: ShipProfile): void {
    const normalized: ShipProfile = {
      ...profile,
      name: profile.name.trim() || 'Unnamed Profile',
      bridgeOfficerIds: (profile.bridgeOfficerIds ?? []).map((id) => Math.max(0, Math.floor(id || 0)))
    };

    this.shipProfilesState.update((current) => {
      const next = {
        ...current,
        [normalized.id]: normalized
      };
      this.write(PROFILES_STORAGE_KEY, Object.values(next));
      return next;
    });
  }

  /**
   * Removes an existing ship profile if it exists.
   */
  deleteShipProfile(profileId: string): void {
    this.shipProfilesState.update((current) => {
      const next = { ...current };
      delete next[profileId];
      this.write(PROFILES_STORAGE_KEY, Object.values(next));
      return next;
    });
  }

  /**
   * Returns a persisted profile by id.
   */
  getShipProfile(profileId: string): ShipProfile | undefined {
    return this.shipProfilesState()[profileId];
  }

  private readOfficers(): Record<number, OwnedOfficer> {
    return this.read<Record<number, OwnedOfficer>>(OFFICERS_STORAGE_KEY);
  }

  private readShips(): Record<number, OwnedShip> {
    return this.read<Record<number, OwnedShip>>(SHIPS_STORAGE_KEY);
  }

  private readProfiles(): Record<string, ShipProfile> {
    const list = this.readArray<ShipProfile>(PROFILES_STORAGE_KEY);

    return list.reduce<Record<string, ShipProfile>>((acc, profile) => {
      if (!profile || typeof profile.id !== 'string' || profile.id.length === 0) {
        return acc;
      }

      acc[profile.id] = {
        id: profile.id,
        name: typeof profile.name === 'string' ? profile.name : '',
        shipId: Number(profile.shipId) || 0,
        bridgeOfficerIds: Array.isArray(profile.bridgeOfficerIds) ? profile.bridgeOfficerIds.map((id) => Number(id) || 0) : []
      };

      return acc;
    }, {});
  }

  private readArray<T>(key: string): T[] {
    try {
      const text = globalThis.localStorage?.getItem(key);
      if (!text) {
        return [];
      }

      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  private read<T>(key: string): T {
    try {
      const text = globalThis.localStorage?.getItem(key);
      if (!text) {
        return {} as T;
      }
      return JSON.parse(text) as T;
    } catch {
      return {} as T;
    }
  }

  private write(key: string, value: unknown): void {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage failures in private mode or restricted environments.
    }
  }
}
