# How I Train and Verify a 68 MB Swedish NER Model Without Cheating

> Four tiers of locked holdouts, 270+ logged experiments, cryptographic release contracts, and the hypotheses that got falsified along the way.

- Author: Joel Hägvall
- Published: 2026-12-07
- Tags: ai, automation, evaluation

[Maskera](https://maskera.dev/en) masks Swedish personal data locally before text reaches an LLM, then restores the original values in the reply. It pairs deterministic rules with a 68 MB on-device Swedish NER model (`maskera-sv-ner`) running in the browser or Node via ONNX.

The published model hits 97.1% recall on names (93.6% lowercase), 97.6% on places and 95.6% on street addresses across four public Swedish corpora. Training one model wasn't the hard part. The hard part was building an evaluation loop that agents can run continuously without overfitting, leaking real personal data into the weights, or letting published numbers drift from the actual artifact.

Just like with [my bookshelf touch panel](/blog/agents-ship-firmware), agents write the pipeline code, launch headless Colab GPU sweeps, run diagnostics and log every candidate. I set the guardrails and pick the hypotheses. The harness decides what works.

<img src="/media/autonomous-ner-eval-loop-tiers.svg" alt="Maskera's five-stage verification funnel: 1. Synthetic data and SHA-256 privacy attestation, 2. Tier 1 internal release gates, 3. Tier 2 primary independent benchmark with 23,980 texts, 4. Tier 3 locked sealed holdout with 15,427 texts, and 5. Tier 4 one-shot virgin blind holdout with 36,066 texts, ending in a shipped model locked by benchmark-release.json in CI." width="420" height="634" loading="lazy" />

## Rules first, small model second

The first decision was what *not* to give a neural model.

Swedish personnummer and samordningsnummer have checksums and valid dates. Organisationsnummer, bankgiro, plusgiro, IBAN, phone numbers and emails follow deterministic patterns. All of that stays in `@maskera/core`, which has zero dependencies and runs synchronously.

The 68 MB NER model only handles what rules can't: free-text names (including all-lowercase chat text), places, organisations and street addresses. On overlap, rules win. Adding ML where a validator is already exact just adds noise you have to debug later.

## 100% synthetic data, enforced by hashes

Early rounds trained on public Swedish NER corpora. After v18 I threw that whole line out and started fresh from the pinned CC0 base model (`KBLab/bert-base-swedish-cased`). Zero customer text, zero scraped web pages, zero public NER datasets in training.

Training data comes from synthetic generators and multi-LLM Swedish prose pools in a private R&D repo (`maskera-training`), checked by a fail-closed chain whose verifiers live in the [public repo](https://github.com/joelhagvall/maskera/blob/main/docs/TRAINING_DATA_PROTECTION.md):

- `privacy_guard.mjs` scans every token and rejects any row with a real-shaped identifier (personnummer, IBAN, bankgiro, phone, email, URL, UUID, postcode or vehicle registration). Errors print only the category, never the matched text.
- Every generated street address must include an explicit synthetic marker (`Maskera`, `Provdata` or `Fiktiv`), because even a random street plus house number can match a real property.
- `privacy_attestation.mjs` writes SHA-256 hashes of the generator, the exact training splits, the audit scripts and the pinned base model into `privacy-attestation.json`.

Training, compression, ONNX export and publishing all check that file. Appending external data or hand-editing a row breaks the manifest and stops the build.

## Four tiers of holdouts

If you check the same benchmark 200 times, you end up tuning for it, especially when an automated loop iterates faster than a human. Each tier in the diagram enforces a stricter blindness rule than the one before it.

Tier 1 catches obvious regressions automatically after every GPU run. On Tier 2 (four public Swedish corpora we never train on), we only inspect aggregate error counts, never raw sentences. Tier 3 is locked: raw rows and per-text errors are off limits, so it only answers whether Tier 2 gains actually generalise.

Tier 4 is built fresh before a major release with 0.00% overlap against everything else, locked read-only (`chmod -R a-w`) under a SHA-256 manifest, and evaluated once to pick the winner. Tier 4c picked v25 on December 4 and was retired; the next release requires a fresh Tier 4d.

## 271 logged experiments

Between November 25 and December 7, the experiment ledger (`history.jsonl`) logged 271 runs alongside a single state file (`EXPERIMENT_STATE.md`). Every fresh agent session reads that file first so it knows which hypotheses are active, which ones were already falsified and which holdouts are locked.

Headless scripts grab a Colab GPU (Blackwell G4 or A100), snapshot the repo, launch detached training runs, pull back candidate ONNX models and grade them locally on CPU while the next GPU job warms up.

Every idea starts at the cheapest falsification gate: a zero-compute check on existing predictions first, then a single-seed run, and only after that averaging multiple seeds into a full release candidate.

## What got falsified

The best proof that a harness works is how often it kills ideas you liked on paper.

<img src="/media/autonomous-ner-eval-loop-falsified.svg" alt="Comparison chart showing 68 MB KB-BERT 12L outperforming 111 MB ModernBERT-base 22L across Primary lowercase names (94.1% vs 84.0%), Sealed lowercase names (93.4% vs 76.9%), and Sealed ORG recall (72.4% vs 59.4%), while running 6x faster on CPU." width="640" height="308" loading="lazy" />

1. **A bigger, newer model lost to a smaller one.** A 22-layer Nordic ModernBERT-base (111 MB) hit new precision highs on clean blog prose. Even after fixing its tokenization and quantization bugs, it trailed our 12-layer 68 MB KB-BERT model by 10.1 percentage points on lowercase Swedish names (84.0% vs 94.1%), 16.5 points on sealed lowercase names (76.9% vs 93.4%) and ran 6x slower on CPU (914 s vs 150 s on SUC 3.0). Its tokenizer splits lowercase Swedish poorly, and compressing its embeddings threw away too much of what it had learned. Keeping the larger ModernBERT model as a *teacher* during training while shipping 68 MB KB-BERT as the runtime model gave us higher recall at 10 ms per text.
2. **A free check killed a heavy quantization idea.** Before spending 30 to 50 compute units on quantization-aware training for 4-bit weights, a zero-compute script compared our full-precision and 4-bit predictions across 13,309 texts. They agreed almost everywhere (mean KL divergence 0.0042) and 4-bit matched full precision, because the sensitive classifier and projection layers already stay in full precision. Hypothesis closed at zero GPU cost.
3. **A tiny decoding rule beat a heavier training loss.** Adding a sequence-level training loss (CRF + boundary Dice) nudged clinical precision up slightly, but hurt imbalanced classes: rare surname recall dropped from 95.2% to 84.0% and training ran half as fast. A zero-training decoding rule at inference that simply blocks impossible label jumps (hard-BIO Viterbi) gave +0.56 percentage points on person F1 with lower over-masking instead.
4. **Evals caught two real pipeline bugs.** Running the ModernBERT candidate through the shipped JS runtime exposed an unbound `tokenizer.decode` call in `@maskera/ner` that silently threw a `TypeError` on every chunk under `@huggingface/transformers@4.2.0`. The same pass found a whitespace-prefix mismatch between training and inference that broke the first word of a sentence. Both were fixed at the root in the pipeline instead of hidden behind a threshold tweak.

## Frozen contracts

Benchmarks rot when READMEs, model cards, whitepapers and websites are edited by hand. In [maskera](https://github.com/joelhagvall/maskera), [`docs/benchmark-release.json`](https://github.com/joelhagvall/maskera/blob/main/docs/benchmark-release.json) is the single machine-readable release contract.

Every build checks that `README.md`, [`docs/BENCHMARKS.md`](https://github.com/joelhagvall/maskera/blob/main/docs/BENCHMARKS.md), package docs, model pins, demo metadata and the whitepaper match that contract. Release CI reruns `pnpm eval:release` and checks two frozen SHA-256 checksums: one locking the corpora, scorers and runtime code, and one locking the exact package versions that run the evaluation. Live canaries also compare npm, Hugging Face, GitHub and `maskera.dev`; any mismatch fails the deploy.

## What I actually do

I don't hand-label sentences or watch loss curves. I decide where the boundaries are: what data is allowed in, which holdouts stay sealed, what counts as a real improvement at matched over-masking, and when a simpler method beats a fancier one.

Agents can run 270 experiments in two weeks. The harness decides which one ships.

---

Part of [Joel Hägvall](https://joelhagvall.com/) · [All pages](https://joelhagvall.com/llms.txt) · Contact: work@joelhagvall.com
