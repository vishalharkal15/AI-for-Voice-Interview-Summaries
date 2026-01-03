const fillers = {
  thinking: [
    "Let me think about that.",
    "That's an interesting question.",
    "Hmm, let me consider that for a moment.",
    "That's a great point to explore.",
    "I need a second to gather my thoughts on that."
  ],
  continuation: [
    "To add to that,",
    "Another important point is",
    "Building on that idea,",
    "Furthermore,",
    "What's also worth mentioning is"
  ],
  clarification: [
    "Just to clarify,",
    "Let me explain that better,",
    "To put it another way,",
    "What I mean is,"
  ],
  agreement: [
    "Absolutely,",
    "I completely agree.",
    "That's exactly right.",
    "You raise a valid point."
  ]
};

export function getFiller(type: keyof typeof fillers): string {
  const list = fillers[type];
  return list[Math.floor(Math.random() * list.length)];
}

export function getRandomFiller(): string {
  const types = Object.keys(fillers) as Array<keyof typeof fillers>;
  const randomType = types[Math.floor(Math.random() * types.length)];
  return getFiller(randomType);
}

export class FillerEngine {
  private fillerWords = [
    'um', 'uh', 'like', 'you know', 'actually', 
    'basically', 'literally', 'so', 'well', 'right',
    'kind of', 'sort of', 'i mean', 'you see'
  ];

  private fillerCount = 0;

  detectFillers(text: string): { count: number; words: string[] } {
    const lowerText = text.toLowerCase();
    const detected: string[] = [];

    this.fillerWords.forEach(filler => {
      const regex = new RegExp(`\\b${filler}\\b`, 'gi');
      const matches = lowerText.match(regex);
      if (matches) {
        detected.push(...matches);
        this.fillerCount += matches.length;
      }
    });

    return {
      count: detected.length,
      words: detected
    };
  }

  getTotalCount(): number {
    return this.fillerCount;
  }

  reset(): void {
    this.fillerCount = 0;
  }
}
