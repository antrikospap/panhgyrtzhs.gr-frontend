import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { HOME_BY_ROLE, useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import Notice from '../components/Notice.jsx';

function AuthCard({ title, subtitle, children, footer }) {
  return (
    <main className="auth">
      <div className="auth__card">
        <span className="auth__icon"><Icon name="calendar" size={26} /></span>
        <h1 className="auth__title">{title}</h1>
        {subtitle && <p className="auth__sub">{subtitle}</p>}
        {children}
        {footer && <p className="auth__foot">{footer}</p>}
      </div>
    </main>
  );
}

function IconField({ id, label, icon, ...input }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field__label">{label}</span>
      <span className="field__box">
        <Icon name={icon} size={17} />
        <input id={id} {...input} />
      </span>
    </label>
  );
}

export function LoginPage() {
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
    <AuthCard
      title="Σύνδεση"
      subtitle="Μπες για να κρατήσεις θέσεις και να βαθμολογείς."
      footer={<>Δεν έχεις λογαριασμό; <Link to="/signup">Εγγραφή</Link></>}
    >
      <form className="stack" onSubmit={submit}>
        <IconField id="login-identifier" label="Email ή όνομα χρήστη" icon="user" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        <IconField id="login-password" label="Κωδικός" icon="lock" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Notice kind="error">{error}</Notice>
        <button type="submit" className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Σύνδεση…' : 'Σύνδεση'}</button>
        <Link to="/forgot" className="auth__link">Ξέχασα τον κωδικό μου</Link>
      </form>
      <p className="muted small auth__hint">Για δοκιμές, οι mock λογαριασμοί κάθε ρόλου είναι στο <code>data/users.js</code> του backend.</p>
    </AuthCard>
  );
}

export function SignupPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/usersignup', { method: 'POST', body: { ...form, email: form.email.trim(), username: form.username.trim() } });
      setDone(form.email.trim());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthCard title="Έλεγξε το email σου" subtitle={`Στείλαμε σύνδεσμο επιβεβαίωσης στο ${done}. Άνοιξέ τον και μετά συνδέσου.`}>
        <p className="muted small">Στην τοπική δοκιμή τα emails δεν φεύγουν: ο σύνδεσμος τυπώνεται στην κονσόλα του backend.</p>
        <Link to="/login" className="btn btn--navy btn--block">Σύνδεση</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Εγγραφή"
      subtitle="Δημιούργησε λογαριασμό για να συνεχίσεις"
      footer={<>Έχεις ήδη λογαριασμό; <Link to="/login">Σύνδεση</Link></>}
    >
      <form className="stack" onSubmit={submit}>
        <IconField id="su-username" label="Όνομα χρήστη" icon="user" autoComplete="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+" title="3-30 χαρακτήρες: γράμματα, αριθμοί, _ ή ." value={form.username} onChange={update('username')} />
        <IconField id="su-email" label="Email" icon="mail" type="email" autoComplete="email" required value={form.email} onChange={update('email')} />
        <IconField id="su-password" label="Κωδικός" icon="lock" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={update('password')} />
        <Notice kind="error">{error}</Notice>
        <button type="submit" className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Εγγραφή…' : 'Εγγραφή'}</button>
        <Link to="/become-provider" className="btn btn--yellow btn--block"><Icon name="megaphone" /> Γίνε Πανηγυρτζής</Link>
      </form>
    </AuthCard>
  );
}

export function ForgotPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/password-reset', { method: 'POST', body: { email: email.trim() } });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard
      title="Επαναφορά κωδικού"
      subtitle={sent ? undefined : 'Γράψε το email σου και θα σου στείλουμε σύνδεσμο.'}
      footer={<Link to="/login">Πίσω στη σύνδεση</Link>}
    >
      {sent ? (
        <Notice kind="success">Αν υπάρχει λογαριασμός με αυτό το email, στάλθηκε σύνδεσμος επαναφοράς.</Notice>
      ) : (
        <form className="stack" onSubmit={submit}>
          <IconField id="fg-email" label="Email" icon="mail" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Notice kind="error">{error}</Notice>
          <button type="submit" className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Αποστολή…' : 'Στείλε σύνδεσμο'}</button>
        </form>
      )}
    </AuthCard>
  );
}

export function BecomeProviderPage() {
  const [form, setForm] = useState({ fullName: '', organization: '', email: '', phone: '', area: '', password: '', files: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { files, ...rest } = form;
    const verificationFiles = files.split(/\s+/).filter(Boolean);
    try {
      await api('/providersignup', { method: 'POST', body: { ...rest, email: rest.email.trim(), verificationFiles } });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthCard title="Η αίτηση στάλθηκε" subtitle="Επιβεβαίωσε το email σου με τον σύνδεσμο που σου στείλαμε. Μετά θα την εξετάσει διαχειριστής και θα ενημερωθείς.">
        <Link to="/" className="btn btn--navy btn--block">Πίσω στην αρχική</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Γίνε Πανηγυρτζής"
      subtitle="Συμπλήρωσε τα στοιχεία του φορέα σου. Θα ελέγξουμε τα έγγραφα πριν ενεργοποιηθεί ο λογαριασμός."
      footer={<>Έχεις ήδη λογαριασμό; <Link to="/login">Σύνδεση</Link></>}
    >
      <form className="stack" onSubmit={submit}>
        <IconField id="bp-full" label="Ονοματεπώνυμο υπευθύνου" icon="user" required maxLength={100} value={form.fullName} onChange={update('fullName')} />
        <IconField id="bp-org" label="Φορέας / Οργάνωση" icon="megaphone" required maxLength={200} value={form.organization} onChange={update('organization')} />
        <IconField id="bp-email" label="Email" icon="mail" type="email" required value={form.email} onChange={update('email')} />
        <IconField id="bp-phone" label="Τηλέφωνο" icon="user" type="tel" required value={form.phone} onChange={update('phone')} />
        <IconField id="bp-area" label="Περιοχή" icon="pin" required maxLength={100} value={form.area} onChange={update('area')} />
        <IconField id="bp-password" label="Κωδικός" icon="lock" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={update('password')} />
        <label className="field" htmlFor="bp-files">
          <span className="field__label">Έγγραφα επαλήθευσης (ένας σύνδεσμος https:// ανά γραμμή)</span>
          <textarea id="bp-files" rows={3} required value={form.files} onChange={update('files')} placeholder="https://…" />
        </label>
        <Notice kind="error">{error}</Notice>
        <button type="submit" className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Αποστολή…' : 'Αποστολή αίτησης'}</button>
      </form>
    </AuthCard>
  );
}
