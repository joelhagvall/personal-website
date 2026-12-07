# How I Train and Verify a 68 MB Swedish NER Model Without Cheating

> Four tiers of locked holdouts, 270+ logged experiments, cryptographic release contracts, and the hypotheses that got falsified along the way.

- Author: Joel Hägvall
- Published: 2026-12-07
- Tags: ai, automation, evaluation

[Maskera](https://maskera.dev/en) masks Swedish personal data locally before text reaches an LLM, then restores the original values in the reply. It pairs deterministic rules with a 68 MB on-device Swedish NER model (`maskera-sv-ner`) running in the browser or Node via ONNX.

People look at the published benchmark table (97.1% recall on names, 93.6% on lowercase names, 97.6% on places, 95.6% on street addresses across four public Swedish corpora) and assume the hard part was training a model. It wasn't. The hard part was building an evaluation and research loop that agents can run continuously without overfitting the benchmarks, leaking real personal data into the weights, or letting published numbers drift from the actual artifact.

Just like with [my bookshelf touch panel](/blog/agents-ship-firmware), I don't hand-type every training script or babysit GPU runs. Agents write the pipeline code, launch headless Colab GPU sweeps, run diagnostics and log every candidate. My job is setting the guardrails, deciding which hypotheses are worth compute, and making sure the harness can't lie to us.

## Rules first, small model second

Before training anything, the first decision was what *not* to give a neural model.

Structured Swedish PII has real rules: personnummer and samordningsnummer have Luhn checksums and valid dates, organisationsnummer have format rules, and bankgiro, plusgiro, IBAN, phone numbers and emails follow deterministic patterns. All of that stays in `@maskera/core`, which has zero dependencies and runs synchronously.

The 68 MB NER model only handles what rules can't: free-text person names (including all-lowercase chat text), places, organisations and street addresses. When the two layers overlap, rules win. Adding ML where a deterministic validator is already exact just introduces noise you have to debug later.

## 100% synthetic data, enforced by hashes

Early rounds trained on public Swedish NER corpora. After v18 I threw that whole line out and started fresh from the pinned CC0 base model (`KBLab/bert-base-swedish-cased`). Zero customer text, zero scraped web pages, zero public NER datasets in training.

Every training split is generated synthetically from templates and multi-LLM Swedish prose pools in a private R&D repository (`maskera-training`), then passed through a fail-closed privacy chain whose verifiers live in the [public repo](https://github.com/joelhagvall/maskera/blob/main/docs/TRAINING_DATA_PROTECTION.md):

- `privacy_guard.mjs` scans every token and rejects any row containing a real-shaped identifier: personnummer, IBAN, bankgiro, phone number, email, URL, UUID, postcode or vehicle registration. Diagnostics only print the category, never the matched string.
- Every generated street address must carry an explicit synthetic marker (such as `Maskera`, `Provdata` or `Fiktiv`), because even a random street plus house number can resolve to a real property.
- `privacy_attestation.mjs` records SHA-256 hashes of the generator, the exact train and validation splits, every audit script and the pinned KB-BERT Hub revision into `privacy-attestation.json`.

Training, distillation, vocabulary trimming, ONNX export, quantisation and publication all validate that attestation. Appending an external corpus or hand-editing a training row breaks the manifest and stops the pipeline.

## Four tiers of holdouts so we cannot overfit

If you inspect the same benchmark 200 times, you will eventually tune for it, especially when an automated loop iterates faster than a human. To stop silent overfitting, evaluation is split into four tiers:

- **Tier 1 (Internal release gates):** Fast synthetic suites covering rare surnames, homograph names, street addresses, clinical text and curated edge cases. Runs automatically at the end of every GPU sweep.
- **Tier 2 (Primary independent benchmark, 23,980 texts):** Four public Swedish corpora I never wrote and never train on: SUC 3.0 test (cased and lowercased), SIC2 informal blogs, MultiCoNER v2 Swedish persons, and the Swedish rows of ai4privacy. We only look at aggregate label counts and error shapes, never raw rows.
- **Tier 3 (Locked sealed holdout, 15,427 texts):** UNER Talbanken and PUD, WikiANN Swedish, 1177 medical text and Riksarkivet SweNER-1800. Raw rows and per-text errors are strictly off limits. This tier only answers one question: did the gain on Tier 2 actually generalise?
- **Tier 4 (One-shot virgin blind sets, up to 36,066 texts):** Built fresh before a major release with 0.00% text overlap against every other tier and training split, locked read-only (`chmod -R a-w`) under a SHA-256 manifest, and evaluated exactly once to pick the release winner. Tier 4c was consumed to select v25 on December 4; the next release requires building a brand new Tier 4d.

## The autonomous loop: 271 logged experiments

Between November 25 and December 7 alone, the experiment ledger (`history.jsonl`) logged 271 runs alongside a canonical state document (`EXPERIMENT_STATE.md`). Every fresh agent session reads that state file first so it knows which hypotheses are live, which ones were already falsified and which holdouts are locked.

Headless scripts hunt for Colab GPUs (Blackwell G4 or A100), snapshot the repo, launch detached multi-seed distillation sweeps, pull back candidate ONNX checkpoints and grade them locally on CPU while the next GPU run is already warming up.

The discipline that saves both time and compute is ordering every idea behind the cheapest possible falsification gate: first a zero-compute diagnostic on existing logits if we can answer the question without training, then a cheap single-seed run, and only after that a multi-seed weight soup.

## What got falsified (and what actually broke)

The best proof that an evaluation harness works isn't the winning row in a table. It's how often it kills ideas you liked on paper, and how often it catches real bugs in the pipeline instead of patching around them.

Four concrete ones from the last few weeks:

1. **ModernBERT-base as student (falsified, kept as teacher).** On paper, a 22-layer Nordic ModernBERT-base (111 MB q4) looked like a clear upgrade over our 12-layer 68 MB KB-BERT student. It set all-time precision highs on clean blog prose. But even after fixing tokenization and quantization bugs, it trailed KB-BERT by 10.1 percentage points on lowercase Swedish names (84.0% vs 94.1%) and ran 6x slower on CPU, largely because its English-inherited Byte-BPE tokenizer splits lowercase Swedish words poorly, and low-rank SVD embedding compression wiped out 24% of its pretrained embedding energy. The pivot: keep `ModernBERT-large` as a distillation *teacher* and lock 68 MB CC0 KB-BERT as the *student*. Simpler, smaller, faster, and higher recall.
2. **Zero-compute diagnostics killed QAD before spending GPU budget.** Before spending 30 to 50 compute units on quantization-aware distillation for 4-bit weights, a zero-compute script compared fp32, q8 and q4 logits across 13,309 primary texts. Mean KL divergence was 0.0042, and q4 actually matched or slightly beat fp32 because our SVD projection and classifier head already stay in fp32. Hypothesis closed at zero GPU cost.
3. **Unweighted CRF + Dice loss lost to zero-cost Viterbi.** Training with an end-to-end linear-chain CRF and boundary Dice loss nudged clinical precision up slightly, but fought class weights under 90% non-entity token imbalance: rare surname recall dropped from 95.2% to 84.0% and training throughput halved. Running a zero-training, zero-byte hard-BIO Viterbi decode at inference instead gave +0.56 percentage points on PER F1 with lower over-masking.
4. **Evals caught two real runtime and tokenization bugs.** Running the ModernBERT candidate through the shipped JS runtime exposed an unbound `tokenizer.decode` call in `@maskera/ner` that silently threw a `TypeError` on every chunk under `@huggingface/transformers@4.2.0`. The same diagnostic pass found an `add_prefix_space=True` training/inference mismatch that broke sentence-initial words. Both were fixed at the root in the pipeline instead of hidden behind a threshold tweak.

## Frozen contracts: CI fails when numbers drift

Benchmarks rot fast when READMEs, model cards, whitepapers and websites are edited by hand. In [maskera](https://github.com/joelhagvall/maskera), [`docs/benchmark-release.json`](https://github.com/joelhagvall/maskera/blob/main/docs/benchmark-release.json) is the single machine-readable release contract.

Every build verifies that `README.md`, [`docs/BENCHMARKS.md`](https://github.com/joelhagvall/maskera/blob/main/docs/BENCHMARKS.md), package docs, model pins, demo metadata and the whitepaper match that contract. Release CI reruns `pnpm eval:release` and checks two frozen SHA-256 checksums: one locking the corpora, scorers and runtime source, and one locking the resolved dependency closure that runs the evaluation. Live canaries also compare npm, Hugging Face, GitHub and `maskera.dev`; any mismatch fails the deploy.

## What I actually do

I don't hand-label sentences or sit watching loss curves. I decide where the boundaries are: what data is allowed in, which holdouts stay sealed, what counts as a real improvement at matched over-masking, and when a simpler method beats a fancier one.

Agents can run 270 experiments in two weeks. The harness decides which one ships.

---

Part of [Joel Hägvall](https://joelhagvall.com/) · [All pages](https://joelhagvall.com/llms.txt) · Contact: work@joelhagvall.com
