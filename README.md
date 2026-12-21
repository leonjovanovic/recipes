# Cookbook

Leon's personal cookbook app (Android): pick recipes, check the kitchen, shop, cook, say how it was. Offline-first, no accounts.

## Run it

1. Install Node.js 22.13+ and the **Expo Go** app on your Android phone.
2. In this folder: `npm install`. For the backup sign-in, make a `.env` like `.env.example` with the "Cookbook" OAuth App's id and secret (never commit it).
3. `npx expo start --tunnel ngrok`, then scan the QR code with Expo Go.

## Docs

| File | What's in it |
| --- | --- |
| [docs/HANDOVER.md](docs/HANDOVER.md) | **New chat? Start here**: how to work with Leon, where things are, gotchas, next steps |
| [docs/STATUS.md](docs/STATUS.md) | where we are, what's next, open items, how Claude works on this repo |
| [docs/02-app-brief.md](docs/02-app-brief.md) | What the app is for, Leon's loop, decisions |
| [docs/01-cookbook-apps-teardown.md](docs/01-cookbook-apps-teardown.md) | Features of other cookbook apps, Leon decides per feature |
| [docs/03-content-spec.md](docs/03-content-spec.md) | Content format: recipes, products, writing rules |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Code map and decisions |
| [handover/README.md](handover/README.md) | The earlier chat: recipe skill draft, store gems, HTML shopping lists and cooking apps |
| [AGENTS.md](AGENTS.md) | Rules for AI agents working on this repo |
