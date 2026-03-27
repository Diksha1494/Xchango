function normalizeScript(script) {
  return String(script || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(script) {
  const parts = script
    .split(/(?<=[.!?])\s+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (parts.length > 0) {
    return parts;
  }

  return script
    .split(',')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function generateCaptionsFromScript(script, durationSeconds) {
  const normalizedScript = normalizeScript(script);
  const safeDuration = Math.max(1, Number(durationSeconds) || 30);

  if (!normalizedScript) {
    return [];
  }

  const lines = splitSentences(normalizedScript);
  const segmentLength = safeDuration / Math.max(lines.length, 1);

  return lines.map((line, index) => {
    const start = Number((segmentLength * index).toFixed(2));
    const end = Number(Math.min(safeDuration, segmentLength * (index + 1)).toFixed(2));
    return {
      index: index + 1,
      text: line,
      start,
      end,
    };
  });
}
