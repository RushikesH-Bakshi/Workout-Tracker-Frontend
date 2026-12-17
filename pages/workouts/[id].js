import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { getWorkout, updateWorkout } from '../../lib/api';

export default function UpdateWorkoutPage() {
  const router = useRouter();
  const workoutId = router.query.id;
  const [form, setForm] = useState({ count: '', comment: '' });
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loadedWorkoutId, setLoadedWorkoutId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!router.isReady || typeof workoutId !== 'string') return undefined;

    let canceled = false;

    getWorkout(workoutId)
      .then(({ workout }) => {
        if (!canceled) {
          setLoadError('');
          setError('');
          setForm({
            count: String(workout.count),
            comment: workout.comment || '',
          });
        }
      })
      .catch((err) => {
        if (!canceled) setLoadError(err.message);
      })
      .finally(() => {
        if (!canceled) setLoadedWorkoutId(workoutId);
      });

    return () => {
      canceled = true;
    };
  }, [router.isReady, workoutId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (typeof workoutId !== 'string') {
      setError('Workout ID is missing');
      return;
    }

    setSaving(true);
    try {
      await updateWorkout(workoutId, {
        count: Number(form.count),
        comment: form.comment,
      });
      await router.push('/workouts');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const loading =
    !router.isReady ||
    typeof workoutId !== 'string' ||
    loadedWorkoutId !== workoutId;

  if (loading) {
    return <section className="card">Loading workout...</section>;
  }

  if (loadError) {
    return (
      <section className="card">
        <h1 className="page-title">Update Workout</h1>
        <div className="alert">{loadError}</div>
        <Link href="/workouts">Back to workouts</Link>
      </section>
    );
  }

  return (
    <section className="card">
      <h1 className="page-title">Update Workout</h1>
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
            {saving ? 'Saving...' : 'Save changes'}
          </button>
          <Link href="/workouts">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
