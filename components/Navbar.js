import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getProfile, logout } from '../lib/api';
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
  }, [router.pathname]);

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
        <Link href="/workouts">All Workouts</Link>
        {user ? (
          <>
            <Link href="/workouts/new" className="button secondary">
              Add Workout
            </Link>
            <Link href="/profile">Account</Link>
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
