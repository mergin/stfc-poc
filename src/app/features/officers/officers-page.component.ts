import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { OFFICERS } from '../../core/data/stfc.seed';
import { InventoryService } from '../../core/services/inventory.service';
import { byOwnedThenName } from '../../shared/utils/owned-first.util';

@Component({
  selector: 'app-officers-page',
  templateUrl: './officers-page.component.html',
  styleUrl: './officers-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OfficersPageComponent {
  private readonly inventory = inject(InventoryService);

  readonly officers = computed(() =>
    byOwnedThenName(OFFICERS, (officer) => this.inventory.isOfficerOwned(officer.id))
  );

  isOwned(officerId: number): boolean {
    return this.inventory.isOfficerOwned(officerId);
  }

  level(officerId: number): number {
    return this.inventory.officerLevel(officerId);
  }

  onOwnedChange(officerId: number, checked: boolean): void {
    this.inventory.setOfficerOwned(officerId, checked);
  }

  onLevelChange(officerId: number, value: string): void {
    this.inventory.setOfficerLevel(officerId, Number(value));
  }
}
