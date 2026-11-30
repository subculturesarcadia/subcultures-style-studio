import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS } from '../shared/quizData';
import { scoreQuizAnswers } from '../shared/quizScoring';

describe('Style Discovery Quiz Scoring Engine', () => {
  it('identifies pure Y2K preferences', () => {
    const answers = {
      'q1-closet-pull': 'q1-y2k',
      'q2-textures': 'q2-velour',
      'q3-silhouette': 'q3-y2k-model',
      'q4-accessories': 'q4-clips',
      'q5-palette': 'q5-pink',
      'q6-shoes': 'q6-platforms',
      'q7-substyle-vibe': 'q7-mcbling',
      'q8-styling-rule': 'q8-glam',
    };
    const res = scoreQuizAnswers(answers);
    expect(res.primaryAesthetic).toBe('y2k');
    expect(res.percentages.y2k).toBe(100);
    expect(res.isBlended).toBe(false);
    expect(res.secondaryAesthetic).toBeNull();
  });

  it('recognizes blended preferences without forcing one rigid identity', () => {
    const answers = {
      'q1-closet-pull': 'q1-fairy',
      'q2-textures': 'q2-knit',
      'q3-silhouette': 'q3-goth-model',
      'q4-accessories': 'q4-chains',
      'q5-palette': 'q5-moss',
      'q6-shoes': 'q6-buckle-boots',
      'q7-substyle-vibe': 'q7-femmefairy',
      'q8-styling-rule': 'q8-hybrid',
    };
    const res = scoreQuizAnswers(answers);
    expect(res.isBlended).toBe(true);
    expect(res.secondaryAesthetic).not.toBeNull();
    expect(res.percentages.y2k + res.percentages.fairycore + res.percentages.alternative).toBe(100);
  });

  it('produces valid percentages summing to 100 across all questions', () => {
    const mixed: Record<string, string> = {};
    QUIZ_QUESTIONS.forEach((q, idx) => {
      mixed[q.id] = q.options[idx % q.options.length].id;
    });
    const res = scoreQuizAnswers(mixed);
    expect(res.percentages.y2k + res.percentages.fairycore + res.percentages.alternative).toBe(100);
    expect(res.topSubstyles.length).toBeGreaterThan(0);
  });
});
