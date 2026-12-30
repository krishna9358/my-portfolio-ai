# Krishna Mohan's portfolio

Next.js static site. `npm install`, then `npm run dev` (port 3210) or `npm run build`, which writes plain files to `out/`.

- Words, numbers, projects and Epoch's lines: `content/site.ts`
- Case studies: `content/cases.ts`
- Essays and reading list: `content/posts.json`
- Epoch, the guide: `lib/head.ts` (how he looks), `lib/guide.ts` (where he goes and when he talks)
- Voice clips: `public/voice/`. Recorded with ElevenLabs (free plan, so keep the credit in the footer).

Changing one of Epoch's lines in `site.ts` also needs a new recording. Put the takes in `voice-src/`, transcribe them with `scripts/stt.swift`, then run `npm run voice`.

`public/krishna-mohan-resume.pdf` has the phone number removed on purpose.
