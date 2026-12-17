import Link from 'next/link';
import Image from 'next/image';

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
            <Link href="/workouts" className="button secondary">
              Browse Workouts
            </Link>
          </div>
        </div>

        <Image
          src="/static/images/pushup.png"
          alt="Workout"
          width={1280}
          height={720}
        />
      </div>
    </section>
  );
}
