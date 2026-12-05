import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth, useLogout } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import Notice from '../components/Notice.jsx';
import { ROLE_LABELS, dateTime, deviceLabel, ipLabel } from '../format.js';

/** Same limits as the backend (AuthRules in config/constants.js). */
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;
const USERNAME_MIN = 3;
const USERNAME_MAX = 30;
const USERNAME_PATTERN = /^[a-zA-Z0-9_.]+$/;
const EMAIL_MAX = 254;
/** Same shape the backend accepts: one "@", a dotted domain, no spaces. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_RESULT = { kind: '', text: '' };

/**
 * The page is shared by every role and drawn with the classes of the shell it sits in:
 * the cream pages of users and providers, or the dark admin console.
 */
const THEMES = {
  light: {
    section: 'section',
    heading: 'heading heading--small',
    muted: 'muted small',
    list: 'sent-list',
    info: 'device__info',
    current: 'status status--current',
    row: 'confirm__row',
    form: 'form-card',
    formDanger: 'form-card form-card--danger',
    full: 'form-card__full',
    button: 'btn btn--outline btn--small',
    primary: 'btn btn--navy',
    danger: 'btn btn--danger',
    dangerSmall: 'btn btn--danger btn--small',
  },
  admin: {
    section: 'a-block',
    heading: 'a-section',
    muted: 'a-muted',
    list: 'a-list',
    info: 'a-item__main',
    current: 'a-tag a-tag--blue',
    row: 'a-row',
    form: 'a-card',
    formDanger: 'a-card a-card--danger',
    full: '',
    button: 'a-btn',
    primary: 'a-btn a-btn--green',
    danger: 'a-btn a-btn--red',
    dangerSmall: 'a-btn a-btn--red',
  },
};

/** Result of an action, in the style of the current shell. */
function Message({ theme, result }) {
  if (!result.text) return null;
  if (theme === 'admin') {
    const kind = result.kind === 'success' ? 'ok' : 'error';
    return <p className={`a-flash a-flash--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{result.text}</p>;
  }
  return <Notice kind={result.kind}>{result.text}</Notice>;
}

/** A labelled input, in the style of the current shell. */
function Field({ theme, ui, label, full = false, ...input }) {
  if (theme === 'admin') {
    return (
      <label className="a-field">
        <span>{label}</span>
        <input {...input} />
      </label>
    );
  }
  return (
    <label className={`field ${full ? ui.full : ''}`}>
      <span className="field__label">{label}</span>
      <input {...input} />
    </label>
  );
}

/**
 * Account settings of the logged-in user (any role): the devices logged in to the account,
 * password change and account deletion. Every call goes to /users/{username}..., which the backend
 * allows only for the account of the current session.
 */
export default function AccountPage({ theme = 'light' }) {
  const { user } = useAuth();
  const ui = THEMES[theme];
  // Bumped after a password change, which logs the other devices out: the device list reloads.
  const [sessionsVersion, setSessionsVersion] = useState(0);

  if (!user) return null;
  const accountPath = `/users/${encodeURIComponent(user.username)}`;
  const props = { theme, ui, accountPath };

  return (
    <div className="account">
      {theme === 'admin' ? (
        <header className="admin__head">
          <h1>Ο λογαριασμός μου</h1>
          <p>Συνδεδεμένες συσκευές, κωδικός πρόσβασης και διαγραφή λογαριασμού</p>
        </header>
      ) : (
        <>
          <h1 className="title">Ο λογαριασμός μου</h1>
          <p className="lede">Δες πού είσαι συνδεδεμένος, άλλαξε τον κωδικό σου ή διάγραψε τον λογαριασμό σου.</p>
        </>
      )}
      <p className={ui.muted}>
        Συνδεδεμένος ως <strong>{user.username}</strong> · {ROLE_LABELS[user.role]}
      </p>

      <DetailsSection {...props} username={user.username} />
      <SessionsSection {...props} version={sessionsVersion} />
      <PasswordSection {...props} username={user.username} onChanged={() => setSessionsVersion((v) => v + 1)} />
      <DeleteSection {...props} role={user.role} />
    </div>
  );
}

/** The first problem with a new username, checked before anything is sent; '' when it is fine. */
function usernameProblem(value, current) {
  if (value.length < USERNAME_MIN || value.length > USERNAME_MAX) {
    return `Το όνομα χρήστη πρέπει να έχει από ${USERNAME_MIN} έως ${USERNAME_MAX} χαρακτήρες.`;
  }
  if (!USERNAME_PATTERN.test(value)) return 'Το όνομα χρήστη δέχεται μόνο λατινικά γράμματα, αριθμούς, «_» και «.».';
  if (value.toLowerCase() === current.toLowerCase()) return 'Αυτό είναι ήδη το όνομα χρήστη σου.';
  return '';
}

/** Username (applied at once) and email (two-step, password required) of the account. */
function DetailsSection({ theme, ui, accountPath, username }) {
  const { updateUser } = useAuth();
  const [email, setEmail] = useState(null);
  const [newUsername, setNewUsername] = useState('');
  const [usernamePassword, setUsernamePassword] = useState('');
  const [emailForm, setEmailForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState('');
  const [nameResult, setNameResult] = useState(EMPTY_RESULT);
  const [emailResult, setEmailResult] = useState(EMPTY_RESULT);

  // The current email is shown so the user knows where the approval link will go.
  useEffect(() => {
    let active = true;
    api(accountPath)
      .then((profile) => active && setEmail(profile?.email ?? ''))
      .catch(() => active && setEmail(''));
    return () => {
      active = false;
    };
  }, [accountPath]);

  async function changeUsername(e) {
    e.preventDefault();
    if (busy) return;
    const value = newUsername.trim();
    const problem = usernameProblem(value, username);
    if (problem) {
      setNameResult({ kind: 'error', text: problem });
      return;
    }
    if (!usernamePassword) {
      setNameResult({ kind: 'error', text: 'Συμπλήρωσε τον κωδικό σου για να αλλάξεις το όνομα χρήστη.' });
      return;
    }
    setBusy('username');
    setNameResult(EMPTY_RESULT);
    try {
      const data = await api(accountPath, { method: 'PUT', body: { new_username: value, current_password: usernamePassword } });
      // Every account URL uses the username: store the new one (the backend keeps it in lowercase).
      updateUser({ username: data.username });
      setNewUsername('');
      setUsernamePassword('');
      setNameResult({ kind: 'success', text: `Το όνομα χρήστη σου είναι πλέον «${data.username}». Συνδέεσαι και με αυτό.` });
    } catch (err) {
      setNameResult({ kind: 'error', text: err.message });
    } finally {
      setBusy('');
    }
  }

  async function changeEmail(e) {
    e.preventDefault();
    if (busy) return;
    const value = emailForm.email.trim();
    if (!EMAIL_PATTERN.test(value) || value.length > EMAIL_MAX) {
      setEmailResult({ kind: 'error', text: 'Γράψε ένα έγκυρο email.' });
      return;
    }
    if (email && value.toLowerCase() === email.toLowerCase()) {
      setEmailResult({ kind: 'error', text: 'Αυτό είναι ήδη το email σου.' });
      return;
    }
    if (!emailForm.password) {
      setEmailResult({ kind: 'error', text: 'Συμπλήρωσε τον κωδικό σου για να αλλάξεις το email.' });
      return;
    }
    setBusy('email');
    setEmailResult(EMPTY_RESULT);
    try {
      await api(accountPath, { method: 'PUT', body: { new_email: value, current_password: emailForm.password } });
      setEmailForm({ email: '', password: '' });
      setEmailResult({
        kind: 'success',
        text: `Στείλαμε σύνδεσμο έγκρισης στο τρέχον email σου${email ? ` (${email})` : ''}. Άνοιξέ τον και μετά τον σύνδεσμο που θα σταλεί στο ${value}. Μέχρι τότε το email σου δεν αλλάζει.`,
      });
    } catch (err) {
      setEmailResult({ kind: 'error', text: err.message });
    } finally {
      setBusy('');
    }
  }

  return (
    <section className={ui.section} aria-labelledby="account-details">
      <h2 id="account-details" className={ui.heading}>Στοιχεία λογαριασμού</h2>
      <form className={ui.form} onSubmit={changeUsername} noValidate>
        <p className={`${ui.full} ${ui.muted}`}>
          Τρέχον όνομα χρήστη: <strong>{username}</strong>. Η αλλαγή γίνεται αμέσως.
        </p>
        <Field
          theme={theme} ui={ui} full label={`Νέο όνομα χρήστη (${USERNAME_MIN}-${USERNAME_MAX} χαρακτήρες: γράμματα, αριθμοί, _ ή .)`}
          id="acc-username" autoComplete="off" maxLength={USERNAME_MAX} value={newUsername}
          onChange={(e) => setNewUsername(e.target.value)}
        />
        <Field
          theme={theme} ui={ui} full label="Τρέχων κωδικός" id="acc-username-password" type="password" autoComplete="current-password"
          maxLength={PASSWORD_MAX} value={usernamePassword} onChange={(e) => setUsernamePassword(e.target.value)}
        />
        <div className={`${ui.full} stack`}>
          <Message theme={theme} result={nameResult} />
          <div className={ui.row}>
            <button type="submit" className={ui.primary} disabled={Boolean(busy)}>
              <Icon name="user" size={16} /> {busy === 'username' ? 'Αλλάζει…' : 'Αλλαγή ονόματος χρήστη'}
            </button>
          </div>
        </div>
      </form>

      <form className={`${ui.form} account__gap`} onSubmit={changeEmail} noValidate>
        <p className={`${ui.full} ${ui.muted}`}>
          Τρέχον email: <strong>{email === null ? 'φορτώνει…' : email || '—'}</strong>. Για ασφάλεια η αλλαγή γίνεται σε δύο βήματα: πρώτα την
          εγκρίνεις από το τρέχον email σου και μετά την επιβεβαιώνεις από το νέο.
        </p>
        <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
        <Field
          theme={theme} ui={ui} label="Νέο email" id="acc-email" type="email" autoComplete="email" maxLength={EMAIL_MAX}
          value={emailForm.email} onChange={(e) => setEmailForm((prev) => ({ ...prev, email: e.target.value }))}
        />
        <Field
          theme={theme} ui={ui} label="Τρέχων κωδικός" id="acc-email-password" type="password" autoComplete="current-password"
          maxLength={PASSWORD_MAX} value={emailForm.password} onChange={(e) => setEmailForm((prev) => ({ ...prev, password: e.target.value }))}
        />
        <div className={`${ui.full} stack`}>
          <Message theme={theme} result={emailResult} />
          <div className={ui.row}>
            <button type="submit" className={ui.primary} disabled={Boolean(busy)}>
              <Icon name="mail" size={16} /> {busy === 'email' ? 'Στέλνεται…' : 'Αλλαγή email'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

function SessionsSection({ theme, ui, accountPath, version }) {
  const logout = useLogout();
  const [sessions, setSessions] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(EMPTY_RESULT);

  const load = useCallback(async () => {
    try {
      const list = await api(`${accountPath}/sessions`);
      // This device first, then the most recently active ones (the backend's order).
      setSessions([...list].sort((a, b) => Number(b.current) - Number(a.current)));
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    }
  }, [accountPath]);

  useEffect(() => {
    load();
  }, [load, version]);

  /** Runs one action on the list, then reloads it (it may have changed on another device meanwhile). */
  async function run(key, action, success) {
    setBusy(key);
    setResult(EMPTY_RESULT);
    try {
      const data = await action();
      setResult({ kind: 'success', text: success(data) });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
      if (err.status === 401) return; // This device was logged out: the page is closing.
    } finally {
      setBusy('');
    }
    await load();
  }

  const revoke = (session) =>
    run(
      session.id,
      () => api(`${accountPath}/sessions/${encodeURIComponent(session.id)}`, { method: 'DELETE' }),
      () => `Η συσκευή «${deviceLabel(session.userAgent)}» αποσυνδέθηκε.`,
    );

  const revokeOthers = () =>
    run(
      'others',
      () => api(`${accountPath}/sessions`, { method: 'DELETE' }),
      ({ revoked }) =>
        revoked === 0
          ? 'Δεν υπήρχαν άλλες συνδεδεμένες συσκευές.'
          : `Αποσυνδέθηκαν ${revoked} ${revoked === 1 ? 'συσκευή' : 'συσκευές'}.`,
    );

  /** Every other device first; only if that worked, this one too (otherwise the others would stay in). */
  async function logoutEverywhere() {
    setBusy('all');
    setResult(EMPTY_RESULT);
    try {
      await api(`${accountPath}/sessions`, { method: 'DELETE' });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
      setBusy('');
      return;
    }
    await logout();
  }

  const others = sessions?.filter((s) => !s.current).length ?? 0;

  return (
    <section className={ui.section} aria-labelledby="account-sessions">
      <h2 id="account-sessions" className={ui.heading}>Συνδεδεμένες συσκευές</h2>
      <p className={ui.muted}>
        Κάθε σύνδεση από άλλο πρόγραμμα περιήγησης ή συσκευή εμφανίζεται εδώ. Αν δεν αναγνωρίζεις κάποια, αποσύνδεσέ την και άλλαξε τον κωδικό σου.
      </p>
      <Message theme={theme} result={result} />
      {loadError && <Message theme={theme} result={{ kind: 'error', text: loadError }} />}
      {!sessions && !loadError && <p className={ui.muted} role="status">Φορτώνει…</p>}

      {sessions && (
        <ul className={ui.list}>
          {sessions.map((session) => (
            <li key={session.id} className={theme === 'admin' ? 'a-item' : 'device'}>
              <div className={ui.info}>
                <strong>{deviceLabel(session.userAgent)}</strong>
                {session.current && <span className={ui.current}>Αυτή η συσκευή</span>}
                <p className={ui.muted}>
                  IP: {ipLabel(session.ipAddress)} · Τελευταία δραστηριότητα: {dateTime(session.lastActiveAt)}
                </p>
                <p className={ui.muted}>
                  Σύνδεση: {dateTime(session.createdAt)} · Λήγει: {dateTime(session.expiresAt)}
                </p>
              </div>
              {session.current ? (
                <button type="button" className={ui.button} disabled={Boolean(busy)} onClick={logout}>
                  <Icon name="logout" size={15} /> Αποσύνδεση
                </button>
              ) : (
                <button type="button" className={ui.dangerSmall} disabled={Boolean(busy)} onClick={() => revoke(session)}>
                  {busy === session.id ? 'Αποσυνδέεται…' : 'Αποσύνδεση συσκευής'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {sessions && (
        <div className={`${ui.row} account__actions`}>
          <button type="button" className={ui.button} disabled={Boolean(busy) || others === 0} onClick={revokeOthers}>
            {busy === 'others' ? 'Αποσυνδέονται…' : 'Αποσύνδεση από όλες τις άλλες συσκευές'}
          </button>
          <button type="button" className={ui.dangerSmall} disabled={Boolean(busy)} onClick={logoutEverywhere}>
            <Icon name="logout" size={15} /> {busy === 'all' ? 'Αποσύνδεση…' : 'Αποσύνδεση παντού (και από εδώ)'}
          </button>
        </div>
      )}
    </section>
  );
}

const EMPTY_PASSWORDS = { current: '', next: '', confirm: '' };

/** The first problem with the password form, checked before anything is sent; '' when it is fine. */
function passwordProblem({ current, next, confirm }) {
  if (!current) return 'Συμπλήρωσε τον τρέχοντα κωδικό σου.';
  if (next.length < PASSWORD_MIN || next.length > PASSWORD_MAX) {
    return `Ο νέος κωδικός πρέπει να έχει από ${PASSWORD_MIN} έως ${PASSWORD_MAX} χαρακτήρες.`;
  }
  if (next !== confirm) return 'Οι δύο νέοι κωδικοί δεν ταιριάζουν.';
  if (next === current) return 'Ο νέος κωδικός πρέπει να είναι διαφορετικός από τον τρέχοντα.';
  return '';
}

function PasswordSection({ theme, ui, accountPath, username, onChanged }) {
  const [form, setForm] = useState(EMPTY_PASSWORDS);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(EMPTY_RESULT);
  // Passwords are never trimmed: spaces are valid characters.
  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const problem = passwordProblem(form);
    if (problem) {
      setResult({ kind: 'error', text: problem });
      return;
    }
    setBusy(true);
    setResult(EMPTY_RESULT);
    try {
      // The answer carries a new session cookie for this device; the browser stores it by itself.
      await api(accountPath, { method: 'PUT', body: { current_password: form.current, new_password: form.next } });
      setForm(EMPTY_PASSWORDS);
      setResult({ kind: 'success', text: 'Ο κωδικός σου άλλαξε. Όλες οι άλλες συσκευές αποσυνδέθηκαν και σου στείλαμε ενημερωτικό email.' });
      onChanged();
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={ui.section} aria-labelledby="account-password">
      <h2 id="account-password" className={ui.heading}>Αλλαγή κωδικού</h2>
      <form className={ui.form} onSubmit={submit} noValidate>
        {/* Lets password managers save the new password for the right account. */}
        <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
        <Field
          theme={theme} ui={ui} full label="Τρέχων κωδικός" id="pw-current" type="password"
          autoComplete="current-password" maxLength={PASSWORD_MAX} value={form.current} onChange={update('current')}
        />
        <Field
          theme={theme} ui={ui} label={`Νέος κωδικός (${PASSWORD_MIN}+ χαρακτήρες)`} id="pw-new" type="password"
          autoComplete="new-password" maxLength={PASSWORD_MAX} value={form.next} onChange={update('next')}
        />
        <Field
          theme={theme} ui={ui} label="Επανάληψη νέου κωδικού" id="pw-confirm" type="password"
          autoComplete="new-password" maxLength={PASSWORD_MAX} value={form.confirm} onChange={update('confirm')}
        />
        <div className={`${ui.full} stack`}>
          <Message theme={theme} result={result} />
          <div className={ui.row}>
            <button type="submit" className={ui.primary} disabled={busy}>
              <Icon name="lock" size={16} /> {busy ? 'Αλλάζει…' : 'Αλλαγή κωδικού'}
            </button>
          </div>
          <p className={ui.muted}>Μετά την αλλαγή μένεις συνδεδεμένος εδώ, ενώ όλες οι άλλες συσκευές αποσυνδέονται.</p>
        </div>
      </form>
    </section>
  );
}

const DELETE_HINTS = {
  PROVIDER: 'Αν έχεις εκδηλώσεις, πρέπει πρώτα να διαγραφούν (μια δημοσιευμένη εκδήλωση χρειάζεται εγκεκριμένο αίτημα διαγραφής).',
  ADMIN: 'Ο τελευταίος λογαριασμός διαχειριστή δεν μπορεί να διαγραφεί.',
};

function DeleteSection({ theme, ui, accountPath, role }) {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(EMPTY_RESULT);

  function ask(e) {
    e.preventDefault();
    if (!password) {
      setResult({ kind: 'error', text: 'Συμπλήρωσε τον κωδικό σου για να διαγράψεις τον λογαριασμό.' });
      return;
    }
    setResult(EMPTY_RESULT);
    setConfirming(true);
  }

  async function remove() {
    if (busy) return;
    setBusy(true);
    setResult(EMPTY_RESULT);
    try {
      await api(accountPath, { method: 'DELETE', body: { current_password: password } });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
      setConfirming(false);
      setBusy(false);
      return;
    }
    // The backend ended every session and cleared the cookie. Leave the protected page first; the
    // login page forgets the user once it is shown (signedOut). Forgetting it here would re-render this
    // page without a user before the navigation lands, bouncing through /login?next=... and losing the notice.
    navigate('/login', {
      replace: true,
      state: {
        signedOut: true,
        notice: 'Ο λογαριασμός σου διαγράφηκε και αποσυνδέθηκες από όλες τις συσκευές. Σου στείλαμε επιβεβαίωση με email.',
      },
    });
  }

  return (
    <section className={ui.section} aria-labelledby="account-delete">
      <h2 id="account-delete" className={ui.heading}>Διαγραφή λογαριασμού</h2>
      <form className={ui.formDanger} onSubmit={ask} noValidate>
        <p className={`${ui.full} ${ui.muted}`}>
          Η διαγραφή είναι οριστική: ο λογαριασμός και οι συνδέσεις σου σβήνονται, και το όνομα χρήστη και το email σου γίνονται ξανά διαθέσιμα.
          {DELETE_HINTS[role] && <> {DELETE_HINTS[role]}</>}
        </p>
        <Field
          theme={theme} ui={ui} full label="Κωδικός για επιβεβαίωση" id="delete-password" type="password"
          autoComplete="current-password" maxLength={PASSWORD_MAX} value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setConfirming(false);
          }}
        />
        <div className={`${ui.full} stack`}>
          <Message theme={theme} result={result} />
          {confirming ? (
            <div className={ui.row} role="group" aria-label="Επιβεβαίωση διαγραφής">
              <strong>Σίγουρα; Δεν αναιρείται.</strong>
              <button type="button" className={ui.danger} disabled={busy} onClick={remove}>
                <Icon name="trash" size={16} /> {busy ? 'Διαγράφεται…' : 'Ναι, διαγραφή'}
              </button>
              <button type="button" className={theme === 'admin' ? 'a-btn' : 'btn btn--outline'} disabled={busy} onClick={() => setConfirming(false)}>
                Άκυρο
              </button>
            </div>
          ) : (
            <div className={ui.row}>
              <button type="submit" className={ui.danger}>
                <Icon name="trash" size={16} /> Διαγραφή λογαριασμού
              </button>
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
