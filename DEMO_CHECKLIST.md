# Final manual verification (before submission)

- Fresh clone/extract: run `docker compose up --build` without `.env`, open localhost:3000 and verify actual SevaVoice UI.
- On Chrome/Edge, grant microphone access, select Bengali, and say the 4 commands in README. Confirm that nothing is booked before saying yes. Verify the token and exact date/time.
- Switch to English, start over, select another slot, say no, and verify no new booking. Try an already-booked slot.
- Say a sample emergency phrase such as "I cannot breathe"; verify the 112 emergency dialog and no booking. **Do not call the emergency number for a demo.**
- Test a real unclear input and the clearly labelled simulated noise scenario. Check typed fallback. Try all six languages with native speakers if possible; avoid claiming unmeasured accuracy.
- Reload and verify your demo booking remains. Open an incognito window to verify it cannot see the previous booking.
- Enable a page-open reminder or preview its speech. Actual due-time playback is browser-dependent and needs verification.
- Optionally configure Gemini and test the audio consent and failed-key fallback. Never commit the key.
- Verify mobile layout, HTTPS microphone access on any hosted demo, and Docker startup on another machine.

## Suggested 3-minute recording

| Time | Show |
|---|---|
| 0:00–0:25 | Rural healthcare access problem, language barrier and SevaVoice interface |
| 0:25–1:40 | Actual spoken clinic request, numbered clinic/time choice, read-back and explicit confirmation |
| 1:40–2:10 | Demo token, upcoming booking, optional spoken reminder preview |
| 2:10–2:35 | Noise retry or emergency guardrail, without making any actual calls |
| 2:35–3:00 | Key-free Docker startup, fictional data disclosure, pilot plan and future real integrations |
