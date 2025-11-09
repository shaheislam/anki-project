/**
 * SM-2 Spaced Repetition Algorithm
 *
 * Original algorithm by Piotr Wozniak (SuperMemo)
 *
 * Quality scale:
 * 5 - perfect response
 * 4 - correct response after hesitation
 * 3 - correct response with difficulty
 * 2 - incorrect response; correct one seemed easy to recall
 * 1 - incorrect response; correct one remembered
 * 0 - complete blackout
 */

export interface SM2Result {
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueDate: Date;
}

export interface SM2Input {
  quality: number; // 0-5
  easeFactor: number;
  interval: number;
  repetitions: number;
}

export function calculateSM2(input: SM2Input): SM2Result {
  const { quality, easeFactor, interval, repetitions } = input;

  // Validate quality (0-5)
  if (quality < 0 || quality > 5) {
    throw new Error('Quality must be between 0 and 5');
  }

  let newEaseFactor = easeFactor;
  let newInterval = interval;
  let newRepetitions = repetitions;

  // Calculate new ease factor
  newEaseFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  // If quality < 3, reset repetitions and interval
  if (quality < 3) {
    newRepetitions = 0;
    newInterval = 1; // Review again tomorrow
  } else {
    // Increase repetitions
    newRepetitions += 1;

    // Calculate interval based on repetitions
    if (newRepetitions === 1) {
      newInterval = 1; // 1 day
    } else if (newRepetitions === 2) {
      newInterval = 6; // 6 days
    } else {
      newInterval = Math.round(interval * newEaseFactor);
    }
  }

  // Calculate due date
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + newInterval);

  return {
    easeFactor: newEaseFactor,
    interval: newInterval,
    repetitions: newRepetitions,
    dueDate,
  };
}
