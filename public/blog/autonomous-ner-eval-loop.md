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

Swedish personnummer and samordningsnummer have Luhn checksums and valid dates. Organisationsnummer, bankgiro, plusgiro, IBAN, phone numbers and emails follow deterministic patterns. All of that stays in `@maskera/core`, which has zero dependencies and runs synchronously.

The 68 MB NER model only handles what rules can't: free-text names (including all-lowercase chat text), places, organisations and street addresses. On overlap, rules win. Adding ML where a validator is already exact just adds noise you have to debug later.

## 100% synthetic data, enforced by hashes

Early rounds trained on public Swedish NER corpora. After v18 I threw that whole line out and started fresh from the pinned CC0 base model (`KBLab/bert-base-swedish-cased`). Zero customer text, zero scraped web pages, zero public NER datasets in training.

Training splits come from synthetic generators and multi-LLM Swedish prose pools in a private R&D repo (`maskera-training`), checked by a fail-closed chain whose verifiers live in the [public repo](https://github.com/joelhagvall/maskera/blob/main/docs/TRAINING_DATA_PROTECTION.md):

- `privacy_guard.mjs` scans every token and rejects any row containing a real-shaped identifier (personnummer, IBAN, bankgiro, phone, email, URL, UUID, postcode or vehicle registration). Diagnostics print only the category, never the matched string.
- Every generated street address must carry an explicit synthetic marker (`Maskera`, `Provdata` or `Fiktiv`), because even a random street plus house number can resolve to a real property.
- `privacy_attestation.mjs` writes SHA-256 hashes of the generator, the exact train and validation splits, every audit script and the pinned KB-BERT Hub revision into `privacy-attestation.json`.

Training, distillation, vocabulary trimming, ONNX export, quantisation and publication all validate that attestation. Appending an external corpus or hand-editing a row breaks the manifest and stops the build.

## Four tiers of holdouts

If you inspect the same benchmark 200 times, you tune for it, especially when an automated loop iterates faster than a human. Each tier enforces a stricter blindness rule than the one above it:

- **Tier 1 (Internal release gates):** Fast synthetic suites covering rare surnames, homographs, addresses, clinical text and curated edge cases. Runs automatically at the end of every GPU sweep.
- **Tier 2 (Primary independent, 23,980 texts):** SUC 3.0 test (cased and lowercased), SIC2 informal blogs, MultiCoNER v2 Swedish persons, and ai4privacy Swedish rows. We inspect only aggregate label counts and error shapes, never raw rows.
- **Tier 3 (Locked sealed holdout, 15,427 texts):** UNER Talbanken and PUD, WikiANN Swedish, 1177 medical text and Riksarkivet SweNER-1800. Raw rows and per-text errors are off limits; this tier only confirms whether Tier 2 gains generalise.
- **Tier 4 (One-shot virgin blind, up to 36,066 texts):** Built fresh before a major release with 0.00% overlap against every other tier and training split, locked read-only (`chmod -R a-w`) under a SHA-256 manifest, and evaluated once to pick the winner. Tier 4c picked v25 on December 4 and was retired; the next release requires a fresh Tier 4d.

## 271 logged experiments

Between November 25 and December 7, the experiment ledger (`history.jsonl`) logged 271 runs alongside a canonical state file (`EXPERIMENT_STATE.md`). Every fresh agent session reads that file first so it knows which hypotheses are active, which ones were already falsified and which holdouts are locked.

Headless scripts hunt for Colab GPUs (Blackwell G4 or A100), snapshot the repo, launch detached multi-seed distillation sweeps, pull back candidate ONNX checkpoints and grade them locally on CPU while the next GPU run warms up.

Every idea starts at the cheapest falsification gate: a zero-compute diagnostic on existing logits first, then a single-seed run, and only after that a multi-seed weight soup.

## What got falsified

The best proof that a harness works is how often it kills ideas you liked on paper.

<img src="/media/autonomous-ner-eval-loop-falsified.svg" alt="Comparison chart showing 68 MB KB-BERT 12L outperforming 111 MB ModernBERT-base 22L across Primary lowercase names (94.1% vs 84.0%), Sealed lowercase names (93.4% vs 76.9%), and Sealed ORG recall (72.4% vs 59.4%), while running 6x faster on CPU." width="640" height="308" loading="lazy" />

1. **ModernBERT-base as student (falsified, kept as teacher).** A 22-layer Nordic ModernBERT-base (111 MB q4) set all-time precision highs on clean blog prose. Even after fixing tokenization and quantization bugs, it trailed our 68 MB CC0 KB-BERT student by 10.1 percentage points on lowercase Swedish names (84.0% vs 94.1%), 16.5 points on sealed lowercase names (76.9% vs 93.4%) and ran 6x slower on CPU (914 s vs 150 s on SUC 3.0), because Byte-BPE splits lowercase Swedish poorly and low-rank SVD cut 24% of its embedding energy. Keeping `ModernBERT-large` as a distillation *teacher* and locking 68 MB KB-BERT as the *student* gave us higher recall at 10 ms/text.
2. **Zero-compute diagnostics killed QAD before spending GPU budget.** Before spending 30 to 50 compute units on quantization-aware distillation for 4-bit weights, a zero-compute script compared fp32, q8 and q4 logits across 13,309 primary texts. Mean KL divergence was 0.0042, and q4 matched or slightly beat fp32 because our SVD projection and classifier head already stay in fp32. Hypothesis closed at zero GPU cost.
3. **Unweighted CRF + Dice loss lost to zero-cost Viterbi.** Training with an end-to-end linear-chain CRF and boundary Dice loss nudged clinical precision up slightly, but fought class weights under 90% non-entity token imbalance: rare surname recall dropped from 95.2% to 84.0% and training throughput halved. A zero-training, zero-byte hard-BIO Viterbi decode at inference gave +0.56 percentage points on PER F1 with lower over-masking instead.
4. **Evals caught two real runtime and tokenization bugs.** Running the ModernBERT candidate through the shipped JS runtime exposed an unbound `tokenizer.decode` call in `@maskera/ner` that silently threw a `TypeError` on every chunk under `@huggingface/transformers@4.2.0`. The same diagnostic pass found an `add_prefix_space=True` training/inference mismatch on sentence-initial words. Both were fixed at the root in the pipeline instead of hidden behind a threshold tweak.

## Frozen contracts

Benchmarks rot when READMEs, model cards, whitepapers and websites are edited by hand. In [maskera](https://github.com/joelhagvall/maskera), [`docs/benchmark-release.json`](https://github.com/joelhagvall/maskera/blob/main/docs/benchmark-release.json) is the single machine-readable release contract.

Every build checks that `README.md`, [`docs/BENCHMARKS.md`](https://github.com/joelhagvall/maskera/blob/main/docs/BENCHMARKS.md), package docs, model pins, demo metadata and the whitepaper match that contract. Release CI reruns `pnpm eval:release` and checks two frozen SHA-256 checksums: one locking the corpora, scorers and runtime source, and one locking the resolved evaluation dependency closure. Live canaries also compare npm, Hugging Face, GitHub and `maskera.dev`; any mismatch fails the deploy.

## What I actually do

I don't hand-label sentences or watch loss curves. I decide where the boundaries are: what data is allowed in, which holdouts stay sealed, what counts as a real improvement at matched over-masking, and when a simpler method beats a fancier one.

Agents can run 270 experiments in two weeks. The harness decides which one ships.

---

Part of [Joel Hägvall](https://joelhagvall.com/) · [All pages](https://joelhagvall.com/llms.txt) · Contact: work@joelhagvall.com
