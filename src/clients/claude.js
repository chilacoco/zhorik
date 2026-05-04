const axios = require('axios')
require('dotenv').config()

const CLAUDE_API_URL = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/complete'
const API_KEY = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY
const DEFAULT_MODEL = process.env.LLM_DEFAULT_MODEL || 'claude-sonnet-4-5'

async function callClaude(prompt, model=DEFAULT_MODEL){
  if(!API_KEY) throw new Error('ANTHROPIC_API_KEY not set in environment')
  const payload = { model, prompt, max_tokens_to_sample: 400 }
  const headers = { 'x-api-key': API_KEY }
  const resp = await axios.post(CLAUDE_API_URL, payload, { headers })
  return resp.data.completion || resp.data.text || JSON.stringify(resp.data)
}

async function generatePrompt(state){
  // simple template builder — can be extended
  const lines = []
  lines.push(`Project Vector: ${state.vector||'--'}`)
  lines.push(`Current Sprint: ${state.sprint||'--'}`)
  lines.push('\nTop Tasks:')
  (state.tasks||[]).slice(0,10).forEach((t,i)=> lines.push(`${i+1}. ${t.title} — ${t.desc||''}`))
  lines.push('\nBlockers:')
  (state.blockers||[]).slice(0,10).forEach((b,i)=> lines.push(`${i+1}. ${b.text}`))

  const developerInstruction = `You are an engineering lead. Given the project vector and sprint, produce a clear developer-facing prompt with acceptance criteria and suggested steps.`
  const composed = lines.join('\n') + '\n\n' + developerInstruction

  // If API key present, call Claude to refine
  if(API_KEY){
    try{
      const res = await callClaude(composed)
      return res
    }catch(e){
      return composed + '\n\n(Claude call failed: '+e.message+')'
    }
  }
  return composed
}

module.exports = { callClaude, generatePrompt }
