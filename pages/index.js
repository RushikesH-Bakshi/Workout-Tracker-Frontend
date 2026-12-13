import Link from 'next/link';
import { API_BASE_URL } from '../lib/api';

export default function Home() {
  return (
    <section>
      <div className="hero">
        <div>
          <h1 className="page-title">Welcome to Workout Logger</h1>
          <p>
            Track your push-ups, manage workouts, and review progress with a clean React-based frontend.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '24px' }}>
            <Link href="/signup" className="button">
              Get Started
            </Link>
            <a href={`${API_BASE_URL}/api/getWorkouts`} className="button secondary">
              Browse Workouts
            </a>
          </div>
        </div>

        <img src="/static/images/pushup.png" alt="Workout" />
      </div>
    </section>
  );
}
