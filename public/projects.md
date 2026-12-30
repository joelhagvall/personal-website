# Projects by Joel Hägvall

> Personal and academic projects: web apps, mobile apps and open-source work.

## Maskera

Local redaction of Swedish personal data before it reaches an LLM, with reversible placeholders restored in the reply.

- Status: Live · Open source · Browser extension
- Technologies: TypeScript, ONNX, Transformers.js, WebGPU, MCP, Browser Extension, Hugging Face, PyTorch
- Live: https://maskera.dev/en
- Source: https://github.com/joelhagvall/maskera

**Problem:** Pasting Swedish customer, patient or employee text into an LLM leaks personal data, and generic PII tools miss personnummer, addresses and lowercase names.

**Built:**

- Deterministic Swedish rules (@maskera/core) paired with a 68 MB q4 ONNX NER model running locally via Transformers.js (WebGPU or WASM).
- Reversible placeholders such as [NAMN_1] restored locally in the model's answer, plus a clinical profile for medical text.
- Three surfaces: MIT npm packages, a local MCP server, HTTP proxy and CLI (@maskera/mcp with PDF, DOCX and XLSX redaction), and a browser extension for Chrome, Edge and Firefox.
- 100% synthetic, SHA-256-attested training pipeline backed by a 4-tier holdout harness (up to 36k virgin blind texts), 270+ logged experiments and CI-enforced benchmark contracts.

**Proof:**

- Independent benchmarks across four public Swedish corpora (SUC 3.0, SIC2, MultiCoNER v2, ai4privacy): 97.1% recall on names (93.6% lowercase), 97.6% on places and 95.6% on addresses, vs 72.3% names and 47.0% addresses for Presidio + Swedish spaCy. [Benchmarks](https://github.com/joelhagvall/maskera/blob/main/docs/BENCHMARKS.md) [Whitepaper](https://maskera.dev/whitepaper.pdf) [Training & eval loop](https://joelhagvall.com/blog/autonomous-ner-eval-loop)
- Open source since August 2026, built through Hägvall Labs AB, with a live web demo, browser extension (Maskera Pro and Team), npm packages, Hugging Face model and technical whitepaper. [maskera.dev](https://maskera.dev/en) [Browser extension](https://maskera.dev/en/services) [npm](https://www.npmjs.com/package/maskera) [Hugging Face](https://huggingface.co/joelhagvall/maskera-sv-ner) [Hägvall Labs AB](https://hagvall-labs.com/en)

## mac-use

Sub-millisecond browser and desktop automation for AI agents on macOS, written in C, Objective-C, and Swift with no Python or Node runtime.

- Status: Live · Open source · MIT
- Technologies: C, Objective-C, Swift, Chrome CDP, MCP, macOS Accessibility, Vision OCR
- Source: https://github.com/joelhagvall/mac-use

**Problem:** Existing browser and desktop tools for AI agents steal window focus, move the cursor, pull in heavy Python or Node stacks, and dump thousands of tool-schema tokens into context.

**Built:**

- Native C, Objective-C, and Swift CLIs for Chrome CDP (0.46 ms React snapshots, 0.68 ms click-and-diff), background logged-in Safari tabs via pipelined AppleEvents, and macOS Accessibility diffs, Vision OCR, and focus-free window tiling.
- A 6-tool stdio MCP server (mac-use-mcp) at 738 tokens in tools/list, with built-in safety guards blocking form submits, payments, and deletes unless --allow-submit is passed.

**Proof:**

- 189 same-Mac head-to-head trials in mac-agent-bench (Claude Sonnet, Quartz cursor tracking, 11 non-destructive tasks): 78/78 passed with 0 focus switches and 0 cursor moves, 47% lower total cost than Hunch (both 45/45), and 1.93x-4.33x faster than Godspeed and Faster Mac Use on the shared 18/18 slice. [Benchmarks](https://github.com/joelhagvall/mac-use/blob/main/BENCHMARKS.md) [mac-agent-bench PR](https://github.com/PrithviSeran/mac-agent-bench/pull/1)
- 8x faster than Playwright and 9x faster than Puppeteer on React snapshots, 59x faster than Playwright on toggle-and-diff, 87x faster than agent-browser on 4-tab snapshots, and 56-96% fewer output tokens than Chrome DevTools MCP. [GitHub](https://github.com/joelhagvall/mac-use)

## Rundvy

Interactive browser-native 3D property and venue tours for hotels, cabins, saunas and new real-estate developments.

- Status: Live · Commercial product
- Technologies: TypeScript, Three.js, WebGL, Vite, Cloudflare Pages
- Live: https://rundvy.com/en/

**Problem:** Static photos rarely show how a cabin, sauna, pier or new residential quarter actually sits in its terrain, and 360 scans require on-site photography of finished buildings.

**Built:**

- Real-time WebGL and Three.js scenes built from existing photos or architectural drawings, including unbuilt projects.
- Live Day, Sunset and Night lighting switches, clickable location hotspots and poster-first iframe embedding with zero visitor cookies.

**Proof:**

- Live at rundvy.com with four public interactive 3D showcase environments, built through Hägvall Labs AB. [rundvy.com](https://rundvy.com/en/) [Hägvall Labs AB](https://hagvall-labs.com/en)

## Jarvis Panel

A 7-inch touch screen in my bookshelf with its own voice assistant. Say "Hey Jarvis" and it books the laundry room, adds events to my iCloud calendar and plays music, and at a glance it shows the metro, the weather and what is going on at home.

- Status: Runs at home daily · Open source
- Technologies: ESP32-P4, C++, ESPHome, LVGL, Python, Home Assistant, Claude, Raspberry Pi
- Source: https://github.com/joelhagvall/jarvis-panel

**Problem:** I wanted a screen at home as fast as the one in a Tesla, that I can talk to, without a Big Tech speaker or trackers. My laundry room and gym booking sites have no open API.

**Built:**

- Hardware: an off-the-shelf Waveshare ESP32-P4 7-inch touch board. [Waveshare ESP32-P4-WIFI6-Touch-LCD-7B](https://www.waveshare.com/esp32-p4-wifi6-touch-lcd-7b.htm)
- Firmware and UI: C++ with ESPHome and LVGL, with the wake word running locally on the screen.
- Server: a Home Assistant integration and Python on a Raspberry Pi 5, where a Claude agent has tools for the calendar, the laundry room, SL, the weather and Spotify.
- No ports open to the internet.

**Proof:**

- Album cover when skipping with the panel's buttons: 3 s to under 0.15 s, measured on the screen.
- Boot: 10.2 s to 7.7 s.
- AI agents flash every build and test it on the real hardware: they tap the screen over Wi-Fi, take screenshots and stop a build that got slower.
- 1,100+ automated tests run before every install.

## Data Wipe Mailer

A privacy-focused web app that helps Swedish citizens send General Data Protection Regulation (GDPR) Article 17 deletion requests.

- Technologies: TypeScript, Next.js, Tailwind CSS, shadcn/ui
- Live: https://data-wipe-mailer.vercel.app
- Source: https://github.com/joelhagvall/data-wipe-mailer

**Problem:** Getting removed from data brokers means finding each site's process and writing the same request over and over.

**Built:**

- A client-side Next.js app that prepares a GDPR Article 17 request for each data broker.
- Personal data stays in the browser and is never sent to a server.

**Proof:**

- LinkedIn launch post: 200,000+ views, 2,300+ reactions, 168 comments. [LinkedIn](https://www.linkedin.com/posts/joel-h%C3%A4gvall-810601147_sweden-is-one-of-the-few-countries-where-activity-7393215112825892864-88Yf?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOBw0wBEi2wQSiatRzxAKJ2zpXZfInx2iI)
- DFRI, the Swedish digital rights nonprofit, links to it in its privacy guide. [DFRI](https://www.dfri.se/sv/engagera-dig/hur-tar-jag-bort/)
- Reddit users tried it and called it useful. One got several automated replies within three minutes. [Reddit](https://www.reddit.com/r/sweden/comments/1qqd4jp/hur_jag_raderade_mig_fr%C3%A5n_sidor_som_ratsit_mrkoll/)
- Another Reddit user shared it on their own as a reminder to clean up people-search sites. [Reddit](https://www.reddit.com/r/sweden/comments/1vomcas/v%C3%A4nlig_p%C3%A5minnelse_s%C3%A5_g%C3%B6r_du_f%C3%B6r_att_radera_din/)

## Under Stockholm

The whole Stockholm metro in the browser: walk the platforms and ride the trains through all 100 stations.

- Status: Live · Open source
- Technologies: TypeScript, three.js, Rapier, WebGL, Vite, Bun
- Live: https://understockholm.com
- Source: https://github.com/joelhagvall/under-stockholm

**Problem:** A metro you can explore in the browser has to feel like the real one, be shared between visitors and still load fast on a phone.

**Built:**

- TypeScript, three.js and Rapier, no game engine.
- Stations, textures and sounds are generated.
- Trains follow a shared timetable or SL's live metro data.

**Proof:**

- Playable at understockholm.com, source code public on GitHub. [Under Stockholm](https://understockholm.com) [GitHub](https://github.com/joelhagvall/under-stockholm)
- Presented live on stage at Claude Founder House Stockholm, Anthropic's event for 350+ founders and builders, in October 2026. [Anthropic](https://www.anthropic.com/events/claude-founder-house-stockholm) [LinkedIn](https://www.linkedin.com/posts/chiaramassironi_last-wednesday-we-welcomed-over-350-founders-ugcPost-7518616074645504000-G5nH/)
- Covered by Feber, a Swedish tech news site, as a simulator where you ride along or drive the train. [Feber](https://feber.se/spel/utforska-stockholms-tunnelbana-i-webbsimulator/496748/)
- Reddit launch post in r/tunnelbana: 85,000+ views, 440+ upvotes, 60+ comments. [Reddit](https://www.reddit.com/r/tunnelbana/comments/1wsdlik/under_stockholm_hela_tunnelbanan_i_webbl%C3%A4saren/)
- LinkedIn launch post: 81,000+ impressions, 990+ reactions, 110+ comments. [LinkedIn](https://www.linkedin.com/posts/joel-h%C3%A4gvall-810601147_nu-kan-man-%C3%A5ka-hela-stockholms-tunnelbana-ugcPost-7511337127058690048-Tqy8/)

## ResiliaAI

An AI-powered resilience and crisis preparedness platform for housing associations and organizations.

- Status: Part-time, pre-launch venture
- Technologies: React, TypeScript, TanStack, Supabase, PostgreSQL, Vercel AI SDK, OpenRouter, Berget AI, Hugging Face, RAG, AI Agents

**Problem:** A three-person venture needed one engineer to turn the product concept into a testable pre-launch platform.

**Built:**

- The React and TypeScript product, APIs and PostgreSQL data layer.
- AI orchestration and workflow automation.
- Tests, continuous integration, delivery and hosted development environments.

**Proof:**

- Sole engineer, from product decisions to implementation and release preparation.

## J.A.R.V.I.S

A private macOS assistant that connects local AI with personal notes, tools, and everyday workflows.

- Technologies: SwiftUI, Ollama, MCP
- Source: https://github.com/joelhagvall/jarvis-chat

**Problem:** Personal notes and everyday tools live in separate apps. A cloud assistant would also expose private context.

**Built:**

- I built the app with SwiftUI, Ollama, and Model Context Protocol servers for iCloud Notes and Stockholm public transit.

**Proof:**

- The working macOS app reads notes and calls tools without cloud model dependencies. [GitHub](https://github.com/joelhagvall/jarvis-chat)

## Tor Onion Site Scraper

A Python crawler and analysis pipeline developed for my bachelor thesis at Stockholm University.

- Technologies: Python, Tor, matplotlib, pandas, beautifulsoup
- Source: https://github.com/joelhagvall/tor-onion-site-scraper

**Problem:** The thesis needed repeatable data collection from cybercrime services hosted on Tor onion sites.

**Built:**

- I built a crawler that retrieves pages, extracts structured data, exports CSV files, and supports analysis with pandas and matplotlib.

**Proof:**

- Stockholm University published the thesis, and the crawler source code is public. [DiVA](https://su.diva-portal.org/smash/record.jsf?pid=diva2%3A1955538) [GitHub](https://github.com/joelhagvall/tor-onion-site-scraper)

## Carspotter

A student-built social app where car enthusiasts can log sightings, map cars, earn achievements, and browse profiles.

- Technologies: Flutter, Google Maps API, Plate Recognizer API, Firebase
- Source: https://github.com/joelhagvall/PVT15-Project

## Spotify Playlist Generator

A Python desktop app that creates randomized playlists through the Spotify API.

- Technologies: Python, PySimpleGUI, Spotify API
- Source: https://github.com/joelhagvall/spotify-random-playlist-generator

---

Part of [Joel Hägvall](https://joelhagvall.com/) · [All pages](https://joelhagvall.com/llms.txt) · Contact: work@joelhagvall.com
