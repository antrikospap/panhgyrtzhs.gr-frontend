import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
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

function safeNextPath(raw) {
  return typeof raw === 'string' && raw.startsWith('/') && !raw.startsWith('//') ? raw : null;
}

export function LoginPage() {
  const { user, login, forgetUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  // Handed over by the page that sent the visitor here: a message to show, and `signedOut` when the
  // backend already ended the session (account deleted), so the stored user must be forgotten here.
  const rawNotice = location.state?.notice;
  const notice = typeof rawNotice === 'string' ? rawNotice : '';
  const signedOut = location.state?.signedOut === true;
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!signedOut) return;
    forgetUser();
    // Consumed: drop the flag so coming back to this history entry later never signs anyone out.
    navigate(`${location.pathname}${location.search}`, { replace: true, state: notice ? { notice } : null });
  }, [signedOut, forgetUser, navigate, location.pathname, location.search, notice]);

  const next = safeNextPath(params.get('next'));
  if (user && !busy && !signedOut) return <Navigate to={next ?? HOME_BY_ROLE[user.role] ?? '/'} replace />;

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
        <Notice kind="success">{notice}</Notice>
        <IconField id="login-identifier" label="Email ή όνομα χρήστη" icon="user" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        <IconField id="login-password" label="Κωδικός" icon="lock" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Notice kind="error">{error}</Notice>
        <button type="submit" className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Σύνδεση…' : 'Σύνδεση'}</button>
        <Link to="/forgot" className="auth__link">Ξέχασα τον κωδικό μου</Link>
        <Link to="/verify-email" className="auth__link">Δεν μου ήρθε το email επιβεβαίωσης</Link>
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
        <p className="muted small">Ο σύνδεσμος ισχύει 1 ώρα. Στην τοπική δοκιμή (EMAIL_TRANSPORT=console) τυπώνεται στην κονσόλα του backend.</p>
        <Link to="/login" className="btn btn--navy btn--block">Σύνδεση</Link>
        <ResendVerification initialEmail={done} compact />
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

/* ── Pages opened from the email links (the backend builds them from FRONTEND_URL) ─────────────── */

/** Same limits as the backend (AuthRules in config/constants.js). */
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;

/**
 * One request per link, even when React runs the effect twice (StrictMode) or the page re-mounts.
 * Only for READ-ONLY checks run on page load (the reset link check, GET /password-reset): links that
 * change something use useLinkConfirmation (a button and a POST) instead.
 * @type {Map<string, Promise<unknown>>}
 */
const linkRequests = new Map();
function requestOnce(path) {
  if (!linkRequests.has(path)) linkRequests.set(path, api(path));
  return linkRequests.get(path);
}

/** Runs the link's request once and reports { status: 'missing' | 'loading' | 'done' | 'error', data, error }. */
function useLinkRequest(path) {
  const [state, setState] = useState({ status: path ? 'loading' : 'missing', data: null, error: null });
  useEffect(() => {
    if (!path) return undefined;
    let active = true;
    requestOnce(path).then(
      (data) => active && setState({ status: 'done', data, error: null }),
      (error) => active && setState({ status: 'error', data: null, error }),
    );
    return () => {
      active = false;
    };
  }, [path]);
  return state;
}

/** Reads the `token` query parameter once and removes it from the address bar/history. */
function useLinkToken() {
  const [params] = useSearchParams();
  const [token] = useState(() => params.get('token')?.trim() ?? '');
  useEffect(() => {
    if (token && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [token]);
  return token;
}

/**
 * One POST per token, even after a double click or a re-mount: confirming an email-change link twice
 * would fail the second time, or send the confirmation email again.
 * @type {Map<string, Promise<unknown>>}
 */
const linkConfirmations = new Map();

/**
 * A link that changes something (email verification, email change) is confirmed by the user with a
 * button, never on page load: the backend only accepts it as a POST (a GET must never change state),
 * and mail scanners or link previews may open the page without the user.
 * Reports { status: 'missing' | 'ready' | 'loading' | 'done' | 'error', data, error, confirm }.
 * @param {string} path - the API endpoint, e.g. '/usersignup/verify'
 * @param {string} token - the link's token ('' when missing)
 */
function useLinkConfirmation(path, token) {
  const [state, setState] = useState({ status: token ? 'ready' : 'missing', data: null, error: null });
  const confirm = useCallback(() => {
    const key = `${path} ${token}`;
    if (!linkConfirmations.has(key)) linkConfirmations.set(key, api(path, { method: 'POST', body: { token } }));
    setState({ status: 'loading', data: null, error: null });
    linkConfirmations.get(key).then(
      (data) => setState({ status: 'done', data, error: null }),
      (error) => setState({ status: 'error', data: null, error }),
    );
  }, [path, token]);
  return { ...state, confirm };
}

/**
 * The new address an email-change link is about, read from the token for DISPLAY only (the backend
 * checks the token's signature when it is confirmed). Null when it cannot be read.
 * @param {string} token
 * @returns {string|null}
 */
function emailChangeTarget(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')));
    return typeof payload.updateTo === 'string' ? payload.updateTo : null;
  } catch {
    return null;
  }
}

/**
 * Asks for a new verification email. The answer is the same whether or not the account exists or is
 * already verified (the backend never reveals it), so the message says "if".
 */
function ResendVerification({ initialEmail = '', compact = false }) {
  const [email, setEmail] = useState(initialEmail);
  const [result, setResult] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setResult({ kind: '', text: '' });
    try {
      await api('/usersignup/resend-verification', { method: 'POST', body: { email: email.trim() } });
      setResult({
        kind: 'success',
        text: 'Αν υπάρχει λογαριασμός με αυτό το email που δεν έχει επιβεβαιωθεί, σου στείλαμε νέο σύνδεσμο. Ο παλιός σύνδεσμος ισχύει μέχρι να λήξει.',
      });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      {compact ? (
        <p className="muted small">Δεν ήρθε; Έλεγξε τα ανεπιθύμητα ή στείλε τον ξανά.</p>
      ) : (
        <IconField id="rv-email" label="Email λογαριασμού" icon="mail" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      )}
      <Notice kind={result.kind || 'error'}>{result.text}</Notice>
      <button type="submit" className={`btn ${compact ? 'btn--outline' : 'btn--navy'} btn--block`} disabled={busy || !email.trim()}>
        {busy ? 'Αποστολή…' : 'Στείλε ξανά το email επιβεβαίωσης'}
      </button>
    </form>
  );
}

/**
 * /verify-email?token=... : the link of the sign-up email. The user confirms with a button, which
 * sends POST /usersignup/verify. Without a token, the resend form.
 */
export function VerifyEmailPage() {
  const token = useLinkToken();
  const { status, error, confirm } = useLinkConfirmation('/usersignup/verify', token);

  if (status === 'ready') {
    return (
      <AuthCard
        title="Επιβεβαίωση email"
        subtitle="Πάτα το κουμπί για να επιβεβαιώσεις το email σου και να ενεργοποιήσεις τον λογαριασμό."
        footer={<Link to="/login">Πίσω στη σύνδεση</Link>}
      >
        <button type="button" className="btn btn--navy btn--block" onClick={confirm}>Επιβεβαίωση email</button>
        <p className="muted small">Αν δεν έκανες εσύ αυτή την εγγραφή, μην πατήσεις το κουμπί: κλείσε τη σελίδα.</p>
      </AuthCard>
    );
  }
  if (status === 'missing') {
    return (
      <AuthCard
        title="Email επιβεβαίωσης"
        subtitle="Γράψε το email με το οποίο έκανες εγγραφή και θα σου στείλουμε νέο σύνδεσμο επιβεβαίωσης."
        footer={<Link to="/login">Πίσω στη σύνδεση</Link>}
      >
        <ResendVerification />
      </AuthCard>
    );
  }
  if (status === 'loading') {
    return <AuthCard title="Επιβεβαίωση email" subtitle="Επιβεβαιώνουμε το email σου…" />;
  }
  if (status === 'error') {
    return (
      <AuthCard
        title="Ο σύνδεσμος δεν λειτούργησε"
        subtitle={error.code === 'TOKEN_EXPIRED' ? 'Ο σύνδεσμος επιβεβαίωσης έχει λήξει (ισχύει 1 ώρα).' : error.message}
        footer={<Link to="/login">Πίσω στη σύνδεση</Link>}
      >
        <p className="muted small">Ζήτησε νέο σύνδεσμο. Λογαριασμοί που δεν επιβεβαιώνονται μέσα σε 24 ώρες διαγράφονται και μπορείς να εγγραφείς ξανά.</p>
        <ResendVerification />
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Το email επιβεβαιώθηκε" subtitle="Ο λογαριασμός σου είναι έτοιμος. Μπορείς να συνδεθείς.">
      <Link to="/login" className="btn btn--navy btn--block">Σύνδεση</Link>
    </AuthCard>
  );
}

/** /reset-password?token=... : the link of the password reset email; chooses the new password. */
export function ResetPasswordPage() {
  const token = useLinkToken();
  const navigate = useNavigate();
  const check = useLinkRequest(token ? `/password-reset?token=${encodeURIComponent(token)}` : '');
  const [form, setForm] = useState({ next: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // Passwords are never trimmed: spaces are valid characters.
  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (form.next.length < PASSWORD_MIN || form.next.length > PASSWORD_MAX) {
      setError(`Ο νέος κωδικός πρέπει να έχει από ${PASSWORD_MIN} έως ${PASSWORD_MAX} χαρακτήρες.`);
      return;
    }
    if (form.next !== form.confirm) {
      setError('Οι δύο κωδικοί δεν ταιριάζουν.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api('/password-reset/confirm', { method: 'POST', body: { token, newPassword: form.next } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
      return;
    }
    // The reset logged the account out everywhere, this browser included: the login page forgets
    // any stored user (signedOut) and shows the notice.
    navigate('/login', {
      replace: true,
      state: { signedOut: true, notice: 'Ο κωδικός σου άλλαξε και αποσυνδέθηκες από όλες τις συσκευές. Συνδέσου με τον νέο κωδικό.' },
    });
  }

  if (check.status === 'missing' || check.status === 'error') {
    return (
      <AuthCard
        title="Ο σύνδεσμος δεν λειτούργησε"
        subtitle={
          check.status === 'missing'
            ? 'Ο σύνδεσμος επαναφοράς δεν είναι πλήρης. Άνοιξέ τον ξανά από το email.'
            : 'Ο σύνδεσμος επαναφοράς δεν είναι έγκυρος, έχει ήδη χρησιμοποιηθεί ή έχει λήξει (ισχύει 1 ώρα).'
        }
        footer={<Link to="/login">Πίσω στη σύνδεση</Link>}
      >
        <Link to="/forgot" className="btn btn--navy btn--block">Ζήτησε νέο σύνδεσμο</Link>
      </AuthCard>
    );
  }
  if (check.status === 'loading') {
    return <AuthCard title="Επαναφορά κωδικού" subtitle="Ελέγχουμε τον σύνδεσμο…" />;
  }
  return (
    <AuthCard title="Νέος κωδικός" subtitle="Διάλεξε νέο κωδικό. Μετά θα αποσυνδεθείς από όλες τις συσκευές." footer={<Link to="/login">Πίσω στη σύνδεση</Link>}>
      <form className="stack" onSubmit={submit} noValidate>
        <IconField id="rp-new" label={`Νέος κωδικός (${PASSWORD_MIN}+ χαρακτήρες)`} icon="lock" type="password" autoComplete="new-password" maxLength={PASSWORD_MAX} value={form.next} onChange={update('next')} />
        <IconField id="rp-confirm" label="Επανάληψη νέου κωδικού" icon="lock" type="password" autoComplete="new-password" maxLength={PASSWORD_MAX} value={form.confirm} onChange={update('confirm')} />
        <Notice kind="error">{error}</Notice>
        <button type="submit" className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Αποθήκευση…' : 'Αποθήκευση κωδικού'}</button>
      </form>
    </AuthCard>
  );
}

/**
 * /email-change?token=... : both links of an email change. The first (sent to the current address)
 * approves the change and sends the second to the new address; the second replaces the email.
 * Either way the user confirms with a button, which sends POST /email-change.
 */
export function EmailChangePage() {
  const token = useLinkToken();
  const { user } = useAuth();
  const { status, data, error, confirm } = useLinkConfirmation('/email-change', token);
  const back = user ? <Link to={HOME_BY_ROLE[user.role] ?? '/'}>Πίσω στην εφαρμογή</Link> : <Link to="/login">Σύνδεση</Link>;

  if (status === 'ready') {
    const target = emailChangeTarget(token);
    return (
      <AuthCard
        title="Αλλαγή email"
        subtitle={target ? `Επιβεβαίωσε ότι θέλεις το email του λογαριασμού σου να γίνει ${target}.` : 'Επιβεβαίωσε την αλλαγή του email του λογαριασμού σου.'}
        footer={back}
      >
        <button type="button" className="btn btn--navy btn--block" onClick={confirm}>Επιβεβαίωση αλλαγής</button>
        <p className="muted small">Αν δεν ζήτησες εσύ αυτή την αλλαγή, μην πατήσεις το κουμπί και άλλαξε τον κωδικό σου.</p>
      </AuthCard>
    );
  }
  if (status === 'loading') {
    return <AuthCard title="Αλλαγή email" subtitle="Ολοκληρώνουμε το βήμα…" />;
  }
  if (status === 'missing' || status === 'error') {
    return (
      <AuthCard
        title="Ο σύνδεσμος δεν λειτούργησε"
        subtitle={status === 'missing' ? 'Ο σύνδεσμος δεν είναι πλήρης. Άνοιξέ τον ξανά από το email.' : error.message}
        footer={back}
      >
        <p className="muted small">Το email σου δεν άλλαξε. Μπορείς να ζητήσεις ξανά την αλλαγή από τη σελίδα «Ο λογαριασμός μου».</p>
      </AuthCard>
    );
  }
  if (data?.step === 'approved') {
    return (
      <AuthCard title="Η αλλαγή εγκρίθηκε" subtitle={`Σου στείλαμε έναν τελευταίο σύνδεσμο στο ${data.newEmail}. Άνοιξέ τον για να ολοκληρωθεί η αλλαγή.`} footer={back}>
        <p className="muted small">Μέχρι τότε συνδέεσαι με το παλιό σου email.</p>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Το email άλλαξε" subtitle={`Το email του λογαριασμού σου είναι πλέον ${data?.newEmail ?? 'το νέο'}. Χρησιμοποίησέ το για να συνδέεσαι.`} footer={back} />
  );
}
