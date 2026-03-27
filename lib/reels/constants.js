export const REEL_STYLE_OPTIONS = ['brainrot', 'meme', 'storytime', 'edgy', 'educational'];

export const REEL_GENERATOR = {
  maxTopicLength: 140,
  minDuration: 15,
  maxDuration: 90,
  defaultDuration: 30,
  maxScriptWords: 120,
  freeDailyLimit: 1,
  ttsModel: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
  ttsVoice: process.env.OPENAI_TTS_VOICE || 'alloy',
  scriptModel: process.env.OPENAI_SCRIPT_MODEL || 'gpt-4o-mini',
  storageBucket: process.env.REELS_AUDIO_BUCKET || 'reel-audio',
};
