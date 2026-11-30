import type { AestheticId } from './catalog';
import { QUIZ_QUESTIONS } from './quizData';

export interface QuizScoreResult {
  primaryAesthetic: AestheticId;
  secondaryAesthetic: AestheticId | null;
  isBlended: boolean;
  percentages: Record<AestheticId, number>;
  rawScores: Record<AestheticId, number>;
  topSubstyles: string[];
  blendTitle: string;
  explanation: string;
}

const AESTHETIC_LABELS: Record<AestheticId, string> = {
  y2k: 'Y2K Glam',
  fairycore: 'Fairycore / Fairy Grunge',
  alternative: 'Alternative',
};

const SUBSTYLE_DISPLAY: Record<string, string> = {
  mcbling: 'McBling',
  all_pink_y2k: 'All-Pink Y2K',
  cyber_y2k: 'Cyber Y2K',
  grungy_earthy: 'Grungy & Earthy',
  feminine_fairy: 'Feminine Fairy-Inspired',
  vintage_hippie: 'Vintage Hippie',
  goth: 'Goth',
  punk: 'Punk',
  grunge: 'Grunge',
  emo: 'Emo',
};

export function formatSubstyleLabel(tag: string): string {
  return SUBSTYLE_DISPLAY[tag] ?? tag;
}

/**
 * Pure, independently testable scoring engine for the free style quiz.
 * Deterministic tie-breaking and blended preference detection.
 */
export function scoreQuizAnswers(
  answers: Record<string, string>,
): QuizScoreResult {
  const rawScores: Record<AestheticId, number> = {
    y2k: 0,
    fairycore: 0,
    alternative: 0,
  };

  const substyleCounts: Record<string, number> = {};

  for (const question of QUIZ_QUESTIONS) {
    const selectedOptionId = answers[question.id];
    if (!selectedOptionId) continue;

    const option = question.options.find((opt) => opt.id === selectedOptionId);
    if (!option) continue;

    rawScores.y2k += option.weights.y2k;
    rawScores.fairycore += option.weights.fairycore;
    rawScores.alternative += option.weights.alternative;

    for (const tag of option.substyles) {
      substyleCounts[tag] = (substyleCounts[tag] ?? 0) + 1;
    }
  }

  const total = rawScores.y2k + rawScores.fairycore + rawScores.alternative;

  let percentages: Record<AestheticId, number>;
  if (total <= 0) {
    percentages = { y2k: 34, fairycore: 33, alternative: 33 };
  } else {
    const rawY2k = Math.round((rawScores.y2k / total) * 100);
    const rawFairy = Math.round((rawScores.fairycore / total) * 100);
    const rawAlt = 100 - rawY2k - rawFairy;
    percentages = {
      y2k: rawY2k,
      fairycore: rawFairy,
      alternative: Math.max(0, rawAlt),
    };
  }

  // Deterministic ordering on ties: y2k -> alternative -> fairycore
  const ranked: AestheticId[] = (['y2k', 'alternative', 'fairycore'] as AestheticId[]).sort(
    (a, b) => rawScores[b] - rawScores[a],
  );

  const primaryAesthetic = ranked[0];
  const runnerUp = ranked[1];
  const gap = percentages[primaryAesthetic] - percentages[runnerUp];

  const isBlended =
    total > 0 && (percentages[runnerUp] >= 25 || gap <= 18);
  const secondaryAesthetic = isBlended ? runnerUp : null;

  const topSubstyles = Object.entries(substyleCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([tag]) => tag);

  let blendTitle: string;
  if (secondaryAesthetic) {
    blendTitle = `${AESTHETIC_LABELS[primaryAesthetic]} × ${AESTHETIC_LABELS[secondaryAesthetic]} Blend`;
  } else {
    blendTitle = `Signature ${AESTHETIC_LABELS[primaryAesthetic]}`;
  }

  const substyleNames = topSubstyles.map(formatSubstyleLabel).join(', ');
  let explanation: string;
  if (secondaryAesthetic) {
    explanation = `Your style naturally crosses boundaries — leaning ${AESTHETIC_LABELS[primaryAesthetic]} (${percentages[primaryAesthetic]}%) with strong ${AESTHETIC_LABELS[secondaryAesthetic]} (${percentages[secondaryAesthetic]}%) energy${substyleNames ? `, especially ${substyleNames}` : ''}. Style isn't a rigid box: you can choose either bundle as your base and use your post-purchase questionnaire to ask for a custom blend.`;
  } else {
    explanation = `You gravitate strongly toward ${AESTHETIC_LABELS[primaryAesthetic]} (${percentages[primaryAesthetic]}%)${substyleNames ? `, with standout notes of ${substyleNames}` : ''}. Explore our ${AESTHETIC_LABELS[primaryAesthetic]} bundle or remix pieces across every closet in the free dress-up game.`;
  }

  return {
    primaryAesthetic,
    secondaryAesthetic,
    isBlended,
    percentages,
    rawScores,
    topSubstyles,
    blendTitle,
    explanation,
  };
}
