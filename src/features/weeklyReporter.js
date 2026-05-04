const { callClaude } = require('../clients/claudeClient');

async function weeklyReporter({ whatDone, inProgress, blockers, risks, forecast }) {
  const SYSTEM = `You are a project analyst. Generate a weekly status report for leadership.

Always respond with markdown. Structure:
# Weekly Status Report
## ✅ What's Done
## 🔄 In Progress
## 🚨 Blockers
## ⚠️ Risks
## 📊 Forecast
## 💡 Recommendation`;

  const userPrompt = `
Generate weekly status report:

Done: ${whatDone}
In progress: ${inProgress}
Blockers: ${blockers}
Risks: ${risks}
Forecast: ${forecast}

Make it actionable for leadership.
`.trim();

  const report = await callClaude(userPrompt, SYSTEM);

  return {
    content: report,
    filename: `weekly_${new Date().toISOString().slice(0,10)}.md`
  };
}

module.exports = { weeklyReporter };
