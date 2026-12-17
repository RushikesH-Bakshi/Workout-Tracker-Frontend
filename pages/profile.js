import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getProfile } from '../lib/api';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let canceled = false;

    getProfile()
      .then((profile) => {
        if (!canceled) setUser(profile.user);
      })
      .catch((err) => {
        if (!canceled) setError(err.message);
      })
      .finally(() => {
        if (!canceled) setLoading(false);
      });

    return () => {
      canceled = true;
    };
  }, []);

  if (loading) {
    return <section className="card">Loading profile...</section>;
  }

  if (error) {
    return (
      <section className="card">
        <h1 className="page-title">Profile</h1>
        <div className="alert">{error}</div>
        <Link href="/login" className="button">
          Go to login
        </Link>
      </section>
    );
  }

  return (
    <section className="card">
      <h1 className="page-title">Your Profile</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
    </section>
  );
}
