import { ChangeDetectionStrategy, Component, computed, signal, inject } from '@angular/core';
import { OFFICERS, SHIPS } from '../../core/data/stfc.seed';
import { ShipProfile } from '../../core/models/stfc.models';
import { InventoryService } from '../../core/services/inventory.service';

@Component({
  selector: 'app-ship-profile-builder-page',
  templateUrl: './ship-profile-builder-page.component.html',
  styleUrl: './ship-profile-builder-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShipProfileBuilderPageComponent {
  private readonly inventory = inject(InventoryService);

  readonly ships = SHIPS;
  readonly officers = OFFICERS;
  readonly profiles = this.inventory.shipProfiles;

  readonly selectedShipId = signal<number>(SHIPS[0]?.id ?? 0);
  readonly captainId = signal<number>(0);
  readonly officer1Id = signal<number>(0);
  readonly officer2Id = signal<number>(0);
  readonly profileName = signal<string>('');
  readonly selectedProfileId = signal<string>('');

  readonly selectedShip = computed(() =>
    this.ships.find((ship) => ship.id === this.selectedShipId()) ?? this.ships[0]
  );

  readonly computedPower = computed(() => {
    const ship = this.selectedShip();
    if (!ship) {
      return 0;
    }

    return this.inventory.computeShipProfilePower(ship.basePower, [
      this.captainId(),
      this.officer1Id(),
      this.officer2Id()
    ]);
  });

  /**
   * Persists the currently selected ship and officer arrangement as a profile.
   */
  saveProfile(): void {
    const ship = this.selectedShip();
    if (!ship) {
      return;
    }

    const profileId = this.selectedProfileId() || `profile-${Date.now()}`;
    const profile: ShipProfile = {
      id: profileId,
      name: this.profileName().trim(),
      shipId: ship.id,
      bridgeOfficerIds: [this.captainId(), this.officer1Id(), this.officer2Id()]
    };

    this.inventory.upsertShipProfile(profile);
    this.selectedProfileId.set(profileId);
    this.profileName.set(profile.name.trim() || 'Unnamed Profile');
  }

  /**
   * Loads a persisted profile into the editor controls.
   */
  loadProfile(profileId: string): void {
    const profile = this.inventory.getShipProfile(profileId);
    if (!profile) {
      return;
    }

    this.selectedProfileId.set(profile.id);
    this.profileName.set(profile.name);
    this.selectedShipId.set(profile.shipId);
    this.captainId.set(profile.bridgeOfficerIds[0] ?? 0);
    this.officer1Id.set(profile.bridgeOfficerIds[1] ?? 0);
    this.officer2Id.set(profile.bridgeOfficerIds[2] ?? 0);
  }

  /**
   * Deletes a saved profile and clears the editor selection when needed.
   */
  deleteProfile(profileId: string): void {
    this.inventory.deleteShipProfile(profileId);

    if (this.selectedProfileId() === profileId) {
      this.newProfile();
    }
  }

  /**
   * Clears profile selection and starts a fresh draft.
   */
  newProfile(): void {
    this.selectedProfileId.set('');
    this.profileName.set('');
  }

  onProfileNameChange(value: string): void {
    this.profileName.set(value);
  }

  isOwnedOfficer(officerId: number): boolean {
    return this.inventory.isOfficerOwned(officerId);
  }

  onShipChange(value: string): void {
    this.selectedShipId.set(Number(value));
  }

  onCaptainChange(value: string): void {
    this.captainId.set(Number(value));
  }

  onOfficer1Change(value: string): void {
    this.officer1Id.set(Number(value));
  }

  onOfficer2Change(value: string): void {
    this.officer2Id.set(Number(value));
  }
}
