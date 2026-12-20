# Architecture

## Decisions

- Built from the Spanish app's setup (Expo 58, Expo Router, SQLite/Drizzle, layers core/data/ui/features/app): same owner, proven on his phone.
- Content (recipes, products, store gems) lives in `content/` in this public repo and is downloaded by the app's Sync into SQLite, not bundled: new recipes need no new APK. Rejected: bundling like the Spanish app (APK per recipe), a gist for content (awkward for photos).
- Leon's progress goes to a secret gist (GitHub sign-in, gist scope only), like the other apps. Rejected: a private repo, which would need the `repo` scope (access to all his private repos).
