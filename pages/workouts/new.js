import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { createWorkout } from '../../lib/api';

export default function NewWorkoutPage() {
  const router = useRouter();
  const [form, setForm] = useState({ count: '', comment: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await createWorkout({ count: Number(form.count), comment: form.comment });
      await router.push('/workouts');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card">
      <h1 className="page-title">Add Workout</h1>
      {error ? <div className="alert">{error}</div> : null}
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="count">Workout count</label>
          <input
            id="count"
            type="number"
            min="0"
            step="1"
            required
            value={form.count}
            onChange={(event) => setForm({ ...form, count: event.target.value })}
          />
        </div>
        <div className="input-group">
          <label htmlFor="comment">Comment</label>
          <textarea
            id="comment"
            rows="4"
            value={form.comment}
            onChange={(event) => setForm({ ...form, comment: event.target.value })}
          />
        </div>
        <div className="form-actions">
          <button className="button" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save workout'}
          </button>
          <Link href="/workouts">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
