# 🪐 Solar System, built by a 100% local AI

**🇬🇧 English** · [🇮🇹 Italiano](#-italiano)

**[▶ Live demo](https://solar-system-roan-beta.vercel.app)** · **[📊 Benchmark (EN)](BENCHMARK.md)** · **[📊 Benchmark (IT)](BENCHMARK.it.md)**

**📝 Article:** [Will the future of AI be 100% local?](https://lorenzoreali.it/en/blog/local-ai) · [Versione italiana](https://lorenzoreali.it/blog/ia-locale) · Author: [Lorenzo Reali](https://lorenzoreali.it/)

An interactive solar system website: animated orbits, clickable planets with real data, pan and zoom, and a mobile-friendly layout.
**Every line of the website's code was written by [Inkling 2 Mini](https://huggingface.co/unsloth/Inkling-2-Mini-GGUF), running entirely offline on a consumer PC.** No cloud model, no API, no external AI service.

| | |
|---|---|
| **Model** | Inkling 2 Mini, MoE 128×1.8B (8 experts active), quantized to ~2 bit (`UD-Q2_K_XL`, 8.5 GB) |
| **Runtime** | LM Studio (llama.cpp, CUDA) |
| **Agent** | OpenCode, a coding agent with file and shell tools |
| **Hardware** | NVIDIA RTX 5060 8 GB · Intel Core Ultra 7 265F · 16 GB RAM |
| **Output** | 8 files, 682 lines of plain HTML, CSS and JavaScript, no libraries, no build step |

### Key results
| Metric | Value |
|---|---|
| Generation speed | **17 to 19 tokens/s** (short context) |
| Prompt reading | **~530 tokens/s** |
| Model compute time, final method | **~37 min** |
| Truncated outputs, final method | 1 (the model recovered on its own) |

The main lesson: **a small local model works well as a coding agent when you give it small, precise tasks.** Working one file per session made it 1.6× faster and far more reliable than building the whole site in one long session. The full numbers are in the [benchmark](BENCHMARK.md).

### Features
- Animated orbits; each planet's speed is based on its real orbital period
- Click a planet to see its diameter, moons, orbital period and distance from the Sun
- Drag to pan, scroll to zoom (0.5× to 4×), speed slider, pause, labels on/off, reset
- Keyboard shortcuts: `Space` pause · `L` labels · `R` reset · `Esc` close panel
- Responsive layout, no external requests, works offline

### Run it locally
There is no build step. Open `index.html`, or serve the folder:
```bash
python -m http.server 8000
```

### Project structure
```
index.html          page structure, info panel, controls, credits
css/style.css       space theme, responsive layout
js/data.js          planet data (approximate, rounded values)
js/scene-core.js    canvas, resize, animation loop, shared state
js/scene-draw.js    stars, orbits, planets, Saturn's ring, labels
js/scene-input.js   click to inspect, drag to pan, wheel to zoom
js/ui.js            buttons, speed slider, keyboard shortcuts
js/main.js          starts everything up
```

> The website code in this repository was written entirely by the local model. This README and the benchmark report were written afterwards, from the LM Studio logs and the OpenCode session data.

---

## 🇮🇹 Italiano

[🇬🇧 English](#-solar-system-built-by-a-100-local-ai)

**[▶ Demo online](https://solar-system-roan-beta.vercel.app)** · **[📊 Benchmark (IT)](BENCHMARK.it.md)** · **[📊 Benchmark (EN)](BENCHMARK.md)**

**📝 Articolo:** [Il futuro dell'AI sarà 100% in locale?](https://lorenzoreali.it/blog/ia-locale) · [English version](https://lorenzoreali.it/en/blog/local-ai) · Autore: [Lorenzo Reali](https://lorenzoreali.it/)

Un sito interattivo sul sistema solare: orbite animate, pianeti cliccabili con dati reali, spostamento e zoom, layout adatto al mobile.
**Ogni riga del codice del sito è stata scritta da Inkling 2 Mini, che gira interamente offline su un PC consumer.** Nessun modello cloud, nessuna API, nessun servizio di IA esterno.

| | |
|---|---|
| **Modello** | Inkling 2 Mini, MoE 128×1,8B (8 esperti attivi), quantizzato a ~2 bit (`UD-Q2_K_XL`, 8,5 GB) |
| **Motore** | LM Studio (llama.cpp, CUDA) |
| **Agente** | OpenCode, un agente di programmazione con accesso a file e terminale |
| **Hardware** | NVIDIA RTX 5060 8 GB · Intel Core Ultra 7 265F · 16 GB RAM |
| **Risultato** | 8 file, 682 righe di HTML, CSS e JavaScript puri, senza librerie e senza build |

### Risultati principali
| Metrica | Valore |
|---|---|
| Velocità di generazione | **17–19 token/s** (contesto corto) |
| Lettura del prompt | **~530 token/s** |
| Tempo di calcolo del modello, metodo finale | **~37 min** |
| Output troncati, metodo finale | 1 (il modello si è ripreso da solo) |

La lezione principale: **un modello locale piccolo funziona bene come agente di programmazione se gli dai compiti piccoli e precisi.** Lavorare con un file per sessione lo ha reso 1,6 volte più veloce e molto più affidabile rispetto a costruire tutto il sito in un'unica sessione lunga. Tutti i numeri sono nel [benchmark](BENCHMARK.it.md).

### Funzionalità
- Orbite animate; la velocità di ogni pianeta si basa sul suo periodo orbitale reale
- Clicca un pianeta per vedere diametro, lune, periodo orbitale e distanza dal Sole
- Trascina per spostare la vista, rotellina per lo zoom (da 0,5× a 4×), slider della velocità, pausa, etichette, reset
- Scorciatoie: `Spazio` pausa · `L` etichette · `R` reset · `Esc` chiude il pannello
- Layout responsive, nessuna richiesta esterna, funziona offline

### Avviarlo in locale
Non c'è nessuna build. Apri `index.html`, oppure servi la cartella:
```bash
python -m http.server 8000
```

> Il codice del sito in questa repository è stato scritto interamente dal modello locale. Questo README e il report del benchmark sono stati scritti dopo, a partire dai log di LM Studio e dai dati delle sessioni di OpenCode.
