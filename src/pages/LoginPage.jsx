import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { HOME_BY_ROLE, useAuth } from '../auth.jsx';
import Notice from '../components/Notice.jsx';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const next = params.get('next');
  if (user && !busy) return <Navigate to={next ?? HOME_BY_ROLE[user.role] ?? '/'} replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const account = await login(identifier, password);
      navigate(next ?? HOME_BY_ROLE[account.role] ?? '/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="login">
      <h1 className="page-title">Σύνδεση</h1>
      <form className="stack-form" onSubmit={submit}>
        <label className="field">
          <span className="field__label">Email ή όνομα χρήστη</span>
          <input id="login-identifier" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        </label>
        <label className="field">
          <span className="field__label">Κωδικός</span>
          <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <Notice kind="error">{error}</Notice>
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Σύνδεση…' : 'Σύνδεση'}</button>
      </form>
      <p className="muted small">Για δοκιμές, οι mock λογαριασμοί κάθε ρόλου και οι κωδικοί τους είναι στο <code>data/users.js</code> του backend.</p>
    </section>
  );
}
