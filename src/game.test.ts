import { describe, expect, it } from 'vitest';
import { Game } from './game';

const text = (lines: { text: string }[]) => lines.map((l) => l.text).join('\n');

function play(moves: string[]) {
  const g = new Game();
  let last = '';
  for (const m of moves) last = text(g.handle(m));
  return { g, last };
}

describe('John the Beachcomber', () => {
  it('starts in the cottage with nothing', () => {
    const g = new Game();
    expect(g.curRoom).toBe("John's cottage");
    expect(text(g.intro())).toContain('You have 0 items.');
  });

  it('blocks invalid directions', () => {
    const g = new Game();
    expect(text(g.handle('north'))).toContain('John can’t go that way!');
    expect(text(g.handle('item'))).toContain('John can’t go that way!');
    expect(g.curRoom).toBe("John's cottage");
  });

  it('moves and announces items', () => {
    const g = new Game();
    const out = text(g.handle('West'));
    expect(out).toContain('Valid move! You move to the bank.');
    expect(out).toContain('You see a wedding band. Pick it up?');
  });

  it('picks up items once only', () => {
    const { g } = play(['west']);
    expect(text(g.handle('get wedding band'))).toContain('You picked up wedding band');
    expect(text(g.handle('get wedding band'))).toContain('You already have wedding band');
    expect(text(g.handle('get dahlia'))).toContain('There is no dahlia here to pick up.');
    expect(g.inventory).toEqual(['wedding band']);
  });

  it('loses on meeting Daniel', () => {
    const { g, last } = play(['east', 'south']);
    expect(g.outcome).toBe('lost');
    expect(last).toContain('C’mon, Dad');
    expect(last).toContain('GAME OVER');
  });

  it('wins after collecting all six items', () => {
    const { g, last } = play([
      'west', 'get wedding band',
      'north', 'get dahlia', 'south',
      'south', 'get french fry menu', 'north',
      'east', 'east', 'get sand dollar',
      'north', 'get wedding photo',
      'east', 'get poem',
    ]);
    expect(g.inventory).toHaveLength(6);
    expect(g.outcome).toBe('won');
    expect(last).toContain('Goodbye, Laura');
  });

  it('accepts shortcuts', () => {
    const g = new Game();
    g.handle('w');
    expect(g.curRoom).toBe('the bank');
  });
});
