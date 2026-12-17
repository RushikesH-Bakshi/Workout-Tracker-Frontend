import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { deleteWorkout, getWorkoutPlot, getWorkouts } from '../lib/api';

export default function WorkoutsPage() {
  const [result, setResult] = useState(null);
  const [page, setPage] = useState(1);
  const [loadedPage, setLoadedPage] = useState(null);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deletingWorkoutId, setDeletingWorkoutId] = useState(null);
  const [graphRefresh, setGraphRefresh] = useState(0);
  const [graph, setGraph] = useState({ total: 0, url: '', error: '' });

  useEffect(() => {
    let canceled = false;

    getWorkouts(page)
      .then((response) => {
        if (!canceled) {
          setResult(response);
          setLoadedPage(page);
        }
      })
      .catch((err) => {
        if (!canceled) setError(err.message);
      });

    return () => {
      canceled = true;
    };
  }, [page]);

  const workoutCount = result?.total ?? 0;

  useEffect(() => {
    if (workoutCount === 0) return undefined;

    let canceled = false;
    let objectUrl;

    getWorkoutPlot()
      .then((image) => {
        if (!canceled) {
          objectUrl = URL.createObjectURL(image);
          setGraph({ total: workoutCount, url: objectUrl, error: '' });
        }
      })
      .catch((err) => {
        if (!canceled) {
          setGraph({ total: workoutCount, url: '', error: err.message });
        }
      });

    return () => {
      canceled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [workoutCount, graphRefresh]);

  const handleDelete = async (workout) => {
    const workoutDate = new Date(workout.date_posted).toLocaleDateString();
    if (!window.confirm(`Delete the workout from ${workoutDate}? This cannot be undone.`)) {
      return;
    }

    setDeleteError('');
    setDeletingWorkoutId(workout.id);

    try {
      await deleteWorkout(workout.id);
      const updatedResult = await getWorkouts(page);

      if (updatedResult.workouts.length === 0 && page > 1) {
        setPage((currentPage) => currentPage - 1);
        return;
      }

      setResult(updatedResult);
      setLoadedPage(page);
      setGraphRefresh((version) => version + 1);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeletingWorkoutId(null);
    }
  };

  const loading = !error && loadedPage !== page;

  if (loading) {
    return <section className="card">Loading workouts...</section>;
  }

  if (error) {
    return (
      <section className="card">
        <h1 className="page-title">Workouts</h1>
        <div className="alert">{error}</div>
        <Link href="/login" className="button">
          Go to login
        </Link>
      </section>
    );
  }

  return (
    <section className="card">
      <h1 className="page-title">Your Workouts</h1>
      <p>
        <Link href="/workouts/new" className="button">Add Workout</Link>
      </p>
      {deleteError ? <div className="alert" role="alert">{deleteError}</div> : null}
      {result.workouts.length === 0 ? (
        <p>No workouts yet. Add your first workout to get started.</p>
      ) : (
        <div className="table-scroll">
          <table className="table all-workouts-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Count</th>
                <th>Comment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {result.workouts.map((workout) => (
                <tr className="workout-row" key={workout.id}>
                  <td>{new Date(workout.date_posted).toLocaleDateString()}</td>
                  <td>{workout.count}</td>
                  <td>{workout.comment || '-'}</td>
                  <td className="workout-actions-cell">
                    <div className="workout-row-actions">
                      <Link
                        className="button secondary workout-edit-button"
                        href={`/workouts/${workout.id}`}
                        aria-label={`Update workout from ${new Date(workout.date_posted).toLocaleDateString()}`}
                      >
                        Update
                      </Link>
                      <button
                        className="button secondary workout-delete-button"
                        type="button"
                        disabled={deletingWorkoutId === workout.id}
                        onClick={() => handleDelete(workout)}
                        aria-label={`Delete workout from ${new Date(workout.date_posted).toLocaleDateString()}`}
                      >
                        {deletingWorkoutId === workout.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {workoutCount > 0 ? (
        <section className="workout-chart" aria-labelledby="workout-chart-title">
          <h2 id="workout-chart-title">Workout progress</h2>
          {graph.total !== workoutCount ? <p>Loading workout graph...</p> : null}
          {graph.total === workoutCount && graph.error ? (
            <div className="alert">{graph.error}</div>
          ) : null}
          {graph.total === workoutCount && graph.url && !graph.error ? (
            <Image
              className="workout-chart-image"
              src={graph.url}
              alt="Graph of workout counts over time"
              unoptimized
              width={800}
              height={450}
            />
          ) : null}
        </section>
      ) : null}
      {result.pages > 1 ? (
        <div className="nav-links" aria-label="Workout pages">
          <button
            className="button secondary"
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((currentPage) => currentPage - 1)}
          >
            Previous
          </button>
          <span>Page {result.page} of {result.pages}</span>
          <button
            className="button secondary"
            type="button"
            disabled={page >= result.pages}
            onClick={() => setPage((currentPage) => currentPage + 1)}
          >
            Next
          </button>
        </div>
      ) : null}
    </section>
  );
}
