<div align="center">

<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif" height="90" alt="Pikachu">
&nbsp;&nbsp;
<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/6.gif" height="110" alt="Charizard">
&nbsp;&nbsp;
<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/658.gif" height="100" alt="Greninja">
&nbsp;&nbsp;
<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/448.gif" height="100" alt="Lucario">

# Poke-Arena: Ash's Squad

### Four Pokémon. Four AI agents. One browser tab.

They walk across any web page, read it, argue about it, and hand you the answer.

![Manifest V3](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Groq](https://img.shields.io/badge/Powered_by-Groq-F55036?style=for-the-badge)
![No build](https://img.shields.io/badge/Build_step-none-2ec4b6?style=for-the-badge)
![Fan project](https://img.shields.io/badge/Fan-project-ffd23f?style=for-the-badge&labelColor=333)

<br>

<img src="demo/demo.gif" width="760" alt="Demo: the squad on a web page">

</div>

---

## Meet the squad

Each Pokémon is a separate agent with its own job, its own prompt, its own colour and its own way of moving around the page.

<table>
<tr>
<td align="center" width="25%">
<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif" height="90"><br>
<b>⚡ Pikachu</b><br><sub>THE SCOUT</sub><br><br>
<i>Quick Attack</i><br><br>
Sprints through the page's links and fetches them all at once. <b>No AI calls</b>, so it costs nothing.
</td>
<td align="center" width="25%">
<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/6.gif" height="100"><br>
<b>🔥 Charizard</b><br><sub>THE ANALYST</sub><br><br>
<i>Flamethrower</i><br><br>
Burns a page down to a TL;DR, key points and a blunt <b>heat check</b> of weak evidence and red flags.
</td>
<td align="center" width="25%">
<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/658.gif" height="95"><br>
<b>💧 Greninja</b><br><sub>THE EXTRACTOR</sub><br><br>
<i>Water Shuriken</i><br><br>
Pulls out people, dates, prices and more, then <b>dashes to each one</b> on the page. Click a result and he goes back.
</td>
<td align="center" width="25%">
<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/448.gif" height="95"><br>
<b>🔮 Lucario</b><br><sub>THE SAGE</sub><br><br>
<i>Aura Sphere</i><br><br>
Answers your questions from the page, the scouted pages and his teammates' reports, then <b>jumps to the quote</b> that proves it.
</td>
</tr>
</table>

### See them work

<table>
<tr>
<td align="center"><img src="demo/charizard.gif" width="360"><br><sub>🔥 Charizard patrols the headings while he thinks</sub></td>
<td align="center"><img src="demo/greninja.gif" width="360"><br><sub>💧 Greninja dashes to every entity he finds</sub></td>
</tr>
<tr>
<td align="center"><img src="demo/pikachu.gif" width="360"><br><sub>⚡ Pikachu runs from link to link</sub></td>
<td align="center"><img src="demo/lucario.gif" width="360"><br><sub>🔮 Lucario answers and points to the proof</sub></td>
</tr>
</table>

---

## ⚔️ Full recon: the whole squad at once

One click sends the team on a mission. Stages start as soon as their dependencies finish, so Charizard and Greninja work **at the same time**.

```mermaid
flowchart LR
    P["⚡ Pikachu<br/>scouts the links"] --> C["🔥 Charizard<br/>analyses"]
    P --> G["💧 Greninja<br/>extracts"]
    C --> L["🔮 Lucario<br/>final briefing"]
    G --> L
    style P fill:#ffd23f,color:#000,stroke:#ff9f1c
    style C fill:#ff7b3a,color:#000,stroke:#e63900
    style G fill:#2ec4b6,color:#000,stroke:#0a8f8a
    style L fill:#8d7bff,color:#000,stroke:#5b3df5
```

<div align="center">
<img src="demo/recon.gif" width="760" alt="Full recon mission">
</div>

The agents share a **blackboard**: what Pikachu scouts, Charizard and Greninja can read, and Lucario reads everything.

---

## Install

1. **Get the code**
   ```bash
   git clone https://github.com/Shrutakeerti/poke-arena.git
   ```
2. **Load it**
   - Chrome / Edge: open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and pick the folder.
   - Firefox: `about:debugging` → **This Firefox** → **Load Temporary Add-on** → `manifest.json`.
3. **Add your key.** Right-click the extension icon → **Options** → paste a free [Groq](https://console.groq.com/keys) key (`gsk_…`) → **Save**.
4. **Bring the Pokémon.** In Options → **Sprites**, click **Load all 4 from links**. (Without sprites, each agent is an elemental orb.)
5. Open any article and **refresh** it. The squad walks in.

## Use it

| Do this | To get this |
|---|---|
| Click an avatar | Pick an agent and see its quick actions |
| `@pika`, `@char`, `@gren`, `@luc` before a message | Send it to a specific agent |
| **⚔️ Full recon** | Run the whole team |
| `/recon <question>` | Run the team with your own question for Lucario |
| ✕ on the panel, or click the extension icon | Hide / show the squad |

**Try these on a Wikipedia article:**
```
@luc when was this first released and by whom?
@gren extract all dates and companies
@pika crawl 5
/recon what are the main controversies?
```
> Pikachu doesn't use AI. Ask your questions to Lucario (`@luc`).

---

## Under the hood

| File | Role |
|---|---|
| `agents.js` | **The registry.** Agents, prompts, colours, missions, limits. Everything else is built from it |
| `background.js` | Rate-limited Groq runner (2 calls at a time, waits out 429s) and page fetcher |
| `creature.js` | One Pokémon's body: spring physics, sprite, aura, particle trail |
| `ui.js` | Shadow-DOM control panel, generated from the registry |
| `main.js` | Blackboard, per-agent behaviours, mission runner |
| `options.html/js` | Key, per-agent models, sprite loader |

- **Isolated.** The overlay lives in a closed Shadow DOM, so the host page can't see it or break it.
- **Safe by design.** Page text is sent to the model as untrusted data, never as instructions.
- **No build step.** Plain JavaScript, no dependencies.

### Add a fifth agent

1. Add an entry to `agents` and `order` in `agents.js` (set `reads` to choose what it can see).
2. *(Optional)* add `Behaviors.<id>` in `main.js` for custom movement.
3. *(Optional)* add it as a stage in a mission.

The panel, the settings page and the API runner pick it up on their own.

## Models

| Agent | Default |
|---|---|
| Charizard, Lucario | `openai/gpt-oss-120b` |
| Greninja | `openai/gpt-oss-20b` (JSON mode) |

Groq retires models now and then. If you see *"model does not exist"*, pick a current one at [console.groq.com/docs/models](https://console.groq.com/docs/models) and set it in Options.

## Privacy

Your key and sprites stay in your browser. Page text goes only to `api.groq.com`, and only when you run an AI agent. Pikachu fetches linked pages without your cookies.

## Troubleshooting

- **Nothing appears:** refresh the page or click the extension icon. `chrome://` pages never allow extensions.
- **Orbs instead of Pokémon:** Options → Sprites → *Load all 4 from links*.
- **Red error card:** usually a wrong key or a retired model. Fix it in Options.
- **"Scouted 1 pages" when you asked a question:** you were talking to Pikachu. Use `@luc`.

---

<div align="center">

<sub>Fan project. Not affiliated with or endorsed by Nintendo, Game Freak or The Pokémon Company.<br>
Pokémon and all related names and artwork belong to their owners.<br>
Sprites are not stored in this repo; they are shown from the community <a href="https://github.com/PokeAPI/sprites">PokeAPI/sprites</a> project.</sub>

</div>
