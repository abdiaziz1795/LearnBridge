import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getFinancialLiteracyQuiz,
  saveFinancialLiteracyProgress,
  submitFinancialLiteracyQuiz,
} from '../../api/studentApi';

const LS_KEY = 'financial_literacy_quiz_progress_v1';
const PASS_THRESHOLD = 70; // % required to pass

// Local fallback questions (used only if backend doesn't provide any)
const LOCAL_FALLBACK_QUESTIONS = [
  {
    id: 'q1',
    question: 'A budget is best described as:',
    options: [
      'A record of past spending',
      'A plan for future income and expenses',
      'A list of debts',
      'A tax return document',
    ],
    correctOptionIndex: 1,
  },
  {
    id: 'q2',
    question: 'Which option typically has the LOWEST risk and return?',
    options: ['Stocks', 'Government bonds', 'Cryptocurrency', 'Startups'],
    correctOptionIndex: 1,
  },
  {
    id: 'q3',
    question: 'The main advantage of compound interest is that:',
    options: [
      'It only applies to savings accounts',
      'You earn interest on both your principal and accumulated interest',
      'It guarantees high returns',
      'It reduces your taxes automatically',
    ],
    correctOptionIndex: 1,
  },
  {
    id: 'q4',
    question: 'An emergency fund should ideally cover:',
    options: ['1 week of expenses', '1 month of expenses', '3–6 months of expenses', '1 year of expenses'],
    correctOptionIndex: 2,
  },
  {
    id: 'q5',
    question: 'Which of the following usually hurts your credit score?',
    options: [
      'Paying bills on time',
      'Keeping old accounts open',
      'Maxing out your credit limit',
      'Having a mix of credit types',
    ],
    correctOptionIndex: 2,
  },
];

// Small helper to extract a friendly Axios error message
const getErrorMessage = (err, fallback = 'Something went wrong.') => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.status === 401) return 'Your session has expired. Please sign in again.';
  if (err?.message === 'Network Error') return 'Network error. Please check your connection.';
  return fallback;
};

const FinancialLiteracyQuiz = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // { [id]: selectedIndex }
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isMountedRef = useRef(true);
  const savingRef = useRef(null); // debounce timer for progress

  // Cleanup mount flag
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (savingRef.current) clearTimeout(savingRef.current);
    };
  }, []);

  // Load questions from API (with fallback), and restore progress
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);

        // Optional: check for token early to provide clearer message
        const token = localStorage.getItem('authToken');
        if (!token) {
          setError('You must be signed in to take the quiz.');
          setQuestions(LOCAL_FALLBACK_QUESTIONS); // still allow local practice
          return;
        }

        const apiData = await getFinancialLiteracyQuiz().catch(() => null);
        const apiQuestions = apiData?.questions ?? [];

        // Use API questions or fallback
        const qs = apiQuestions.length > 0 ? apiQuestions : LOCAL_FALLBACK_QUESTIONS;
        if (!isMountedRef.current) return;
        setQuestions(qs);

        // Restore progress (if the same set of questions)
        const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
        if (saved && saved.answers && Array.isArray(qs)) {
          const restored = {};
          qs.forEach((q) => {
            if (saved.answers[q.id] !== undefined) {
              restored[q.id] = saved.answers[q.id];
            }
          });
          setAnswers(restored);
        }
      } catch (e) {
        console.error(e);
        if (!isMountedRef.current) return;
        setQuestions(LOCAL_FALLBACK_QUESTIONS);
        setError(getErrorMessage(e, 'Could not load quiz from server. Using offline questions.'));
        // If unauthorized, redirect to login after a beat
        if (e?.response?.status === 401) {
          setTimeout(() => navigate('/login'), 800);
        }
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    })();
  }, [navigate]);

  // Derived stats
  const total = questions.length;
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  // Save progress (debounced to limit network chatter)
  useEffect(() => {
    if (total === 0) return;
    const payload = { answers, startedAt: new Date().toISOString() };
    localStorage.setItem(LS_KEY, JSON.stringify(payload));

    if (savingRef.current) clearTimeout(savingRef.current);
    savingRef.current = setTimeout(async () => {
      try {
        await saveFinancialLiteracyProgress(payload); // token is added inside studentApi
      } catch (e) {
        // Silent fail by design (per your studentApi), but log for observability
        console.warn('Progress sync failed:', e?.response?.status || e?.message || e);
      }
    }, 400);
  }, [answers, total]);

  const handleSelect = (qid, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [qid]: optionIndex }));
  };

  const computeClientScore = () => {
    let score = 0;
    questions.forEach((q) => {
      if (typeof q.correctOptionIndex === 'number' && answers[q.id] === q.correctOptionIndex) {
        score += 1;
      }
    });
    return score;
  };

  const allAnswered = total > 0 && answeredCount === total;

  const handleSubmit = async () => {
    if (!allAnswered || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      // If backend provided correct answers, compute on client; otherwise send 0 and let server score.
      const clientScore = computeClientScore();
      const payload = {
        answers,             // { [qid]: selectedIndex }
        score: clientScore,  // may be ignored by server
        total,
        submittedAt: new Date().toISOString(),
      };

      const result = await submitFinancialLiteracyQuiz(payload);

      // Expecting something like: { status:'ok', score, passed, next }
      const finalScore = typeof result?.score === 'number' ? result.score : clientScore;
      const percent = Math.round((finalScore / total) * 100);
      const passed = typeof result?.passed === 'boolean'
        ? result.passed
        : percent >= PASS_THRESHOLD;

      // Clear local progress on submit
      localStorage.removeItem(LS_KEY);

      // Show a lightweight result UI then redirect
      // (Replace alert with your toast system if preferred)
      alert(`You scored ${finalScore}/${total} (${percent}%). ${passed ? '✅ Passed!' : '❌ Did not pass.'}`);

      // Navigate depending on server advice or local logic
      if (result?.next) {
        navigate(result.next);
      } else {
        if (passed) {
          navigate('/loan-confirmation');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (e) {
      console.error(e);
      const msg = getErrorMessage(e, 'Failed to submit quiz. Please try again.');
      setError(msg);

      // If unauthorized, push to login
      if (e?.response?.status === 401) {
        setTimeout(() => navigate('/login'), 800);
      }

      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading quiz…</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white shadow rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-blue-800">Financial Literacy Quiz</h1>
        <p className="text-gray-600 mt-2">
          Answer all questions to proceed. Your progress is saved automatically.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
          {error}
        </div>
      )}

      {/* Progress */}
      <div className="bg-white p-4 rounded-2xl shadow flex items-center justify-between">
        <div className="text-sm text-gray-700">
          Answered {answeredCount} of {total}
          <div className="w-64 bg-gray-200 rounded-full h-2 mt-2">
            <div
              className="bg-blue-600 h-2 rounded-full"
              style={{ width: `${(answeredCount / Math.max(total, 1)) * 100}%` }}
            />
          </div>
        </div>
        <div className="text-sm text-gray-500">
          Passing threshold: {PASS_THRESHOLD}%
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white p-5 rounded-2xl shadow">
            <div className="font-semibold text-gray-900">
              {idx + 1}. {q.question}
            </div>
            <div className="mt-4 space-y-2">
              {q.options.map((opt, i) => {
                const selected = answers[q.id] === i;
                return (
                  <label
                    key={i}
                    className={`flex items-center p-3 rounded-lg border cursor-pointer ${
                      selected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={i}
                      checked={selected}
                      onChange={() => handleSelect(q.id, i)}
                      className="text-blue-600"
                    />
                    <span className="ml-3 text-gray-800">{opt}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        {!allAnswered && (
          <span className="text-sm text-gray-500 mr-auto">
            Please answer all questions to enable Submit.
          </span>
        )}
        <button
          type="button"
          disabled={!allAnswered || submitting}
          onClick={handleSubmit}
          className={`px-6 py-3 rounded-md text-white transition ${
            !allAnswered || submitting
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {submitting ? 'Submitting…' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
};

export default FinancialLiteracyQuiz;
