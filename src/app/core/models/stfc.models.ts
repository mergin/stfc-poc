export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic';

export interface Officer {
  id: number;
  name: string;
  rarity: Rarity;
  group: string;
  division: 'Command' | 'Science' | 'Engineering';
  faction: string;
}

export interface Ship {
  id: number;
  name: string;
  rarity: Rarity;
  type: 'Explorer' | 'Interceptor' | 'Battleship' | 'Survey';
  faction: string;
  grade: number;
  shipyardLevel: number;
  basePower: number;
}

export interface OwnedOfficer {
  officerId: number;
  level: number;
}

export interface OwnedShip {
  shipId: number;
  level: number;
}

export interface ShipProfile {
  id: string;
  name: string;
  shipId: number;
  bridgeOfficerIds: number[];
}
