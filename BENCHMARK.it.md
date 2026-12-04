# 📊 Benchmark: costruire un sito web con un'IA 100% locale

[🇬🇧 English](BENCHMARK.md) · **🇮🇹 Italiano** · [← Torna al README](README.md#-italiano)

Quanto ci mette un modello piccolo, su una GPU consumer, a costruire un sito completo lavorando come agente di programmazione? E cosa va storto lungo la strada?
Questo report si basa sul **log del server di LM Studio (149 richieste al modello)** e sul **database delle sessioni di OpenCode (9 sessioni)** di un'intera giornata di lavoro (4 dicembre 2026, 12:13–18:07).

## In breve

| | |
|---|---|
| 🏁 **Risultato** | Sito statico completo e funzionante: 8 file, 682 righe, nessuna libreria |
| ⚡ **Velocità** | 17–19 token/s in generazione e ~530 token/s in lettura del prompt, con contesto corto |
| ⏱️ **Tempo di calcolo, metodo finale** | **~37 min** (un file piccolo per sessione) |
| ⏱️ **Tempo di calcolo, intera giornata** | ~130 min, compreso il primo approccio fallito |
| 🧠 **Lezione principale** | Compiti piccoli in sessioni corte: **1,6 volte più veloce** e molto più affidabile |

---

## 1. Configurazione

### Hardware
| Componente | Valore |
|---|---|
| GPU | NVIDIA GeForce RTX 5060, 8 GB VRAM |
| CPU | Intel Core Ultra 7 265F |
| RAM | 16 GB |

### Modello
| | |
|---|---|
| Modello | [Inkling 2 Mini](https://huggingface.co/unsloth/Inkling-2-Mini-GGUF), `UD-Q2_K_XL` (8,5 GB) |
| Architettura | Mixture of Experts, 128 esperti × 1,8B, 8 attivi per token, 24 blocchi |
| Quantizzazione | Q2_K_XL (~2 bit) |

### LM Studio (backend llama.cpp CUDA 12)
| Parametro | Valore | Perché |
|---|---|---|
| Context length | 49.152 | Spazio per un agente con tool |
| GPU offload | tutti i layer | Attenzione e KV cache sulla GPU |
| `--override-tensor exps=CPU` | attivo | Esperti MoE nella RAM di sistema, così la VRAM non sfora |
| Batch / micro-batch | 2048 / 1024 | Con micro-batch 2048 la VRAM sforava (lettura del prompt scesa a 105 t/s) |
| KV cache | q8_0 (K e V) | Metà memoria, qualità quasi invariata |
| Flash attention | attiva | |
| Slot paralleli | 1 | Tutta la potenza a una sola richiesta |

### OpenCode (agente)
| Parametro | Valore |
|---|---|
| Limite di contesto / output | 49.152 / **4.096** token (all'inizio 8.192) |
| Compattazione automatica | attiva, buffer 25%, mantiene gli ultimi 3.000 token |
| Agente titolo e subagenti | disattivati (competerebbero per l'unico slot) |

---

## 2. Velocità

### Velocità di generazione e dimensione del contesto
Più contesto il modello si porta dietro, più lentamente genera.

```mermaid
xychart-beta
    title "Velocità di generazione e contesto"
    x-axis "Contesto occupato (token)" ["0-10k", "10-20k", "20-30k", "30-40k"]
    y-axis "Token al secondo" 0 --> 20
    bar [19.3, 17.3, 12.5, 10.9]
```

| Contesto occupato | Generazione | Lettura del prompt (blocchi ≥ 2.000 token) |
|---|---|---|
| 0–10k token | **19,3 t/s** | n/d |
| 10–20k token | **17,3 t/s** | **499 t/s** |
| 20–30k token | 12,5 t/s | 388 t/s |
| 30–40k token | 10,9 t/s | n/d |

Con 35k token di contesto la generazione è **circa il 45% più lenta** che a contesto vuoto. Tenere le sessioni corte è l'impostazione più efficace per la velocità.

### Avvio a freddo
Il prompt di sistema di OpenCode, con le definizioni dei tool, pesa circa 11.000 token.

| Evento | Token letti | Tempo | Velocità |
|---|---|---|---|
| Sessione nuova | 11.118 | 20,9 s | 533 t/s |
| Sessione nuova | 11.327 | 21,1 s | 536 t/s |
| Ripresa dopo compattazione | 13.811 | 34,1 s | 405 t/s |

Il primo token arriva **dopo ~21 s** dall'avvio di una sessione nuova. Nei turni successivi la cache del prompt fa partire la risposta in **1–4 s**.

---

## 3. Sessione per sessione

| # | Compito | Durata | Richieste | Token generati | Velocità media | Contesto max | Esito |
|---|---|---|---|---|---|---|---|
| A | Tutto il sito in una sessione | ~150 min | 55 | 41.320 | 11,1 t/s | 38.485 | HTML e CSS fatti; JS scritto a metà, poi **bloccato in un loop** |
| B | Ripresa in una sessione nuova | 27 min | 10 | 14.253 | 11,6 t/s | 31.791 | `data.js` fatto; file della scena troncato 3 volte |
| C | Prima sessione con un solo file | 7 min | 6 | 6.028 | 18,0 t/s | 19.791 | prima versione di `scene-core.js` |
| s1 | `scene-core.js` (riscritto) | 6,5 min | 15 | 6.240 | 18,8 t/s | 24.115 | ✅ |
| s2 | `scene-draw.js` | 5,4 min | 5 | 4.738 | 18,9 t/s | 18.979 | ✅ |
| s3 | `scene-input.js` | 8,2 min | 9 | 8.662 | 18,8 t/s | 24.762 | ✅ |
| s4 | `ui.js` | 4,9 min | 5 | 2.969 | 19,4 t/s | 18.577 | ✅ |
| s5 | `main.js` + tag script | 11,9 min | 29 | 9.414 | 19,2 t/s | 29.771 | ✅ (con un percorso tortuoso) |
| s6 | 3 rifiniture | 6,4 min | 14 | 3.589 | 11,3 t/s ¹ | 23.067 | ✅ |

¹ s6 era lenta già a 11k token di contesto, quindi la causa non era il modello. La causa più probabile è il sito finito aperto e animato nel browser nello stesso momento, che usava la GPU. Non è stato verificato.

### Totali
| | |
|---|---|
| Richieste al modello | 149 |
| Token di prompt elaborati (esclusa la cache) | 163.980 |
| Token generati (ragionamento + testo + codice) | 97.413 |
| Tempo di generazione puro | 121,6 min |
| Tempo di lettura del prompt | 8,4 min |
| **Calcolo totale del modello** | **~130 min** |
| **Solo metodo finale (s1–s6)** | **~37 min** (33,4 min di generazione + 4,0 min di lettura) |
| Codice finale | 682 righe (HTML 63, CSS 227, JS 392) |

---

## 4. Cosa è andato storto e come l'abbiamo risolto

| Problema | Effetto | Causa | Soluzione |
|---|---|---|---|
| Output tagliato al limite di token | 5 risposte arrivate al limite e 2 interrotte a mano: **~40 min persi** | Il modello provava a scrivere un file di 250+ righe in una sola chiamata, dopo un lungo ragionamento | File da massimo ~110 righe, uno per sessione; limite di output abbassato a 4.096 per fallire prima |
| Loop sulla lettura dello stesso file | ~20 min di letture ripetute | Dopo un troncamento e comandi shell falliti, il modello a 2 bit non riusciva a uscire dal ciclo | Ripartire da una sessione nuova |
| Pause lunghe in background | Riassunti del contesto da 7.510 e 4.456 token, 6–11 min ciascuno | La compattazione automatica occupava l'unico slot | Meno token mantenuti; sessioni più corte |
| Ragionamento finito nel testo visibile | Risposte confuse, una risposta persa | Il parser del ragionamento fallisce con contesto lungo | Sessioni più corte |
| Sintassi shell sbagliata | Errori come `\|\|` in PowerShell | Abitudini da bash su Windows | Nessun intervento: il modello si è corretto da solo |
| Tool `edit` non trovato (s5) | Ha modificato `index.html` con uno script Python temporaneo | Il modello non era sicuro di quali tool avesse | Nessun intervento: il risultato era corretto, e in s6 ha usato `edit` normalmente |

---

## 5. Una sessione lunga o un file per sessione

| Metodo | Tempo di calcolo | Velocità media | File completati | Troncamenti |
|---|---|---|---|---|
| **Tutto in una sessione lunga** (A + B) | ~87 min | 11,2 t/s | 3 | 3, più 2 interrotte a mano |
| **Un file per sessione** (s1–s6) | **~37 min** | **17,8 t/s** | 6 file + 3 correzioni | 1, recuperato da solo |

Con un file per sessione il modello è stato **1,6 volte più veloce**, non ha quasi mai fallito e ha completato più del doppio dei file in meno della metà del tempo.

---

## 6. Conclusioni

1. **Inkling 2 Mini a 2 bit su una RTX 5060 da 8 GB è utilizzabile come agente di programmazione locale:** 17–19 t/s in generazione e ~530 t/s in lettura del prompt con contesto corto.
2. **Il limite è restare sulla strada nei compiti lunghi, non la velocità.** Oltre 25–30k token di contesto rallenta del 40% e diventa poco affidabile: loop, troncamenti, ragionamento fuori posto.
3. **La ricetta che funziona:** compiti piccoli e precisi; un file da 80–110 righe per sessione; niente scrittura di file tramite la shell; controllo del risultato dopo ogni passo.
4. **Stima per rifare il sito da zero con il metodo finale:** circa 45–55 min di calcolo del modello, HTML e CSS compresi.

<sub>Dati: log del server di LM Studio e database delle sessioni di OpenCode (letti senza modificarli). Tutto il codice del sito è stato scritto dal modello locale; questo report è stato scritto dopo, a partire da quei dati.</sub>
