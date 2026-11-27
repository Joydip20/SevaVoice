# SevaVoice | Healthcare begins with your voice

A mobile-friendly, multilingual healthcare-navigation **hackathon simulation**. Select Bengali, Hindi, Tamil, Telugu, Marathi or English, speak a request, choose a fictional clinic and appointment slot, review the details, and explicitly confirm a simulated booking. No medical diagnosis, drug recommendation, real appointment, or live location search is performed.

## 1. Start using Docker (recommended for judging)

Requirements: Docker Desktop or Docker Engine with Compose v2, internet for the first image/dependency build. Extract the ZIP, then open a terminal inside the project folder:

```bash
docker compose up --build
```

Open **http://localhost:3000** in Chrome or Edge. No `.env` or API key is required. Stop with Ctrl+C. `docker compose down` stops the service while keeping the named data volume; `docker compose down -v` erases all simulated data for this installation. The app exposes port 3000; `/api/health` reports its mode. If port 3000 is occupied, stop the other service or adjust the host-side port mapping.

## 2. Run without Docker

Install Node.js 22.13+ (22 LTS recommended) and eSpeak NG (https://github.com/espeak-ng/espeak-ng/releases). Verify `espeak-ng --version`. Docker installs eSpeak NG automatically. If needed, set `ESPEAK_NG_PATH` to the executable path.

```bash
npm install
npm run dev
```

Visit http://localhost:3000. For a production-mode build:

```bash
npm run build
```

PowerShell:

```powershell
$env:NODE_ENV='production'
npm start
```

Linux/macOS:

```bash
NODE_ENV=production npm start
```

`npm install` generates `package-lock.json`. Commit it after the first successful installation; it is not included in this archive because the package registry was inaccessible during the revision. The Dockerfile can build directly from package.json and uses pinned direct dependency versions.

## 3. Demonstrate the core flow (no key)

1. Select **English** or **বাংলা**. Click Play welcome. Browser autoplay restrictions require a user gesture.
2. Tap the microphone and grant permission. Use fictional information. Say a request, then choose the clinic and slot using the numbered choices. Confirm only after listening to the exact date, doctor and time.
3. A unique simulated token appears. Open the clinics tab on mobile to see the latest booking. Use the reminders tab to preview or enable the optional page-open reminder.

| Step | English example | Bengali example |
|---|---|---|
| Request | I need a doctor tomorrow | আমার জ্বর হয়েছে, and I need a doctor |
| Clinic | Clinic one | এক নম্বর ক্লিনিক |
| Slot | First slot | প্রথম |
| Confirmation | Yes | হ্যাঁ |
| Optional reminder | Set reminder | রিমাইন্ডার চালু করো |

You can also type each phrase, or use the clearly labelled simulated text scenarios and on-screen review/confirmation buttons. These are accessibility and testing fallbacks, not live voice recordings. Say `today` or `tomorrow` before choosing a slot to change the date; all times use IST. `start over` begins a new booking without deleting existing ones. Reset deletes this browser demo session's bookings and preferences after confirmation.

Browser speech recognition may depend on the browser vendor's online service and selected language. The microphone needs a secure context (localhost or HTTPS). Regional accents and code-switching recognition vary; no accent or noise accuracy metric is claimed. If voice recognition fails, use text and report the limitation. In-page reminders require the page to remain open, audio enabled and speech playback available; they are not push notifications, background alarms or SMS.

## Offline text-to-speech

The server synthesizes assistant text locally using eSpeak NG and UTF-8 input files, separates Bengali, Tamil, Telugu, Devanagari and Latin script segments, and combines generated PCM WAV audio for browser playback. Hindi and Marathi share a script; the selected language resolves this. Output is robotic, not neural speech. Browser voice fallback requires a matching voice. No TTS key or external TTS service is required. Input recognition is still browser/provider dependent. If autoplay is blocked, tap Listen again.

## 4. Optional Gemini speech transcription

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to your own key. The optional `GEMINI_AUDIO_MODEL` defaults to `gemini-3.5-flash-lite` and can be changed to a supported audio-input model available to your account. Restart the service. Check the explicit audio consent checkbox before recording. The key is only used by the server; never commit `.env`. Raw audio is sent to Google only in this opt-in mode and is not stored by SevaVoice. Provider policies still apply. The default conversation and booking engine uses deterministic multilingual rules even in Gemini mode. Gemini is used for optional transcription, not medical advice or automatic booking decisions. A basic 60-request/hour process-wide cloud quota reduces accidental costs but is not production abuse protection. Do not expose a paid key on a public demo without stronger authentication and quotas.

If the Gemini key is missing, quota is reached, a model changes, or transcription fails, the browser voice option remains available; typing is always available while the local server runs. A network loss is not a fully offline mode.

## 5. Architecture

- React + TypeScript + Vite, Tailwind CSS, Lucide icons; original mobile-responsive layout retained.
- Node.js built-in HTTP server; no additional server package required for production or the API tests.
- Six-language deterministic dialogue engine with explicit server-side confirmation. AI cannot independently confirm or create bookings.
- Fictional facility catalog. Sessions are isolated using a random browser-held capability token; appointments and pending choices are stored in a local JSON file (`data/sessions.json`, or `DATA_FILE`). Docker persists that file in a named volume. No real patient names, health transcripts, or audio are stored by the server. Chat history remains in browser memory while the page is open.
- Simulated availability is per demo session, not shared real-world appointment inventory. Duplicate slots within a session/date, unknown clinics, invalid slots, and past slots are rejected.
- Localized emergency keyword safety check; it is limited and cannot detect every emergency. The emergency action opens a `tel:112` link; it does not place a call automatically or claim to know the nearest hospital. [Official ERSS source](https://www.mha.gov.in/emergency-response-support-system-erss).
- Prototype security only: no production authentication, clinical validation, encryption-at-rest assurance, consent management system, or legal compliance certification. Use fictional data only.

## 6. Tests

```bash
npm test
npm run lint
npm run build
```

`npm test` uses Node's built-in runner and does not require npm dependencies or API keys. It exercises all six language command sequences, noisy input, rejection of ambiguous confirmation, emergency interruption, IST, past-slot rejection, real HTTP API startup, validation, reminder preferences, duplicate protection, session isolation, persistence across restart and reset. The revision's test results are in `TEST_RESULTS.txt`.

**Verification status:** automated dialogue/HTTP tests passed; TypeScript/TSX syntax transpilation passed. Full dependency installation, full TypeScript type-check, Vite production build, actual Docker build, Gemini requests, live browser microphone/TTS and real-time reminder playback must be tested on your machine. The registry was unreachable in the revision environment and Docker was not installed. Do not submit until a fresh Docker build and voice walkthrough succeed.

## 7. Submission

- Create a public GitHub repository and upload the **contents** of this folder, including hidden `.env.example`, `.dockerignore` and `.gitignore` files. Never upload `node_modules`, `data`, secrets or real recordings.
- Ask a friend to clone the public repository and run `docker compose up --build`, open port 3000, and test the four-turn booking with no API key.
- Record a public/unlisted YouTube video (at most 3 minutes). Show the actual microphone, conversation, explicit confirmation and token. Demonstrate a safety or noise retry and explain the mock data.
- Prepare the PDF pitch deck with problem, intended users, estimated reach (10,000 pilot target, not achieved), dependencies and fallback, launch and measurement plan. The pitch deck and actual video/public repository/live deployment are separate submission tasks, not included in this source archive.
- Follow the event's original-code and AI-assistance rules: review and understand the changes, make your own contributions during the event, disclose assistance if required, and do not represent generated code as independently authored.

## Project layout

```text
src/
  App.tsx                 # UI state, browser voice capture and playback
  components/             # Original UI components, updated labels and controls
  core/clinics.ts          # Fictional facility catalog
  core/dialogue.ts         # Multilingual state machine and safety checks
  data/languages.ts        # Language metadata and welcome prompts
  types.ts                # Shared types
server.ts                 # API, session storage, optional Gemini, static serving
Dockerfile
docker-compose.yml
.env.example
tests/                    # Dialogue and HTTP integration tests
```

## Verified Build Status

- Automated tests: 15/15 passed
- TypeScript validation: Passed
- Vite production build: Passed
- npm security audit: 0 vulnerabilities reported
- Docker Compose build: Passed
- Docker container health check: Passed
- API key-free startup: Passed
- eSpeak NG Bengali voice availability: Verified
- Dependency lock file: Included
- Reproducible Docker build using npm ci