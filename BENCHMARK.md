# 📊 Benchmark: building a website with a 100% local AI

**🇬🇧 English** · [🇮🇹 Italiano](BENCHMARK.it.md) · [← Back to README](README.md)

How long does it take a small model running on a consumer GPU to build a complete website as a coding agent, and what goes wrong along the way?
This report comes from the **LM Studio server log (149 model requests)** and the **OpenCode session database (9 sessions)** for one full working day (4 December 2026, 12:13–18:07).

## TL;DR

| | |
|---|---|
| 🏁 **Result** | Complete, working static site: 8 files, 682 lines, no libraries |
| ⚡ **Speed** | 17–19 tokens/s generation and ~530 tokens/s prompt reading, with short context |
| ⏱️ **Compute time, final method** | **~37 min** (one small file per session) |
| ⏱️ **Compute time, whole day** | ~130 min, including the failed first approach |
| 🧠 **Main lesson** | Small tasks in short sessions: **1.6× faster** and far more reliable |

---

## 1. Setup

### Hardware
| Component | Value |
|---|---|
| GPU | NVIDIA GeForce RTX 5060, 8 GB VRAM |
| CPU | Intel Core Ultra 7 265F |
| RAM | 16 GB |

### Model
| | |
|---|---|
| Model | [Inkling 2 Mini](https://huggingface.co/unsloth/Inkling-2-Mini-GGUF), `UD-Q2_K_XL` (8.5 GB) |
| Architecture | Mixture of Experts, 128 experts × 1.8B, 8 active per token, 24 blocks |
| Quantization | Q2_K_XL (~2 bit) |

### LM Studio (llama.cpp CUDA 12 backend)
| Setting | Value | Why |
|---|---|---|
| Context length | 49,152 | Room for an agent with tools |
| GPU offload | all layers | Attention and KV cache on the GPU |
| `--override-tensor exps=CPU` | on | MoE experts in system RAM, so VRAM does not overflow |
| Batch / micro-batch | 2048 / 1024 | A micro-batch of 2048 overflowed VRAM (prompt reading fell to 105 t/s) |
| KV cache | q8_0 (K and V) | Half the memory, nearly the same quality |
| Flash attention | on | |
| Parallel slots | 1 | All compute goes to one request |

### OpenCode (agent)
| Setting | Value |
|---|---|
| Context / output limit | 49,152 / **4,096** tokens (started at 8,192) |
| Auto-compaction | on, 25% buffer, keeps the last 3,000 tokens |
| Title agent and subagents | off (they would compete for the single slot) |

---

## 2. Speed

### Generation speed vs. context size
The more context the model carries, the slower it generates.

```mermaid
xychart-beta
    title "Generation speed vs. context size"
    x-axis "Context in use (tokens)" ["0-10k", "10-20k", "20-30k", "30-40k"]
    y-axis "Tokens per second" 0 --> 20
    bar [19.3, 17.3, 12.5, 10.9]
```

| Context in use | Generation | Prompt reading (chunks ≥ 2,000 tokens) |
|---|---|---|
| 0–10k tokens | **19.3 t/s** | n/a |
| 10–20k tokens | **17.3 t/s** | **499 t/s** |
| 20–30k tokens | 12.5 t/s | 388 t/s |
| 30–40k tokens | 10.9 t/s | n/a |

Generation is **about 45% slower** at 35k tokens of context than with an empty one. Keeping sessions short is the single most effective speed setting.

### Cold start
OpenCode's system prompt, including the tool definitions, is about 11,000 tokens.

| Event | Tokens read | Time | Speed |
|---|---|---|---|
| New session | 11,118 | 20.9 s | 533 t/s |
| New session | 11,327 | 21.1 s | 536 t/s |
| Resume after compaction | 13,811 | 34.1 s | 405 t/s |

The first token arrives **~21 s** after starting a new session. Later turns reuse the prompt cache and start in **1–4 s**.

---

## 3. Session by session

| # | Task | Duration | Requests | Tokens generated | Avg speed | Max context | Outcome |
|---|---|---|---|---|---|---|---|
| A | The whole site in one session | ~150 min | 55 | 41,320 | 11.1 t/s | 38,485 | HTML and CSS done; JS half-written, then **stuck in a loop** |
| B | Resume in a new session | 27 min | 10 | 14,253 | 11.6 t/s | 31,791 | `data.js` done; scene file truncated 3 times |
| C | First one-file session | 7 min | 6 | 6,028 | 18.0 t/s | 19,791 | first version of `scene-core.js` |
| s1 | `scene-core.js` (rewrite) | 6.5 min | 15 | 6,240 | 18.8 t/s | 24,115 | ✅ |
| s2 | `scene-draw.js` | 5.4 min | 5 | 4,738 | 18.9 t/s | 18,979 | ✅ |
| s3 | `scene-input.js` | 8.2 min | 9 | 8,662 | 18.8 t/s | 24,762 | ✅ |
| s4 | `ui.js` | 4.9 min | 5 | 2,969 | 19.4 t/s | 18,577 | ✅ |
| s5 | `main.js` + script tags | 11.9 min | 29 | 9,414 | 19.2 t/s | 29,771 | ✅ (took a roundabout path) |
| s6 | 3 polish fixes | 6.4 min | 14 | 3,589 | 11.3 t/s ¹ | 23,067 | ✅ |

¹ s6 was already slow at 11k tokens of context, so the model was not the cause. The most likely cause is that the finished site was open and animating in a browser at the same time, using the GPU. This was not verified.

### Totals
| | |
|---|---|
| Model requests | 149 |
| Prompt tokens processed (excluding cache) | 163,980 |
| Tokens generated (reasoning + text + code) | 97,413 |
| Pure generation time | 121.6 min |
| Prompt reading time | 8.4 min |
| **Total model compute** | **~130 min** |
| **Final method only (s1–s6)** | **~37 min** (33.4 min generation + 4.0 min reading) |
| Final code | 682 lines (HTML 63, CSS 227, JS 392) |

---

## 4. What went wrong, and the fixes

| Problem | Effect | Cause | Fix |
|---|---|---|---|
| Output cut off at the token limit | 5 responses hit the limit and 2 were stopped by hand: **~40 min lost** | The model tried to write a 250+ line file in one call, after long reasoning | Files of at most ~110 lines, one per session; output limit lowered to 4,096 so failures happen sooner |
| Loop reading the same file | ~20 min of repeated reads | After a truncation and failed shell commands, the 2-bit model could not get out of the loop | Start a fresh session |
| Long background pauses | Context summaries of 7,510 and 4,456 tokens, 6–11 min each | Auto-compaction occupied the only slot | Fewer kept tokens; shorter sessions |
| Reasoning leaking into visible text | Garbled replies, one reply lost | The reasoning parser fails when the context is long | Shorter sessions |
| Wrong shell syntax | Errors such as `\|\|` in PowerShell | Bash habits on Windows | None needed; the model recovered on its own |
| `edit` tool not found (s5) | Edited `index.html` with a temporary Python script | The model was unsure which tools it had | None needed; the result was correct, and s6 used `edit` normally |

---

## 5. One long session vs. one file per session

| Method | Compute time | Avg speed | Files completed | Truncations |
|---|---|---|---|---|
| **Everything in one long session** (A + B) | ~87 min | 11.2 t/s | 3 | 3, plus 2 stopped by hand |
| **One file per session** (s1–s6) | **~37 min** | **17.8 t/s** | 6 files + 3 fixes | 1, recovered on its own |

With one file per session the model was **1.6× faster**, almost never failed, and finished more than twice as many files in less than half the time.

---

## 6. Conclusions

1. **A 2-bit Inkling 2 Mini on an 8 GB RTX 5060 is usable as a local coding agent:** 17–19 t/s generation and ~530 t/s prompt reading with short context.
2. **The limit is staying on track over long tasks, not raw speed.** Past 25–30k tokens of context it slows down by 40% and becomes unreliable: loops, truncations, misplaced reasoning.
3. **The recipe that works:** small, precise tasks; one file of 80–110 lines per session; no writing files through the shell; check the result after every step.
4. **Estimate to rebuild the site from scratch with the final method:** about 45–55 min of model compute, HTML and CSS included.

<sub>Data: LM Studio server log and OpenCode session database (read-only). All website code was written by the local model; this report was written afterwards from that data.</sub>
