import { byOwnedThenName } from './owned-first.util';

describe('byOwnedThenName', () => {
  it('sorts owned entries first and then alphabetically', () => {
    const items = [{ name: 'Zulu' }, { name: 'Alpha' }, { name: 'Echo' }];

    const result = byOwnedThenName(items, (item) => item.name === 'Echo');

    expect(result.map((item) => item.name)).toEqual(['Echo', 'Alpha', 'Zulu']);
  });

  it('keeps alphabetical sort if ownership is equal', () => {
    const items = [{ name: 'Bravo' }, { name: 'Alpha' }];

    const result = byOwnedThenName(items, () => false);

    expect(result.map((item) => item.name)).toEqual(['Alpha', 'Bravo']);
  });

  it('pushes unowned item after owned item', () => {
    const items = [{ name: 'Alpha' }, { name: 'Beta' }];

    const result = byOwnedThenName(items, (item) => item.name === 'Beta');

    expect(result.map((item) => item.name)).toEqual(['Beta', 'Alpha']);
  });

  it('sorts by name when all are owned', () => {
    const items = [{ name: 'Zulu' }, { name: 'Alpha' }];

    const result = byOwnedThenName(items, () => true);

    expect(result.map((item) => item.name)).toEqual(['Alpha', 'Zulu']);
  });

  it('keeps owned item before unowned even when already ordered', () => {
    const items = [{ name: 'Zulu' }, { name: 'Alpha' }];

    const result = byOwnedThenName(items, (item) => item.name === 'Zulu');

    expect(result.map((item) => item.name)).toEqual(['Zulu', 'Alpha']);
  });
});
