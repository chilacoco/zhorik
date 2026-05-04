#!/usr/bin/env node

require('dotenv').config();

const { driftAnalyzer } = require('./src/features/driftAnalyzer');
const { vectorGenerator } = require('./src/features/vectorGenerator');
const { weeklyReporter } = require('./src/features/weeklyReporter');
const { saveFile } = require('./src/utils/saveFile');

async function demo() {
  console.log('\n🚀 PM AI Tool Demo\n');
  console.log('=' .repeat(60));

  // Demo 1: Drift Analysis
  console.log('\n1️⃣  DRIFT ANALYSIS');
  console.log('-'.repeat(60));
  const driftResult = await driftAnalyzer({
    taskDescription: 'Client wants us to add voice bot for customer support calls',
    sprintGoal: 'Evaluation Engine + RAG + Script Generator',
    vector: 'Phase 2: Analyze calls, generate sales scripts, build knowledge base',
    outOfScope: 'Voice bot, real-time copilot, multi-tenancy, SIP integration'
  });
  console.log('Result:', JSON.stringify(driftResult, null, 2));
  await saveFile(
    `# Drift Analysis\n\nTask: Voice bot for customer support\n\n${JSON.stringify(driftResult, null, 2)}`,
    `demo_drift_${new Date().toISOString().slice(0,10)}.md`
  );

  // Demo 2: Vector Generator
  console.log('\n2️⃣  VECTOR GENERATOR');
  console.log('-'.repeat(60));
  const vectorResult = await vectorGenerator({
    currentState: 'Evaluation Engine MVP complete, Golden Set calibration in progress',
    problems: 'Team lost direction due to CRM drift (33 tasks vs 10 core)',
    phase: '2',
    successCriteria: 'Golden Set agreement >= 70%, REST API working'
  });
  console.log('Vector document generated');
  await saveFile(vectorResult.content, vectorResult.filename);

  // Demo 3: Weekly Reporter
  console.log('\n3️⃣  WEEKLY REPORTER');
  console.log('-'.repeat(60));
  const reportResult = await weeklyReporter({
    whatDone: 'Completed Golden Set markup (50 calls), calibrated LLM judge prompts',
    inProgress: 'REST API /evaluate endpoint, driftAnalyzer integration',
    blockers: 'Need SaluteSpeech API keys for streaming tests',
    risks: 'Golden Set quality depends on BA availability',
    forecast: 'Evaluation Engine v0 ready by May 8, then RAG phase starts'
  });
  console.log('Weekly report generated');
  await saveFile(reportResult.content, reportResult.filename);

  console.log('\n' + '='.repeat(60));
  console.log('✅ Demo complete! Check outputs/ folder for results\n');
}

demo().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
