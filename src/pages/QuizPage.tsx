import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles, Wand2 } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../../shared/quizData';
import { apiFetch } from '../lib/api';

export function QuizPage() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const question = QUIZ_QUESTIONS[stepIndex];
  const total = QUIZ_QUESTIONS.length;
  const selectedId = answers[question.id];
  const progressPct = Math.round(((stepIndex + 1) / total) * 100);

  const selectOption = (optionId: string) => {
    const next = { ...answers, [question.id]: optionId };
    setAnswers(next);

    if (stepIndex < total - 1) {
      window.setTimeout(() => {
        setStepIndex((i) => Math.min(total - 1, i + 1));
      }, 170);
    }
  };

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      sessionStorage.setItem('sss_last_quiz_answers', JSON.stringify(answers));
      const saved = await apiFetch<{ id: string }>('/api/quiz-results', {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      sessionStorage.setItem('sss_last_quiz_id', saved.id);
    } catch {
      // Even if offline/API temporarily unavailable, still compute results client-side
    } finally {
      setSubmitting(false);
      navigate('/quiz/results');
    }
  };

  const allAnswered = QUIZ_QUESTIONS.every((q) => Boolean(answers[q.id]));

  return (
    <div className="container section" style={{ maxWidth: '980px' }}>
      <div className="surface-card" style={{ padding: 'clamp(1.25rem, 3.5vw, 2.4rem)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <span className="pill-badge">
            <Sparkles size={13} aria-hidden="true" />
            Free Style Discovery Quiz • Question {stepIndex + 1} of {total}
          </span>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            {progressPct}% complete • No purchase or email required
          </span>
        </div>

        {/* Progress Track */}
        <div
          style={{
            height: '10px',
            borderRadius: '999px',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-color)',
            overflow: 'hidden',
            marginBottom: '1.75rem',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              background: 'var(--accent-primary)',
              transition: 'width 250ms ease',
            }}
          />
        </div>

        <h1 style={{ fontSize: 'clamp(1.55rem, 3vw, 2.2rem)', marginBottom: '0.4rem' }}>
          {question.prompt}
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 0, marginBottom: '1.5rem' }}>
          {question.subtitle}
        </p>

        {/* Options Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              question.layout === 'visual-grid'
                ? 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))'
                : 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
            gap: '1rem',
          }}
        >
          {question.options.map((opt) => {
            const active = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => selectOption(opt.id)}
                aria-pressed={active}
                className="surface-card-elevated"
                style={{
                  padding: opt.image ? '0.75rem' : '1.25rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-color)',
                  borderWidth: active ? '3px' : '2px',
                  background: active ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
                }}
              >
                {opt.image && (
                  <div style={{ aspectRatio: '4 / 5', borderRadius: '14px', overflow: 'hidden', background: '#fff', width: '100%' }}>
                    <img
                      src={opt.image}
                      alt={opt.label}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}
                <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>
                  {opt.label}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {opt.caption}
                </div>
              </button>
            );
          })}
        </div>

        {/* Navigation Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Previous
          </button>

          {stepIndex < total - 1 ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!selectedId}
              onClick={() => setStepIndex((i) => Math.min(total - 1, i + 1))}
            >
              Next Question
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!allAnswered || submitting}
              onClick={handleFinish}
            >
              <Wand2 size={17} aria-hidden="true" />
              {submitting ? 'Calculating Style Mix…' : 'Reveal My Style Mix'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
