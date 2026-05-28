import { ChangeDetectionStrategy, Component, computed, signal, inject } from '@angular/core';
import { OFFICERS, SHIPS } from '../../core/data/stfc.seed';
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

  readonly selectedShipId = signal<number>(SHIPS[0]?.id ?? 0);
  readonly captainId = signal<number>(0);
  readonly officer1Id = signal<number>(0);
  readonly officer2Id = signal<number>(0);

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
