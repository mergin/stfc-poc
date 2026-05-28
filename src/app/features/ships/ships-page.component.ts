import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SHIPS } from '../../core/data/stfc.seed';
import { InventoryService } from '../../core/services/inventory.service';
import { byOwnedThenName } from '../../shared/utils/owned-first.util';

@Component({
  selector: 'app-ships-page',
  templateUrl: './ships-page.component.html',
  styleUrl: './ships-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShipsPageComponent {
  private readonly inventory = inject(InventoryService);

  readonly ships = computed(() =>
    byOwnedThenName(SHIPS, (ship) => this.inventory.isShipOwned(ship.id))
  );

  isOwned(shipId: number): boolean {
    return this.inventory.isShipOwned(shipId);
  }

  level(shipId: number): number {
    return this.inventory.shipLevel(shipId);
  }

  onOwnedChange(shipId: number, checked: boolean): void {
    this.inventory.setShipOwned(shipId, checked);
  }

  onLevelChange(shipId: number, value: string): void {
    this.inventory.setShipLevel(shipId, Number(value));
  }
}
