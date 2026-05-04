# Zhorik — PM CLI

Interactive CLI to help PMs maintain project vector, manage sprints/tasks/blockers, and generate developer prompts via Claude (Anthropic API).

Quickstart

1. Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY`.

```bash
cd zhorik
cp .env.example .env
npm install
node ./bin/zhorik.js
```

Notes

- The CLI stores ephemeral state in `.zhorik_state.json` in the current working directory.
- If `ANTHROPIC_API_KEY` is set the CLI will call Claude to refine prompts.
