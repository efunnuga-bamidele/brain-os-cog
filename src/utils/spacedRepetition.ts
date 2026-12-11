// SuperMemo-2 algorithm for spaced repetition
export interface ReviewItem {
  interval: number;
  easeFactor: number;
  repetitions: number;
  nextReview: Date;
}

export function calculateNextReview(
  quality: number, // 0-5: 0=complete failure, 5=perfect recall
  previous: ReviewItem
): ReviewItem {
  let { interval, easeFactor, repetitions } = previous;

  if (quality >= 3) {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions++;
  } else {
    repetitions = 0;
    interval = 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Math.max(1.3, easeFactor);

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return {
    interval,
    easeFactor,
    repetitions,
    nextReview,
  };
}

export function getInitialReviewItem(): ReviewItem {
  return {
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReview: new Date(),
  };
}
