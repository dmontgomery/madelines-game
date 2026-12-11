# John the Beachcomber

A web version of Madeline Montgomery's text adventure, ported from her Python
original ([TextBasedGame.py](https://github.com/mdlnmonty/python-text-based-game/blob/main/TextBasedGame.py))
to TypeScript with a retro green-screen terminal look.

Live at **https://madelinesgame.montgomeryfamily.org**

## How to play

Collect all 6 of Laura's favorite things and don't run into Daniel.

- Move: `north`, `south`, `east`, `west` (or `n`, `s`, `e`, `w`)
- Pick up an item: `get [item name]`
- `help` shows the commands, `restart` starts over
- On a phone, use the arrow pad and the GET button

## Development

```sh
npm install
npm run dev     # local dev server
npm test        # game logic tests
npm run build   # builds the static site into dist/
```

The game rules and text live in `src/game.ts`; the terminal screen is `src/main.ts`.

## Hosting (Cloudflare)

The site is a static build served by a Cloudflare Worker with static assets
(`wrangler.jsonc`), on the custom domain `madelinesgame.montgomeryfamily.org`.

**Automatic deploys (recommended):** in the Cloudflare dashboard, go to
Workers & Pages → Create → Import a repository, pick `dmontgomery/madelines-game`, and use:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Every push to `main` then redeploys. The custom domain in `wrangler.jsonc` is
attached on the first deploy, since `montgomeryfamily.org` is already a zone in
the account.

**Manual deploy:** `npx wrangler login` once, then `npm run deploy`.
