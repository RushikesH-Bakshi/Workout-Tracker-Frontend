import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API_BASE_URL, getProfile, logout } from '../lib/api';
import { useRouter } from 'next/router';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    let canceled = false;

    getProfile()
      .then((profile) => {
        if (!canceled) setUser(profile.user);
      })
      .catch(() => {
        if (!canceled) setUser(null);
      });

    return () => {
      canceled = true;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="navbar">
      <Link href="/" className="logo">
        Workout Logger
      </Link>
      <div className="nav-links">
        <a href={`${API_BASE_URL}/api/getWorkouts`}>All Workouts</a>
        <a href={`${API_BASE_URL}/api/profile`}>Account</a>
        {user ? (
          <>
            <a href={`${API_BASE_URL}/api/newWorkout`} className="button secondary">
              Add Workout
            </a>
            <button className="button" type="button" onClick={handleLogout}>
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link href="/signup" className="button secondary">
              Sign In
            </Link>
            <Link href="/login" className="button">
              Login
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
