---
layout: page
description: Products I built by directing AI coding agents, with what each one does for its users, the AI engineering inside it, and how agents built it.
icon: fas fa-briefcase
order: 1
---

I build software products as a one-person studio, Reliable Coding. Claude Code agents write most of the code. I own the product decisions, the specs, the architecture, and the checks an agent's change has to pass before it ships.

Each project below covers 3 things: what it does for the person using it, the AI engineering inside it, and how agents built it.

[MySituation](#mysituation) · [Metronome Online](#metronome-online) · [BlockBarking](#blockbarking) · [Manifest Bestie](#manifest-bestie) · [Outperformer OS](#outperformer-os) · [Voice and vision agent](#voice-and-vision-agent-on-livekit) · [X to Obsidian](#x-to-obsidian) · [YouTube Comments Extractor](#youtube-comments-extractor)

## MySituation

[mysituation.app](https://mysituation.app) · Live web app · Next.js, TypeScript, zod, Stripe

![The MySituation landing page: a headline reading "Think through a hard decision without going in circles" above a text box for describing the decision](/assets/img/portfolio/mysituation-landing.webp){: w="1600" h="1000" .shadow }
_The landing page of the November 2026 release._

MySituation is for someone stuck on a hard personal decision, such as a job offer in another city or a money problem with a partner. They describe it the way they would tell a friend and answer at most 4 questions. The report reads their situation through 4 to 7 mental models, chosen from a bank of 64, and ends with exactly 3 things to do in the next 2 weeks.

**For the customer**

- The first analysis needs no account and no card. The server holds a credit before it calls the model and spends it only when the report succeeds, so a failed analysis costs the customer nothing.
- MySituation asks only the questions whose answers would change the report. The report also names what the person left out, such as the option they dismissed early or the assumption their whole plan rests on.
- A voice-and-claims checker fails the build on copy that would oversell the product: therapy language, claims to replace a professional, and claims of accuracy.

![A section of the MySituation landing page showing two sentences from a user's story and two things the story never mentioned](/assets/img/portfolio/mysituation-left-out.webp){: w="1600" h="864" .shadow }
_The report looks for what the story leaves out as well as what it says._

**AI engineering**

- 4 model vendors (Anthropic, OpenAI, Google Gemini and Moonshot) sit behind one provider interface in a shared TypeScript core. In production, a missing provider setting stops the request; it never falls back to a canned report.
- A crisis filter of 18 patterns runs before any model call. An intake stage then sends each story to analysis, to crisis resources, to an out-of-scope reply, or to a safety stop, and only an accepted story reaches the analysis stage, which runs on the deeper model tier.
- One zod schema produces both the response validator and the JSON Schema sent to the model, and it enforces the product's shape: 4 to 7 models, 3 steps, at most 4 questions. A reply that fails validation gets 1 repair attempt within a time limit.
- An eval suite of 33 cases, 10 of them safety cases, grades the analysis with deterministic checkers and a model judge. A second collection path runs the app's own pipeline code against a live model, so the evals also cover the code path customers use.
- Prompt-cache breakpoints sit after the shared preamble and after the reference material for the family of mental models the story was routed to, and a per-model price table estimates the cost of each analysis.

**Agentic coding**

- Specs are checked like code. A linter requires every spec that is in progress or shipped to name its tests, and every test to name its spec back. There are 42 specs.
- Every pull request runs type checks, the test suites of 5 workspaces (69 test files) and the voice checker in CI. A second CI job runs the Stripe path from checkout to fulfilment on Stripe test clocks.
- A plan-orchestrator skill in the repository splits an implementation plan into small work packages for subagents scoped to one area (shared core, web, iOS, prompts and evals), and every subagent call names the model it runs on.

## Metronome Online

[metronomeonline.app](https://metronomeonline.app) · Live web app · Next.js, React, TypeScript, Web Audio API

![The Metronome Online app showing tempo, time signature, practice timer and beat accent controls](/assets/img/portfolio/metronome-online.webp){: w="1600" h="1112" .shadow }

Metronome Online is a free metronome that runs in the browser, from 40 to 300 BPM, with time signatures, subdivisions, accents, tap tempo and a practice timer. In the 30 days to November 22, 2026, Google Analytics counted 4,556 active users, 3,549 of them new.

**For the customer**

- The page opens straight to a working metronome, with no account. Beats are scheduled on the Web Audio clock 0.12 seconds ahead, so the tempo holds steady instead of drifting the way JavaScript timers do.
- The app is in English and Spanish, with 468 strings per language, hreflang tags, and pages for common tempos and time signatures in both languages. 516 of those 3,549 new users had their browser set to Spanish.
- When a user reported that the beat froze after a time-signature change, I traced the bug to a commit 14 months old, wrote a postmortem, and added property-based tests with fast-check.

**AI engineering and agentic coding**

- It started as an AI-generated v0 prototype, committed on September 16, 2025. 273 commits later it is a production app that I built by directing Claude Code agents.
- The repository's agent rules require a spec in the same change as any behaviour change and leave product decisions to a human. The record so far is 32 specs, 19 architecture decision records and 5 postmortems.
- tdd-guard stops an agent from writing code before a failing test exists, and the production build runs the spec checker, the type checker and 105 test files before Vercel deploys it.
- 7 agent definitions in the repository, among them an SEO analyst, a click-through optimiser and a growth-experiment planner, handle growth work. The site serves `/llms.txt` and a Markdown copy of each article for AI assistants.

## BlockBarking

[blockbarking.com](https://blockbarking.com) · Live web app · Next.js 15, React 19, Web Audio API, Polar

![The BlockBarking player: 5 sound choices, a large Play button with a volume ring, and sliders for brightness, bark pitch and block strength](/assets/img/portfolio/blockbarking.webp){: w="1600" h="1112" .shadow }

BlockBarking is for people kept awake by a neighbor's dog. It plays 5 noise sounds shaped for barking heard through a wall, a closed window or an open window, and the listener tunes the sound until the bark stops standing out. It is free for 3 days from the first Play, then a one-time payment.

**For the customer**

- To choose who to sell to first, I collected 333 verbatim quotes from App Store reviews of 11 sound apps, YouTube comments and Reddit threads, then scored 37 possible audiences on 6 criteria fixed before the scoring started. Barking won on search demand, on the quotes, and because the 5 sounds were already tuned for it.
- Snoring, tinnitus, baby sleep and calming a dog were ruled out on medical-device and safe-volume grounds, and the product's word list bans promises such as "noise cancelling" and "soundproof".
- There are no ads, no sign-up and no card for the trial. No paid ad runs until 2 checks pass: a listening test against real barking, and a full night of playback on a locked phone.

**AI engineering and agentic coding**

- The site went from its first commit on November 17, 2026 to a live payment flow on November 18: 38 commits, 12 merged pull requests and 41 test files in 5 days.
- The sound is synthesized. Seeded noise runs through biquad filters into a 60-second loop that plays as a Web Audio buffer, because `<audio loop>` leaves a gap in Chromium. A Claude subagent for sound design works under hard constraints (a seamless loop, a peak at −1 dBFS, the same output for the same seed), and a measurement script logs each preset's render time and loop seam.
- Claude agents ran the customer research and the audience scoring, and the paper that chose the first audience went through 2 independent cold reviews.

## Manifest Bestie

[App Store](https://apps.apple.com/us/app/manifest-bestie/id6759116971) · iPhone app, client work · Expo, React Native, Cloudflare Workers

![The Manifest Bestie listing on the App Store, with the app icon and 4 screenshots of the app](/assets/img/portfolio/manifest-bestie-app-store.webp){: w="1600" h="1356" .shadow }

Manifest Bestie is a daily manifestation and affirmation app for iPhone. I built it for a client in 1 month with Claude Code agents. The client owns the product and publishes it on the App Store.

**For the customer**

- The client wanted no tracking and no server to maintain. The architecture below follows from that decision.

**AI engineering**

- The app calls a language model without the provider's API key ever shipping inside it. Apple App Attest, backed by the Secure Enclave, proves that each request comes from a genuine install of the app.
- A Cloudflare Worker verifies the attestation at the edge and resists replay with per-key counters and short-lived nonces stored in Cloudflare KV. Only then does it call the model, through Cloudflare AI Gateway, with per-IP rate limits.

## Outperformer OS

[outperformeros.com](https://outperformeros.com) · In development, public waitlist · Rails 8, Inertia, React 19

![The Outperformer OS waitlist page with the headline "You're meant for more. But you need a new mindset." and a first screen asking "What have you been putting off?"](/assets/img/portfolio/outperformer-os.webp){: w="1600" h="1000" .shadow }

Outperformer OS is a daily app for people who keep planning and never ship. It is in development, and the public site is a waitlist.

**For the customer**

- The first screen asks one question, "What have you been putting off?", and the answer becomes the mission the rest of the app is built around.

**AI engineering and agentic coding**

- Agents can propose architecture decisions but cannot accept them. A pre-commit linter holds the 18 decision records to a numbered, linked format and refuses an Accepted record without a named human in its `ratified_by` field.
- Each rule in a second pre-commit linter guards against a test failure that really happened and records its date and symptom. One rule requires a Chromium flag because, without it, a headless browser hung whole test examples at about 95% CPU on July 10, 2026.
- The app is a Rails 8 monolith with Inertia and React 19, chosen over a separate SPA and API. The frontend has 5 layers (domain, application, infrastructure, ui, pages), and session authentication with password, Google and magic links is written without an auth gem. There are 374 automated tests across RSpec, Minitest and Vitest.

## Voice and vision agent on LiveKit

Prototype · [Architecture write-up](/posts/architecting-a-live-agent-with-livekit-my-findings-for-a-basic-rag-arcthitecture/) · Expo, React Native, Python, LiveKit

![Architecture diagram: an Expo app talks to a LiveKit server over WebRTC, and a Python agent worker runs speech-to-text, an LLM with tools, and text-to-speech](/assets/img/2026-01-15-architecting-a-live-agent-with-livekit-my-findings-for-a-basic-rag-arcthitecture/LiveKit-architecture-pipeline.jpeg){: w="1408" h="768" .shadow }
_The architecture diagram from the write-up._

A mobile app that listens, looks and talks back. An Expo client streams the microphone and camera over WebRTC to a Python agent, which answers out loud.

**AI engineering**

- The voice pipeline runs Deepgram nova-3 for speech to text, Gemini 3 Flash for the answer and Cartesia sonic-2 for speech, with Silero voice-activity detection and a multilingual turn detector.
- When the user finishes a turn, the agent attaches the latest camera frame, resized to 1024 by 1024, to the model's context.
- In the write-up's design, the model reaches data through typed tool calls. Every voice turn already pays for speech to text, the model and speech, so only the turns that need data pay for a lookup.

**Agentic coding**

- Lint enforces the architecture across 7 layers. The domain and application layers cannot import React, React Native or Expo, and screens cannot use 14 raw React Native components, so an agent has to build UI from the design system.
- The LiveKit SDK sits behind a port: 1 of the 69 source files imports it.
- A session manager keeps the WebRTC connection alive through React StrictMode's double mount, with refs as the source of truth and a 5-state connection machine.

## X to Obsidian

[github.com/jgonzalezd/x-article-2-obsidian-md](https://github.com/jgonzalezd/x-article-2-obsidian-md) · [Write-up](/posts/i-built-an-x-to-obsidian-button/) · Open source · Chrome and Brave extension

![The X to Obsidian extension popup](/assets/img/2026-03-31-x-to-obsidian/extension-popup.png){: w="2072" h="1304" .shadow }

A browser extension that turns an X.com article, a single post or a thread into Markdown ready for Obsidian: YAML front matter (title, author, date, source, tags, and the likes, reposts, bookmarks and views), the body, and its images and videos, packaged in a zip to drop into a vault. I built it because I save long posts into my notes, and clean files are what make them searchable and usable by AI tools later. The [write-up](/posts/i-built-an-x-to-obsidian-button/) covers how it works.

- Images and videos land where they appeared in the original. X plays an article's videos from a `blob:` URL, so the extension looks up each MP4 by its media id in the copy of the page X serves to logged-out visitors and saves it at 720p. A video it can't fetch becomes a link back to X.
- X.com's Content Security Policy blocks the zip library, so the extension injects JSZip before its content script runs.

## YouTube Comments Extractor

Private repository · Chrome extension (Manifest V3) · JavaScript, Playwright

A Chrome extension that saves a YouTube video's comments and replies to a JSON file, with each reply nested under the comment it answers. On a video YouTube lists at 5,066 comments, it captured about 4,280 top-level threads and 680 replies, nested up to 6 levels deep, in about 2 minutes. YouTube leaves deleted and hidden comments out of its responses, which is consistent with the gap.

**How it works**

- It reads YouTube's internal Innertube API instead of the page. A script that loads with the page captures YouTube's own comment responses, and the extension then requests every page of threads and replies itself.
- The API returns replies as a flat list with a depth number. The extension rebuilds the tree from each reply's depth and the @-mention it starts with.
- An earlier version captured only 988 threads and 441 replies, the set YouTube shows under Top comments. A second pass sorted by Newest first raised the capture to the numbers above.
- A Stop button ends the run and saves what it has collected so far.

**Agentic coding**

- I built it with Claude Code. The first version read the comments from the page, and YouTube's lazy-loaded comment list kept breaking it in new ways, so on the second day it moved to the Innertube API. The 5 postmortems from those 2 days, and a retrospective written with the agent, record why the page was the wrong layer.
- Playwright tests cover the response parser, a smoke test, stale popup state, a live 5-thread scrape and the Stop button.
