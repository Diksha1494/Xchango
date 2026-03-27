import { REEL_GENERATOR, REEL_STYLE_OPTIONS } from './constants';

function cleanText(value) {
  return String(value || '').trim().replace(/\s+/g, ' ');
}

export function validateReelInput(payload = {}) {
  const topic = cleanText(payload.topic);
  const styleRaw = cleanText(payload.style).toLowerCase();
  const durationRaw = Number(payload.duration);

  if (!topic) {
    return { error: 'Topic is required' };
  }

  if (topic.length > REEL_GENERATOR.maxTopicLength) {
    return { error: `Topic cannot exceed ${REEL_GENERATOR.maxTopicLength} characters` };
  }

  if (!Number.isFinite(durationRaw)) {
    return { error: 'Duration must be a number' };
  }

  if (durationRaw < REEL_GENERATOR.minDuration || durationRaw > REEL_GENERATOR.maxDuration) {
    return { error: `Duration must be between ${REEL_GENERATOR.minDuration} and ${REEL_GENERATOR.maxDuration} seconds` };
  }

  const style = REEL_STYLE_OPTIONS.includes(styleRaw) ? styleRaw : 'brainrot';

  return {
    value: {
      topic,
      style,
      duration: Math.round(durationRaw),
    },
  };
}
