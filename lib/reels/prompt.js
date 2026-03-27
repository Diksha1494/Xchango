import { REEL_GENERATOR } from './constants';

function sanitizeTopic(topic) {
  return String(topic || '').trim().replace(/\s+/g, ' ');
}

function sanitizeStyle(style) {
  return String(style || 'brainrot').trim().toLowerCase();
}

function sanitizeDuration(duration) {
  const parsed = Number(duration);
  if (!Number.isFinite(parsed)) {
    return REEL_GENERATOR.defaultDuration;
  }
  return Math.max(REEL_GENERATOR.minDuration, Math.min(REEL_GENERATOR.maxDuration, Math.round(parsed)));
}

export function buildReelPrompt({ topic, duration, style }) {
  const safeTopic = sanitizeTopic(topic);
  const safeStyle = sanitizeStyle(style);
  const safeDuration = sanitizeDuration(duration);

  return `Create a high-energy ${safeDuration}-second vertical Instagram reel explaining ${safeTopic}.
Use:
- 3-second hook
- Fast pacing
- Simple explanation
- Meme tone
- Short punchy sentences
- Strong recap ending
- Style flavor: ${safeStyle}
Max ${REEL_GENERATOR.maxScriptWords} words.
Output only the final script text with no title, no markdown, and no bullet points.`;
}
