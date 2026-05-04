const { callClaude } = require('../clients/claudeClient');

async function driftAnalyzer({ taskDescription, sprintGoal, vector, outOfScope }) {
  const SYSTEM = `You are a project scope guardian.
Drift = anything that does not directly advance the current sprint goal.

Always respond with a JSON object — no prose, no markdown fences.
Schema:
{
  "isDrift": boolean,
  "recommendation": "one sentence — what the PM should do",
  "devPrompt": "if not drift: clear developer task; if drift: empty string"
}`;

  const userPrompt = `
Sprint goal: ${sprintGoal}
Project vector: ${vector}
What we are NOT doing this sprint: ${outOfScope}

New task from client:
"""
${taskDescription}
"""

Analyse for scope drift and return the JSON.
`.trim();

  const raw = await callClaude(userPrompt, SYSTEM);

  try {
    const parsed = JSON.parse(raw);
    return {
      isDrift: Boolean(parsed.isDrift),
      recommendation: String(parsed.recommendation || ''),
      devPrompt: String(parsed.devPrompt || '')
    };
  } catch (err) {
    return { isDrift: false, recommendation: 'Parse failed — review manually.', devPrompt: '' };
  }
}

module.exports = { driftAnalyzer };
