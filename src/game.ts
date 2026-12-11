// John the Beachcomber
// A TypeScript port of Madeline Montgomery's Python text adventure
// (https://github.com/mdlnmonty/python-text-based-game). The rooms, items,
// text and rules below follow her original TextBasedGame.py.

export type Direction = 'north' | 'south' | 'east' | 'west';

export interface Room {
  exits: Partial<Record<Direction, string>>;
  item?: string;
}

export const DIRECTIONS: Direction[] = ['north', 'south', 'east', 'west'];

export const START_ROOM = "John's cottage";
export const ITEMS_TO_WIN = 6;

// The dictionary links a room to other rooms.
export const ROOMS: Record<string, Room> = {
  "John's cottage": { exits: { east: 'the beach', west: 'the bank' } },
  'the bank': {
    exits: { north: 'the flower shop', south: "McDonald's", east: "John's cottage" },
    item: 'wedding band',
  },
  'the flower shop': { exits: { south: 'the bank' }, item: 'dahlia' },
  "McDonald's": { exits: { north: 'the bank' }, item: 'french fry menu' },
  'the beach': {
    exits: { west: "John's cottage", north: 'the parish', south: "Daniel's condo" },
    item: 'sand dollar',
  },
  "Daniel's condo": { exits: { north: 'the beach' }, item: 'Daniel' },
  'the parish': { exits: { south: 'the beach', east: "John's car" }, item: 'wedding photo' },
  "John's car": { exits: { west: 'the parish' }, item: 'poem' },
};

export const TITLE = 'John the Beachcomber';

export const DESCRIPTION = [
  'You are a 73 year old man named John, mourning the loss of your wife Laura ' +
    'after a particularly aggressive bout of pancreatic cancer. Laura loved the beach ' +
    'and always wanted to be buried at sea, so you’ve decided it’s time to move on and ' +
    'scatter Laura’s ashes in the ocean.',
  'The villain is your son, Daniel, who means well but is honestly pretty much a pain. ' +
    'He won’t admit it, but he thinks you’re losing your edge and your long period of ' +
    'grieving and refusing to give up mom’s ashes is a sign you can’t take care of yourself anymore.',
  'If you see him, he’s likely going to take the last of Laura away from you and lock her ' +
    'in some horrible concrete box.',
  'There are just a few things you need to do before you can truly let Laura go.',
  'You want to send her off with a few of her favorite things: her wedding ring, which you ' +
    'can’t picture her without, a bouquet of dahlias, a sand dollar, some french fries, a photo ' +
    'of your wedding day, and a poem you wrote for your 30th wedding anniversary.',
  'You start in John’s cottage. Collect all 6 items to win the game, and whatever you do, ' +
    'don’t run into Daniel.',
];

export const INSTRUCTIONS = [
  'The commands to move: south, north, east, west.',
  'The command to get an item: get [item name]',
];

export const ITEM_DESCRIPTIONS: Record<string, string[]> = {
  dahlia: [
    'Laura always loved dahlias. John picks out the most beautiful of the bunch, ' +
      'soft pink tinged with yellow.',
  ],
  'french fry menu': [
    'She always used to feed the seagulls when she went to the beach, ' +
      'even though John always told her not to.',
    'He orders the largest size off the menu.',
  ],
  'wedding photo': [
    'There is one photo John knows he needs to get, hanging in the hallway at the parish ' +
      'where they were married. He’s sure they won’t mind if he takes it.',
    'Even though it’s been over 40 years, John remembers this day like it was yesterday.',
  ],
  poem: [
    'A-ha! John pulls the poem out of the glove box where Laura said she needed it for ' +
      'emergencies. He groans as he begins to read:',
    '   ‘In sunset hues, your beauty glows,',
    '    like seashells in the sand that shows.',
    '    Beneath the sky, so vast and wide,',
    '    With you, my heart finds peace inside.’',
    '...ok, that’s enough!',
  ],
  'sand dollar': ['The sand dollar is perfect, a rare find. Laura would have loved it.'],
  'wedding band': [
    'The wedding band will be the hardest thing for John to give up, ' +
      'but he knows Laura would want it.',
  ],
};

export const WIN_TEXT = [
  'The sun is setting as John approaches the beach. ' +
    'The warm water runs over his feet as he gently wades into the waves. ' +
    '“It’s a beautiful evening, Laura,” John says as he starts to drop ' +
    'the items in the water, one by one. “You would have loved it.” ' +
    'He drops the poem last and then slowly starts shaking out the ashes. ' +
    'He can’t quite tell if there is salt spray on his face or tears. ' +
    'At last, Laura can be where she always wanted to be. ' +
    '“Goodbye, Laura,” he says. John’s beachcombing is done.',
];

export const LOSE_TEXT = [
  'Daniel sighs when he sees you. “C’mon, Dad, give that here.” ' +
    'He shakes his head at the items in your hands.',
  '“Why do you have all that junk, anyway?” He wrests Laura’s urn out of your hands. ' +
    '“I’ve got a great crematorium lined up for Mom. Don’t worry, Dad. I’ll handle this.”',
];

export type LineKind = 'title' | 'text' | 'status' | 'good' | 'bad' | 'echo' | 'poem' | 'end';
export interface Line {
  text: string;
  kind: LineKind;
}

export type Outcome = 'playing' | 'won' | 'lost';

const line = (text: string, kind: LineKind = 'text'): Line => ({ text, kind });

const SHORTCUTS: Record<string, Direction> = { n: 'north', s: 'south', e: 'east', w: 'west' };

export class Game {
  curRoom = START_ROOM;
  inventory: string[] = [];
  outcome: Outcome = 'playing';

  get itemsCollected(): number {
    return this.inventory.length;
  }

  /** The opening text: title, story and how to play, then the first status. */
  intro(): Line[] {
    return [
      line(TITLE, 'title'),
      ...DESCRIPTION.map((t) => line(t)),
      line(''),
      ...INSTRUCTIONS.map((t) => line(t, 'status')),
      line(''),
      ...this.status(),
    ];
  }

  status(): Line[] {
    const inv = this.inventory.length ? `[${this.inventory.map((i) => `'${i}'`).join(', ')}]` : '[]';
    return [
      line(`You are in ${this.curRoom}`, 'status'),
      line(`Inventory: ${inv}`, 'status'),
      line(`You have ${this.itemsCollected} items.`, 'status'),
      line('------------------', 'status'),
    ];
  }

  /** Handle one typed move and return what the game prints in response. */
  handle(raw: string): Line[] {
    if (this.outcome !== 'playing') return [];
    let move = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (move in SHORTCUTS) move = SHORTCUTS[move];
    if (move.startsWith('go ')) move = move.slice(3);

    const out: Line[] = [];

    if (move === 'help' || move === '?') {
      out.push(...INSTRUCTIONS.map((t) => line(t)));
      out.push(line('(You can also type n, s, e or w, or "restart" to begin again.)'));
    } else if (move.startsWith('get ')) {
      out.push(...this.get(move.slice(4).trim()));
    } else if ((DIRECTIONS as string[]).includes(move) && ROOMS[this.curRoom].exits[move as Direction]) {
      this.curRoom = ROOMS[this.curRoom].exits[move as Direction]!;
      out.push(line(`Valid move! You move to ${this.curRoom}.`, 'good'));
      const item = ROOMS[this.curRoom].item;
      if (item) {
        if (item.toLowerCase() !== 'daniel') {
          out.push(line(`You see a ${item}. Pick it up?`));
        } else {
          this.outcome = 'lost';
        }
      }
    } else {
      out.push(line('John can’t go that way! Try a new direction.', 'bad'));
    }

    if (this.itemsCollected >= ITEMS_TO_WIN) this.outcome = 'won';

    if (this.outcome === 'won') {
      out.push(line(''), ...WIN_TEXT.map((t) => line(t)), line('GAME OVER', 'end'));
    } else if (this.outcome === 'lost') {
      out.push(line(''), ...LOSE_TEXT.map((t) => line(t)), line('GAME OVER', 'end'));
    } else {
      out.push(...this.status());
    }
    return out;
  }

  private get(itemName: string): Line[] {
    const roomItem = ROOMS[this.curRoom].item;
    if (!roomItem) return [line(`There is nothing here to pick up.`, 'bad')];
    if (itemName === roomItem.toLowerCase()) {
      if (this.inventory.some((i) => i.toLowerCase() === roomItem.toLowerCase())) {
        return [line(`You already have ${roomItem} in your inventory.`, 'bad')];
      }
      this.inventory.push(roomItem);
      const desc = ITEM_DESCRIPTIONS[roomItem.toLowerCase()] ?? [];
      return [
        line(`You picked up ${roomItem}`, 'good'),
        ...desc.map((t) => line(t, roomItem === 'poem' && t.startsWith('   ') ? 'poem' : 'text')),
      ];
    }
    return [line(`There is no ${itemName} here to pick up.`, 'bad')];
  }
}
