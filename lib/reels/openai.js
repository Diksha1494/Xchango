import { REEL_GENERATOR } from './constants';

const OPENAI_API_URL = 'https://api.openai.com/v1';

function getOpenAiKey() {
  return process.env.OPENAI_API_KEY || '';
}

async function parseJsonOrThrow(response, defaultMessage) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || defaultMessage;
    throw new Error(message);
  }
  return payload;
}

export async function generateScriptWithOpenAI(prompt) {
  const apiKey = getOpenAiKey();
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is missing');
  }

  const response = await fetch(`${OPENAI_API_URL}/responses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: REEL_GENERATOR.scriptModel,
      input: prompt,
      max_output_tokens: 300,
    }),
  });

  const payload = await parseJsonOrThrow(response, 'Script generation failed');
  const script = String(payload?.output_text || '').trim();

  if (!script) {
    throw new Error('OpenAI returned an empty script');
  }

  return script;
}

export async function generateSpeechWithOpenAI(script) {
  const apiKey = getOpenAiKey();
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is missing');
  }

  const response = await fetch(`${OPENAI_API_URL}/audio/speech`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: REEL_GENERATOR.ttsModel,
      voice: REEL_GENERATOR.ttsVoice,
      format: 'mp3',
      input: script,
    }),
  });

  if (!response.ok) {
    let message = 'Audio generation failed';
    try {
      const payload = await response.json();
      message = payload?.error?.message || message;
    } catch (_) {
      // ignore parsing issues and use fallback
    }
    throw new Error(message);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
