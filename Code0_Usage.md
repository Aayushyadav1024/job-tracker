# Code0 usage

## Setup challenges (not counted as activities)
Code0 would not start at first. I fixed, in order: the wrong workspace folder, the Codex
CLI not being installed or logged in, the Windows sandbox mode (set to elevated in
config.toml), and an unsupported model (selected GPT-6-Luna).

## Activity 1: Understanding the project structure
- Task: read-only exploration of the new repository
- How it helped: summarised client/server, dependencies and what was missing
- Verified: compared with the actual folders and package.json files; [note what you found
  about the .env location]
- Outcome: confirmed the build order

## Activity 2: Backend foundation
- Task: plan and create the Express structure, DB config, health route and scripts
- How it helped: created the files and scripts
- Verified: Code0 ran no checks, so I ran npm run dev, saw "MongoDB connected", and
  opened /api/health
- Outcome: working server skeleton

## Activity 3: Mongoose model
- Task: Application schema with validation, defaults, trimming and a URL check
- How it helped: wrote the model and validation messages
- Verified: wrote scripts/testModel.js; bad data was rejected, good data saved with a
  trimmed company and the default status. My first run exposed a .env
  working-directory issue.
- Outcome: model committed

## Activity 4: Debugging failing tests
- Task: fix 16 failing Jest tests
- How it helped: removed duplicate hooks, added the runtimeAdapters workaround, and asked a
  good clarifying question about the nested beforeEach before changing anything
- Limit: it could not run npm test (execution policy blocked its shell)
- Verified: I ran npm test myself: 16 passed
- Outcome: all tests passing

## Activity 5: Code review and hardening
- Task: read-only review of the controller and error handler
- Findings (3 reported), each reproduced by me with PowerShell requests:
  1) JSON null body: reported trigger was wrong (already returned 400), but a request
     with no body returned 500, so the underlying bug was real
  2) repeated ?search params returned 500: confirmed
  3) oversized body: reported as 500, actually already returned 413: rejected
- Outcome: Code0 fixed 1 and 2 and added 4 regression tests but could not run them. I ran
  npm test: 20 passed, and re-ran the original requests: both now return 400.

## What I wrote myself
The controllers, routes, error middleware, React frontend, the first 16 API tests and all
manual testing.