import { TestBed } from '@angular/core/testing';
import { InventoryService } from './inventory.service';
import { vi } from 'vitest';

describe('InventoryService', () => {
  let service: InventoryService;

  beforeEach(() => {
    globalThis.localStorage.clear();

    TestBed.configureTestingModule({});
    service = TestBed.inject(InventoryService);
  });

  it('defaults level to 1 when item is not owned', () => {
    expect(service.officerLevel(1)).toBe(1);
    expect(service.shipLevel(2)).toBe(1);
  });

  it('sets and removes ownership flags', () => {
    service.setOfficerOwned(10, true);
    service.setShipOwned(20, true);

    expect(service.isOfficerOwned(10)).toBe(true);
    expect(service.isShipOwned(20)).toBe(true);

    service.setOfficerOwned(10, false);
    service.setShipOwned(20, false);

    expect(service.isOfficerOwned(10)).toBe(false);
    expect(service.isShipOwned(20)).toBe(false);
  });

  it('normalizes invalid levels to minimum level', () => {
    service.setOfficerLevel(30, 0);
    service.setShipLevel(40, -2);

    expect(service.officerLevel(30)).toBe(1);
    expect(service.shipLevel(40)).toBe(1);
  });

  it('computes profile power from ship base and officer levels', () => {
    service.setOfficerLevel(1, 5);
    service.setOfficerLevel(2, 3);

    const power = service.computeShipProfilePower(1000, [1, 2, 0]);

    expect(power).toBe(9000);
  });

  it('normalizes ship level by flooring decimals', () => {
    service.setShipLevel(101, 7.9);

    expect(service.shipLevel(101)).toBe(7);
  });

  it('defaults ship level to minimum when level is zero', () => {
    service.setShipLevel(102, 0);

    expect(service.shipLevel(102)).toBe(1);
  });

  it('returns base power when no officers are assigned', () => {
    const power = service.computeShipProfilePower(2500, []);

    expect(power).toBe(2500);
  });

  it('recovers from invalid JSON in storage', () => {
    globalThis.localStorage.setItem('stfc.user.officers', '{');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const freshService = TestBed.inject(InventoryService);

    expect(freshService.isOfficerOwned(999)).toBe(false);
    expect(freshService.officerLevel(999)).toBe(1);
  });

  it('exposes computed snapshots for owned entities', () => {
    service.setOfficerLevel(50, 4);
    service.setShipLevel(60, 6);

    expect(service.ownedOfficers()[50]).toEqual({ officerId: 50, level: 4 });
    expect(service.ownedShips()[60]).toEqual({ shipId: 60, level: 6 });
  });

  it('ignores localStorage write errors', () => {
    const setItemSpy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('storage blocked');
      });

    expect(() => service.setOfficerOwned(1, true)).not.toThrow();

    setItemSpy.mockRestore();
  });
});
