/**
 * A sensible model to preselect when none is chosen yet
 * @param models - ids from `/models`
 * @param kind - `transcription` prefers Gemini Flash (it takes audio); `summary` prefers a small fast model
 */
export function pickDefaultModel(models: string[], kind: 'transcription' | 'summary'): string {
  const preferences = kind === 'transcription'
    ? [/gemini.*flash/i, /gemini/i, /audio/i]
    : [/haiku/i, /gemini.*flash/i, /mini/i, /gpt/i];
  for (const pattern of preferences) {
    const match = models.find(model => pattern.test(model));
    if (match) return match;
  }
  return models[0] ?? '';
}
