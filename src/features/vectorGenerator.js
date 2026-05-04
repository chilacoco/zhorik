const { callClaude } = require('../clients/claudeClient');

async function vectorGenerator({ currentState, problems, phase, successCriteria }) {
  const SYSTEM = `You are a project strategist. Generate a clear project vector document.

Always respond with markdown. NO JSON, NO CODE BLOCKS.
Just plain markdown starting with # Вектор проекта`;

  const userPrompt = `
Generate a vector document for a project:

Current state: ${currentState}
Problems: ${problems}
Phase: ${phase}
Success criteria: ${successCriteria}

Return markdown document. Include:
1. What we're building
2. Why it matters
3. Current phase and goal
4. What we're NOT doing
5. Success metric
`.trim();

  const markdown = await callClaude(userPrompt, SYSTEM);

  return {
    content: markdown,
    filename: `vector_${new Date().toISOString().slice(0,10)}.md`
  };
}

module.exports = { vectorGenerator };
