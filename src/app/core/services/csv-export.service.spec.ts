import { TestBed } from '@angular/core/testing';
import { CsvExportService } from './csv-export.service';
import { InventoryService } from './inventory.service';
import { vi } from 'vitest';

describe('CsvExportService', () => {
  let service: CsvExportService;
  let inventory: InventoryService;

  beforeEach(() => {
    globalThis.localStorage.clear();

    TestBed.configureTestingModule({});
    service = TestBed.inject(CsvExportService);
    inventory = TestBed.inject(InventoryService);
  });

  it('builds the required csv export set', () => {
    const files = service.buildExportFiles();
    const names = files.map((file) => file.filename);

    expect(names).toEqual([
      'officers.csv',
      'officer_abilities.csv',
      'officer_levels.csv',
      'officer_traits.csv',
      'ships.csv',
      'ship_abilities.csv',
      'ship_levels.csv',
      'user_officers.csv',
      'user_ships.csv',
      'ship_profiles.csv',
      'ship_profile_slots.csv'
    ]);
  });

  it('exports user inventory records and escaped csv cells', () => {
    inventory.setOfficerLevel(743931698, 5);
    inventory.setShipLevel(3046584086, 3);
    inventory.setShipLevel(910099595, 9);

    const files = service.buildExportFiles();
    const officersCsv = files.find((file) => file.filename === 'officers.csv')?.content ?? '';
    const userOfficersCsv = files.find((file) => file.filename === 'user_officers.csv')?.content ?? '';
    const userShipsCsv = files.find((file) => file.filename === 'user_ships.csv')?.content ?? '';

    expect(officersCsv).toContain('"Airiam"');
    expect(officersCsv).toContain('"NERO\'S CREW"');
    expect(userOfficersCsv).toContain('"743931698","743931698","true","1","5"');
    expect(userShipsCsv).toContain('"3046584086","3046584086","true","1","3"');
    expect(userShipsCsv).toContain('"910099595","910099595","true","1","9"');
  });

  it('exports persisted ship profiles and slots', () => {
    inventory.setOfficerLevel(3718842126, 2);
    inventory.setOfficerLevel(743931698, 4);
    globalThis.localStorage.setItem(
      'stfc.ship.profiles',
      JSON.stringify([
        {
          id: 'p1',
          name: 'Main Crew',
          shipId: 910099595,
          bridgeOfficerIds: [3718842126, 743931698, 0]
        }
      ])
    );

    const files = service.buildExportFiles();
    const profilesCsv = files.find((file) => file.filename === 'ship_profiles.csv')?.content ?? '';
    const slotsCsv = files.find((file) => file.filename === 'ship_profile_slots.csv')?.content ?? '';

    expect(profilesCsv).toContain('"p1","Main Crew","910099595","1","1","1206000"');
    expect(slotsCsv).toContain('"p1-1","p1","captain","0","3718842126"');
    expect(slotsCsv).toContain('"p1-2","p1","bridge","1","743931698"');
  });

  it('tolerates malformed stored profile data', () => {
    globalThis.localStorage.setItem('stfc.ship.profiles', '{');

    const files = service.buildExportFiles();
    const profilesCsv = files.find((file) => file.filename === 'ship_profiles.csv')?.content ?? '';

    expect(profilesCsv).toBe('"id","name","ship_id","tier","level","computed_power"');
  });

  it('ignores non-array profile payloads in storage', () => {
    globalThis.localStorage.setItem('stfc.ship.profiles', JSON.stringify({ id: 'not-an-array' }));

    const files = service.buildExportFiles();
    const profilesCsv = files.find((file) => file.filename === 'ship_profiles.csv')?.content ?? '';

    expect(profilesCsv).toBe('"id","name","ship_id","tier","level","computed_power"');
  });

  it('returns zero profile power when ship is unknown', () => {
    globalThis.localStorage.setItem(
      'stfc.ship.profiles',
      JSON.stringify([
        {
          id: 'missing-ship',
          name: 'Unknown Ship Profile',
          shipId: 999999,
          bridgeOfficerIds: []
        }
      ])
    );

    const files = service.buildExportFiles();
    const profilesCsv = files.find((file) => file.filename === 'ship_profiles.csv')?.content ?? '';

    expect(profilesCsv).toContain('"missing-ship","Unknown Ship Profile","999999","1","1","0"');
  });

  it('handles missing bridge slots and null profile name values', () => {
    globalThis.localStorage.setItem(
      'stfc.ship.profiles',
      JSON.stringify([
        {
          id: 'nullable-profile',
          name: null,
          shipId: 910099595
        }
      ])
    );

    const files = service.buildExportFiles();
    const profilesCsv = files.find((file) => file.filename === 'ship_profiles.csv')?.content ?? '';
    const slotsCsv = files.find((file) => file.filename === 'ship_profile_slots.csv')?.content ?? '';

    expect(profilesCsv).toContain('"nullable-profile","","910099595","1","1","1200000"');
    expect(slotsCsv).toBe('"id","profile_id","slot_type","slot_index","officer_id"');
  });

  it('downloads all csv files', () => {
    const clickMock = vi.fn();
    const createElementSpy = vi
      .spyOn(document, 'createElement')
      .mockReturnValue({ href: '', download: '', click: clickMock } as unknown as HTMLAnchorElement);
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    service.downloadAllCsv();

    expect(clickMock).toHaveBeenCalledTimes(11);
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(11);
    expect(revokeObjectUrlSpy).toHaveBeenCalledTimes(11);

    createElementSpy.mockRestore();
    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
  });
});