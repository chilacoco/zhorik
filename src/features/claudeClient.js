const axios = require('axios')
require('dotenv').config()

const API_KEY = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY
const MODEL = process.env.LLM_DEFAULT_MODEL || 'claude-opus-4-7'
const TIMEOUT_MS = (parseInt(process.env.LLM_TIMEOUT_SEC) || 30) * 1000

/**
 * Calls the Anthropic Messages API.
 * @param {string} userPrompt
 * @param {string} systemPrompt
 * @param {{ maxTokens?: number, json?: boolean }} [opts]
 * @returns {Promise<string>}
 */
async function callClaude(userPrompt, systemPrompt = '', opts = {}) {
  if (!API_KEY) throw new Error('ANTHROPIC_API_KEY not set in environment')

  const { maxTokens = 1024, json = false } = opts

  const body = {
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: userPrompt }],
  }

  if (systemPrompt) {
    // Cache stable system prompts — saves cost on repeated calls
    body.system = [
      {
        type: 'text',
        text: systemPrompt,
        cache_control: { type: 'ephemeral' },
      },
    ]
  }

  if (json) {
    body.output_config = {
      format: {
        type: 'json_schema',
        schema: {
          type: 'object',
          additionalProperties: true,
        },
      },
    }
  }

  const resp = await axios.post(
    'https://api.anthropic.com/v1/messages',
    body,
    {
      headers: {
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      timeout: TIMEOUT_MS,
    }
  )

  const textBlock = resp.data.content?.find((b) => b.type === 'text')
  if (!textBlock) throw new Error('No text content in response')
  return textBlock.text
}

module.exports = { callClaude }
