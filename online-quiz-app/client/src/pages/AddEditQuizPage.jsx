import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { quizAPI } from '../services/api';
import { QUIZ_CATEGORIES, QUIZ_DIFFICULTIES } from '../utils/formatters';

const createEmptyQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  marks: 1,
});

const AddEditQuizPage = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('JavaScript');
  const [difficulty, setDifficulty] = useState('Easy');
  const [duration, setDuration] = useState(10);
  const [questions, setQuestions] = useState([createEmptyQuestion()]);

  useEffect(() => {
    if (!isEditMode) return;

    const loadQuiz = async () => {
      try {
        const { data } = await quizAPI.getById(id, true);
        const q = data.quiz;
        setTitle(q.title || '');
        setDescription(q.description || '');
        setCategory(q.category || 'JavaScript');
        setDifficulty(q.difficulty || 'Easy');
        setDuration(q.duration || 10);
        setQuestions(
          (q.questions || []).map((item) => {
            const idx = (item.options || []).indexOf(item.correctAnswer);
            return {
              questionText: item.questionText || '',
              options:
                item.options?.length === 4 ? [...item.options] : ['', '', '', ''],
              correctIndex: idx >= 0 ? idx : 0,
              marks: item.marks || 1,
            };
          })
        );
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load quiz for editing.');
        navigate('/admin/quizzes', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [id, isEditMode, navigate, showError]);

  const handleQuestionCountAdjust = (targetCount) => {
    const count = Math.max(1, Math.min(50, Number(targetCount) || 1));
    setQuestions((prev) => {
      if (count === prev.length) return prev;
      if (count > prev.length) {
        const extras = Array.from({ length: count - prev.length }, createEmptyQuestion);
        return [...prev, ...extras];
      }
      return prev.slice(0, count);
    });
  };

  const updateQuestionField = (qIdx, field, value) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIdx ? { ...q, [field]: value } : q))
    );
  };

  const updateOption = (qIdx, optIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx) return q;
        const nextOptions = [...q.options];
        nextOptions[optIdx] = value;
        return { ...q, options: nextOptions };
      })
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  };

  const removeQuestion = (qIdx) => {
    if (questions.length <= 1) {
      showError('A quiz must have at least one question.');
      return;
    }
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIdx));
  };

  const validateForm = () => {
    if (!title.trim()) {
      showError('Quiz title is required.');
      return false;
    }
    if (!duration || Number(duration) < 1 || Number(duration) > 180) {
      showError('Quiz duration must be between 1 and 180 minutes.');
      return false;
    }
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        showError(`Question ${i + 1}: Please enter the question text.`);
        return false;
      }
      const trimmedOpts = q.options.map((o) => o.trim());
      if (trimmedOpts.some((o) => !o)) {
        showError(`Question ${i + 1}: Please fill in all four options.`);
        return false;
      }
      if (new Set(trimmedOpts).size !== 4) {
        showError(`Question ${i + 1}: All four options must be unique.`);
        return false;
      }
      if (Number(q.marks) < 1) {
        showError(`Question ${i + 1}: Marks must be at least 1.`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      duration: Number(duration),
      questions: questions.map((q) => {
        const trimmedOptions = q.options.map((o) => o.trim());
        return {
          questionText: q.questionText.trim(),
          options: trimmedOptions,
          correctAnswer: trimmedOptions[q.correctIndex] || trimmedOptions[0],
          marks: Number(q.marks) || 1,
        };
      }),
    };

    setSaving(true);
    try {
      if (isEditMode) {
        await quizAPI.update(id, payload);
        showSuccess('Quiz updated successfully!');
      } else {
        await quizAPI.create(payload);
        showSuccess('Quiz created successfully!');
      }
      navigate('/admin/quizzes');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to save quiz.');
    } finally {
      setSaving(false);
    }
  };

  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 1), 0);

  return (
    <DashboardLayout pageTitle={isEditMode ? 'Edit Quiz' : 'Add New Quiz'}>
      {loading ? (
        <LoadingSpinner label="Loading quiz details..." />
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="page-header">
            <div>
              <h1>{isEditMode ? 'Edit Quiz' : 'Create New Quiz'}</h1>
              <p>
                Configure quiz details, duration, and multiple-choice questions
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <Link to="/admin/quizzes" className="btn btn-secondary">
                <ArrowLeft size={16} /> Back
              </Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : isEditMode ? 'Update Quiz' : 'Publish Quiz'}
              </button>
            </div>
          </div>

          {/* Quiz Metadata Card */}
          <div className="card" style={{ padding: '1.6rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.15rem' }}>
              Quiz Settings
            </h2>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="quiz-title">
                  Quiz Title *
                </label>
                <input
                  id="quiz-title"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Advanced JavaScript Patterns"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="quiz-category">
                  Category *
                </label>
                <select
                  id="quiz-category"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {QUIZ_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="quiz-difficulty">
                  Difficulty Level *
                </label>
                <select
                  id="quiz-difficulty"
                  className="form-control"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  {QUIZ_DIFFICULTIES.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="quiz-duration">
                  Duration (Minutes) *
                </label>
                <input
                  id="quiz-duration"
                  type="number"
                  min={1}
                  max={180}
                  className="form-control"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="quiz-qcount">
                  Number of Questions
                </label>
                <input
                  id="quiz-qcount"
                  type="number"
                  min={1}
                  max={50}
                  className="form-control"
                  value={questions.length}
                  onChange={(e) => handleQuestionCountAdjust(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="quiz-description">
                Description (Optional)
              </label>
              <textarea
                id="quiz-description"
                rows={2}
                className="form-control"
                placeholder="Brief overview of what this quiz covers..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Questions Builder Header */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                Questions ({questions.length})
              </h2>
              <span className="badge badge-blue">Total Marks: {totalMarks}</span>
            </div>

            <button
              type="button"
              className="btn btn-outline-purple"
              onClick={addQuestion}
            >
              <Plus size={16} /> Add Question
            </button>
          </div>

          {/* Question Cards */}
          <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2rem' }}>
            {questions.map((q, qIdx) => (
              <div key={qIdx} className="card" style={{ padding: '1.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    marginBottom: '1rem',
                    paddingBottom: '0.75rem',
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  <span style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>
                    Question #{qIdx + 1}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                      }}
                    >
                      Marks:
                      <input
                        type="number"
                        min={1}
                        max={20}
                        className="form-control"
                        style={{ width: 72, padding: '0.35rem 0.55rem' }}
                        value={q.marks}
                        onChange={(e) =>
                          updateQuestionField(qIdx, 'marks', e.target.value)
                        }
                      />
                    </label>

                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeQuestion(qIdx)}
                      title="Delete question"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Question Text *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter the question..."
                    value={q.questionText}
                    onChange={(e) =>
                      updateQuestionField(qIdx, 'questionText', e.target.value)
                    }
                    required
                  />
                </div>

                <div style={{ marginBottom: '0.5rem' }}>
                  <span className="form-label">
                    Options &amp; Correct Answer * (select the correct radio button)
                  </span>
                </div>

                <div className="grid-2" style={{ gap: '0.85rem' }}>
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = q.correctIndex === optIdx;
                    return (
                      <div
                        key={optIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          padding: '0.45rem 0.6rem',
                          borderRadius: 10,
                          border: isCorrect
                            ? '1.5px solid #16a34a'
                            : '1px solid var(--border-color)',
                          background: isCorrect ? '#f0fdf4' : '#ffffff',
                        }}
                      >
                        <input
                          type="radio"
                          name={`correct-${qIdx}`}
                          checked={isCorrect}
                          onChange={() =>
                            updateQuestionField(qIdx, 'correctIndex', optIdx)
                          }
                          aria-label={`Mark option ${optIdx + 1} as correct`}
                          style={{ cursor: 'pointer', width: 16, height: 16 }}
                        />
                        <input
                          type="text"
                          className="form-control"
                          style={{ border: 'none', boxShadow: 'none', padding: '0.4rem' }}
                          placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                          value={opt}
                          onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                          required
                        />
                        {isCorrect && (
                          <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0 }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <button
              type="button"
              className="btn btn-outline-purple"
              onClick={addQuestion}
            >
              <Plus size={16} /> Add Another Question
            </button>

            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <Save size={18} />
              {saving ? 'Saving Quiz...' : isEditMode ? 'Save Changes' : 'Create Quiz'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

export default AddEditQuizPage;
