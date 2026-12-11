export interface ReadingPassage {
  level: string;
  wpm_target: number;
  title: string;
  text: string;
  questions: Array<{
    q: string;
    a: string;
  }>;
}

export const READING_PASSAGES: ReadingPassage[] = [
  {
    level: "short",
    wpm_target: 200,
    title: "Urban Green Spaces",
    text: "Urban green spaces play a critical role in improving city dwellers' quality of life. Beyond their aesthetic appeal, parks and gardens help regulate local temperatures, reduce air pollution, and provide habitats for wildlife. Studies have shown that residents living near green spaces report lower stress levels and greater life satisfaction. As cities continue to grow, urban planners face the challenge of balancing development with the preservation of these vital natural areas.",
    questions: [
      { q: "What do parks help regulate?", a: "local temperatures" },
      { q: "What do residents near green spaces report?", a: "lower stress levels" },
    ]
  },
  {
    level: "medium",
    wpm_target: 220,
    title: "The Rise of Remote Work",
    text: "The shift toward remote work, accelerated by global events in the early 2020s, has fundamentally altered how organizations operate. Companies that once required employees to be physically present in offices now embrace flexible arrangements, citing improvements in productivity and employee satisfaction. However, this transition has not been without challenges. Managers report difficulties in maintaining team cohesion, while employees sometimes struggle with blurred boundaries between work and personal life. Despite these obstacles, surveys consistently indicate that a majority of workers prefer hybrid models over a full return to traditional office settings, suggesting that remote work is likely to remain a permanent fixture of the modern workplace.",
    questions: [
      { q: "What accelerated the shift to remote work?", a: "global events in the early 2020s" },
      { q: "What do managers report difficulty maintaining?", a: "team cohesion" },
      { q: "What do most workers prefer?", a: "hybrid models" },
    ]
  },
  {
    level: "long",
    wpm_target: 240,
    title: "Artificial Intelligence in Healthcare",
    text: "The integration of artificial intelligence into healthcare systems represents one of the most significant technological shifts of the past decade. Machine learning algorithms are now capable of analyzing medical images with a level of accuracy that, in some cases, exceeds that of experienced radiologists. This has led to earlier detection of conditions such as cancer, potentially saving countless lives through timely intervention. Beyond diagnostics, AI-powered systems assist in drug discovery, dramatically reducing the time required to identify viable pharmaceutical compounds. Nevertheless, the adoption of these technologies raises substantial ethical questions. Concerns about data privacy, algorithmic bias, and the potential displacement of medical professionals remain at the forefront of ongoing debates. Furthermore, disparities in access to AI-driven healthcare tools threaten to widen existing gaps between wealthy and under-resourced regions. As policymakers and medical institutions grapple with these complexities, it has become increasingly clear that the successful integration of AI into healthcare will require careful regulation, transparent implementation, and sustained collaboration between technologists, clinicians, and ethicists.",
    questions: [
      { q: "What can ML algorithms analyze with high accuracy?", a: "medical images" },
      { q: "What does AI assist with beyond diagnostics?", a: "drug discovery" },
      { q: "What threatens to widen due to unequal access?", a: "gaps between wealthy and under-resourced regions" },
      { q: "What will successful AI integration require?", a: "careful regulation, transparent implementation, and collaboration" },
    ]
  }
];

// Recall drill sentences (for "listen once, recall" style training)
export const RECALL_SENTENCES = [
  "The committee will convene next Tuesday to finalize the budget proposal.",
  "Despite repeated warnings, the company failed to address the safety concerns raised by inspectors.",
  "Researchers discovered that the newly identified species thrives exclusively in high-altitude environments.",
  "The professor's lecture on economic theory sparked a heated debate among the graduate students.",
  "Local authorities have implemented stricter regulations to curb the rising levels of air pollution.",
  "The museum's latest exhibit showcases artifacts recovered from a shipwreck dating back three centuries.",
  "Climate scientists warn that without immediate intervention, coastal cities may face irreversible flooding.",
  "The startup secured significant funding after demonstrating a working prototype to potential investors.",
  "Historians continue to debate the underlying causes of the empire's sudden and dramatic collapse.",
  "The new legislation aims to provide greater protection for workers in the gig economy.",
  "Volunteers spent the weekend restoring the wetland habitat that had been damaged by pollution.",
  "The negotiation between the two countries stalled over disagreements regarding trade tariffs.",
];

// Speed reading passages
export const SPEED_READ_PASSAGES = [
  {
    level: "easy",
    title: "Morning Routine",
    text: "She woke up early as usual. The sun was just beginning to rise over the horizon. She stretched her arms and got out of bed. After brushing her teeth, she went to the kitchen to make coffee. The aroma filled the room as she waited for it to brew. She sat by the window and watched the world wake up. It was going to be a good day."
  },
  {
    level: "medium",
    title: "Market Dynamics",
    text: "The stock market experienced significant volatility throughout the trading session. Investors reacted cautiously to the latest economic indicators. Technology stocks showed mixed performance, while energy sector companies posted gains. Analysts predict continued uncertainty in the coming weeks. Central bank policies remain a key factor influencing market sentiment. Trading volume was higher than average as institutional investors adjusted their positions."
  },
  {
    level: "hard",
    title: "Quantum Computing Revolution",
    text: "Quantum computing represents a paradigm shift in computational capabilities. Unlike classical computers that use bits, quantum computers leverage quantum bits or qubits. This enables them to exist in multiple states simultaneously through superposition. Quantum entanglement allows qubits to be correlated in ways impossible for classical systems. These properties make quantum computers exceptionally powerful for specific problems. Cryptography, drug discovery, and optimization stand to benefit tremendously. However, maintaining quantum coherence remains a significant technical challenge. Error rates and environmental interference pose ongoing obstacles. Despite these hurdles, major tech companies are investing heavily in quantum research."
  }
];
