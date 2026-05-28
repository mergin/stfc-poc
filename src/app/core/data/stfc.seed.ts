import { Officer, Ship } from '../models/stfc.models';

export const OFFICERS: Officer[] = [
  {
    id: 3718842126,
    name: 'Academy Doctor',
    rarity: 'Epic',
    group: 'STARFLEET ACADEMY',
    division: 'Science',
    faction: 'Federation'
  },
  {
    id: 743931698,
    name: 'Airiam',
    rarity: 'Uncommon',
    group: 'DISCOVERY CREW',
    division: 'Engineering',
    faction: 'Federation'
  },
  {
    id: 339936167,
    name: 'Arix',
    rarity: 'Uncommon',
    group: "NERO'S CREW",
    division: 'Command',
    faction: 'Romulan'
  }
];

export const SHIPS: Ship[] = [
  {
    id: 910099595,
    name: 'ADMONITION',
    rarity: 'Epic',
    type: 'Battleship',
    faction: 'Romulan',
    grade: 7,
    shipyardLevel: 80,
    basePower: 1200000
  },
  {
    id: 2004925834,
    name: 'BORTAS',
    rarity: 'Uncommon',
    type: 'Battleship',
    faction: 'Klingon',
    grade: 3,
    shipyardLevel: 28,
    basePower: 280000
  },
  {
    id: 3046584086,
    name: 'ECS HORIZON',
    rarity: 'Common',
    type: 'Survey',
    faction: 'Neutral',
    grade: 3,
    shipyardLevel: 26,
    basePower: 180000
  }
];
