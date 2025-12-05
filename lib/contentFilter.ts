export function filterContent(text: string): { safe: boolean; filtered: string } {
  const inappropriatePatterns = [
    /\b(explicit gore|graphic violence|sexual|nude|naked)\b/gi,
    /\b(dismember|eviscerat|disembowel)\b/gi,
  ];

  let filtered = text;
  let safe = true;

  for (const pattern of inappropriatePatterns) {
    if (pattern.test(text)) {
      safe = false;
      filtered = filtered.replace(pattern, '[REDACTED]');
    }
  }

  return { safe, filtered };
}

export function ensurePG13(narrative: string): string {
  const { filtered } = filterContent(narrative);
  return filtered;
}
