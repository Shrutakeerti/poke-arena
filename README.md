> Fan project. Not affiliated with or endorsed by Nintendo, Game Freak or The Pokémon Company.
> Pokémon names and artwork belong to their owners. Sprites are not included in this repo; load them yourself from Options → Sprites.

# Ash's Squad – 4 Pokémon AI agents (browser extension)

| Agent | Role | AI calls | What it does on the page |
|---|---|---|---|
| ⚡ Pikachu | Scout | none | Sprints through links, fetches pages in parallel, shares them with the team |
| 🔥 Charizard | Analyst | yes | TL;DR + key points + "heat check"; patrols headings while thinking |
| 💧 Greninja | Extractor | yes | Pulls entities as JSON, dashes to each one on the page; chips re-dash on click |
| 🔮 Lucario | Sage | yes | Q&A over page + scouted pages + teammate reports; jumps to the supporting quote |

**Full recon** = a mission DAG: Pikachu → (Charizard ∥ Greninja) → Lucario.
Chat: pick an avatar, or route with `@pika`, `@char`, `@gren`, `@luc`; `/recon your question` runs the mission.

## Install
1. (Optional) Real sprites: either run `./get-sprites.sh`, or open the extension Options page and click "Load all 4 from links" (or paste your own links / pick files; applies instantly). Without them each agent shows an elemental orb.
2. Chrome: `chrome://extensions` → Developer mode → Load unpacked → this folder. Firefox: `about:debugging` → Load Temporary Add-on → manifest.json.
3. Open the extension's options and paste your Groq API key (`gsk_…`, from console.groq.com).

## Architecture
- `agents.js` – registry (agents, prompts, colours, missions, limits). **Add an agent = add one entry.**
- `background.js` – rate-limited agent runner (2 parallel API calls, 4 page fetches, waits out Groq 429s using `retry-after`).
- `creature.js` – body: spring physics, sprite/orb, aura, trail. One instance per agent.
- `ui.js` – shadow-DOM panel, built from the registry.
- `main.js` – blackboard (shared memory), per-agent Behaviours, mission runner.

### Add a 5th agent
1. Add it to `agents` and `order` in `agents.js` (set `reads` to choose what context it sees).
2. Optional: add `Behaviors.<id>` in `main.js` for custom movement/visuals; otherwise it's a plain LLM agent.
3. Optional: `sprites/<id>.gif`, and a stage in a mission.

## Groq notes
- Default model `llama-3.3-70b-versatile`; Greninja defaults to `llama-3.1-8b-instant` in JSON mode (separate rate-limit bucket, faster).
  Model names change – override any of them per agent in the options page.
- Free-tier limits are low (~30 requests/min, ~12k tokens/min on the 70B model), so context is trimmed and calls are queued.
