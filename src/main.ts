import { Game, ROOMS, type Line } from './game';

const output = document.getElementById('output')!;
const form = document.getElementById('prompt') as HTMLFormElement;
const input = document.getElementById('cmd') as HTMLInputElement;
const screen = document.getElementById('screen')!;

let game = new Game();
const history: string[] = [];
let historyIdx = 0;

// Lines waiting to be "typed" onto the screen.
const queue: Line[] = [];
let typing = false;
let skip = false;
const CHAR_DELAY = 8;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function scrollDown() {
  screen.scrollTop = screen.scrollHeight;
}

async function pump() {
  if (typing) return;
  typing = true;
  form.classList.add('busy');
  while (queue.length) {
    const l = queue.shift()!;
    const p = document.createElement('p');
    p.className = l.kind;
    output.appendChild(p);
    if (skip || l.kind === 'echo' || l.text.length === 0) {
      p.textContent = l.text || ' ';
    } else {
      // Type a few characters per frame for that old-terminal feel.
      for (let i = 0; i < l.text.length && !skip; i += 3) {
        p.textContent = l.text.slice(0, i + 3);
        scrollDown();
        await sleep(CHAR_DELAY);
      }
      p.textContent = l.text;
    }
    scrollDown();
  }
  skip = false;
  typing = false;
  form.classList.remove('busy');
  if (game.outcome !== 'playing') showPlayAgain();
  input.focus();
}

function print(lines: Line[]) {
  queue.push(...lines);
  void pump();
}

function showPlayAgain() {
  if (document.getElementById('again')) return;
  const b = document.createElement('button');
  b.id = 'again';
  b.textContent = 'Play again';
  b.onclick = restart;
  output.appendChild(b);
  scrollDown();
}

function restart() {
  queue.length = 0;
  output.innerHTML = '';
  game = new Game();
  print(game.intro());
}

function submit(cmd: string) {
  const trimmed = cmd.trim();
  if (!trimmed) return;
  if (typing) skip = true;
  history.push(trimmed);
  historyIdx = history.length;
  print([{ text: `> ${trimmed}`, kind: 'echo' }]);
  if (['restart', 'new game', 'play again'].includes(trimmed.toLowerCase())) {
    restart();
    return;
  }
  if (game.outcome !== 'playing') {
    print([{ text: 'The game is over. Type "restart" to play again.', kind: 'bad' }]);
    return;
  }
  print(game.handle(trimmed));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  submit(input.value);
  input.value = '';
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && historyIdx > 0) {
    input.value = history[--historyIdx];
    e.preventDefault();
  } else if (e.key === 'ArrowDown') {
    historyIdx = Math.min(history.length, historyIdx + 1);
    input.value = history[historyIdx] ?? '';
    e.preventDefault();
  }
});

// Clicking anywhere skips the typing animation and refocuses the prompt.
screen.addEventListener('click', () => {
  if (typing) skip = true;
  if (!window.getSelection()?.toString()) input.focus();
});

document.querySelectorAll<HTMLButtonElement>('#pad button').forEach((b) => {
  b.addEventListener('click', () => {
    const cmd = b.dataset.cmd!;
    if (cmd === 'get') {
      const item = ROOMS[game.curRoom].item;
      if (item && item !== 'Daniel') submit(`get ${item}`);
      else print([{ text: 'There is nothing here to pick up.', kind: 'bad' }]);
    } else {
      submit(cmd);
    }
  });
});

print(game.intro());
