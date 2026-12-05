import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, eventImageUrl } from '../api.js';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import Notice from '../components/Notice.jsx';
import { CATEGORIES, PAYMENT_METHODS, REGIONS, price, todayIso } from '../format.js';

const PERKS = ['Απεριόριστη δημοσίευση εκδηλώσεων', 'Πρόσβαση στον Πίνακα Ελέγχου', 'Άμεση υποστήριξη'];

/** Subscription card: loads the current state from GET /providers/:providerid/subscription. */
export function ProviderDashboard() {
  const { user } = useAuth();
  const [active, setActive] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [method, setMethod] = useState('CARD');
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState({ kind: '', text: '' });

  useEffect(() => {
    let cancelled = false;
    setActive(null);
    setLoadError('');
    api(`/providers/${user.id}/subscription`)
      .then((sub) => {
        if (!cancelled) setActive(Boolean(sub?.isActive));
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  async function start() {
    setBusy('start');
    setResult({ kind: '', text: '' });
    try {
      await api(`/providers/${user.id}/subscription`, { method: 'POST', body: { paymentMethod: method } });
      setActive(true);
      setResult({ kind: 'success', text: 'Η συνδρομή σου ξεκίνησε. Μπορείς να δημοσιεύεις εκδηλώσεις.' });
    } catch (err) {
      if (err.code === 'SUBSCRIPTION_ALREADY_ACTIVE') {
        setActive(true);
        setResult({ kind: 'success', text: 'Έχεις ήδη ενεργή συνδρομή.' });
      } else {
        setResult({ kind: 'error', text: err.message });
      }
    } finally {
      setBusy('');
    }
  }

  async function cancel() {
    setBusy('cancel');
    setResult({ kind: '', text: '' });
    try {
      await api(`/providers/${user.id}/subscription`, { method: 'PUT', body: { isActive: false } });
      setActive(false);
      setResult({ kind: 'success', text: 'Η συνδρομή σου ακυρώθηκε.' });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="gate">
      <span className="gate__icon"><Icon name="sparkle" size={34} /></span>
      <p className="gate__kicker">Πύλη διοργανωτή</p>
      <h1 className="gate__title">Καλώς ορίσατε, {user.username}!</h1>
      <p className="gate__sub">
        {active === null
          ? (loadError ? 'Δεν ήταν δυνατός ο έλεγχος της συνδρομής.' : 'Έλεγχος κατάστασης συνδρομής…')
          : active
            ? 'Η συνδρομή σας είναι ενεργή. Δημοσιεύστε την επόμενη εκδήλωσή σας.'
            : 'Ξεκινήστε την συνδρομή σας για να αρχίσετε να δημοσιεύετε εκδηλώσεις.'}
      </p>

      <div className="plan">
        <h2 className="plan__title">Τι περιλαμβάνει η συνδρομή</h2>
        <ul className="plan__list">
          {PERKS.map((perk) => (
            <li key={perk}><Icon name="check" size={16} />{perk}</li>
          ))}
        </ul>
        <div className="plan__foot">
          <p className="plan__price"><strong>9,99€</strong><span>/μήνα</span></p>
          {active === null ? (
            !loadError && <p className="muted small" role="status">Φορτώνει…</p>
          ) : active ? (
            <div className="plan__actions">
              <Link to="/provider/new-event" className="btn btn--navy">Νέα Εκδήλωση</Link>
              <button type="button" className="btn btn--outline" disabled={Boolean(busy)} onClick={cancel}>
                {busy === 'cancel' ? 'Ακυρώνεται…' : 'Ακύρωση συνδρομής'}
              </button>
            </div>
          ) : (
            <div className="plan__actions">
              <label className="field field--inline">
                <span className="visually-hidden">Τρόπος πληρωμής</span>
                <select id="sub-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                  {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <button type="button" className="btn btn--navy" disabled={Boolean(busy)} onClick={start}>
                <Icon name="sparkle" size={16} /> {busy === 'start' ? 'Ξεκινά…' : 'Έναρξη Συνδρομής'}
              </button>
            </div>
          )}
        </div>
      </div>
      <Notice kind={result.kind || (loadError ? 'error' : '')}>{result.text || loadError}</Notice>
    </div>
  );
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

/** Client-side preflight check for an uploaded event image file (mirrors backend EventImageRules). */
export function validateEventImageFile(file) {
  if (!file) return '';
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Επιτρέπονται μόνο εικόνες JPEG, PNG ή WebP.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Η εικόνα δεν μπορεί να ξεπερνά τα 5 MB.';
  }
  return '';
}

/** Uploads a selected event image file to POST /providers/:providerid/event-images and returns its URL. */
export async function uploadProviderEventImage(providerId, file) {
  const formData = new FormData();
  formData.append('image', file);
  const uploaded = await api(`/providers/${providerId}/event-images`, { method: 'POST', body: formData });
  return uploaded.url;
}

/**
 * The EventInput fields, shared by the new-event form and the edit form (inside a .form-card grid).
 * Limits mirror the backend (EventRules in config/constants.js). Prices accept cents (e.g. 9.99).
 */
export function EventFields({ idPrefix, form, update, minDate, imageFile, onImageFileChange, onClearImage, fileInputKey }) {
  const id = (name) => `${idPrefix}-${name}`;
  const [objectUrl, setObjectUrl] = useState('');

  useEffect(() => {
    if (!imageFile) {
      setObjectUrl('');
      return undefined;
    }
    const nextUrl = URL.createObjectURL(imageFile);
    setObjectUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [imageFile]);

  const previewSrc = objectUrl || eventImageUrl(form.imgEvent);

  return (
    <>
      <label className="field form-card__full">
        <span className="field__label">Τίτλος Εκδήλωσης *</span>
        <input id={id('title')} required maxLength={150} value={form.eventTitle} onChange={update('eventTitle')} placeholder="Π.χ. Πανηγύρι Αγίου Ιωάννη" />
      </label>
      <label className="field">
        <span className="field__label">Ημερομηνία *</span>
        <input id={id('date')} type="date" required min={minDate} value={form.date} onChange={update('date')} />
      </label>
      <label className="field">
        <span className="field__label">Ώρα *</span>
        <input id={id('time')} type="time" required value={form.time} onChange={update('time')} />
      </label>
      <label className="field">
        <span className="field__label">Τοποθεσία *</span>
        <input id={id('location')} required maxLength={100} value={form.location} onChange={update('location')} placeholder="Π.χ. Πλατεία Αριστοτέλους" />
      </label>
      <label className="field">
        <span className="field__label">Περιοχή *</span>
        <input id={id('region')} list={id('regions')} required maxLength={100} value={form.region} onChange={update('region')} placeholder="Επιλέξτε περιοχή" />
        <datalist id={id('regions')}>
          {REGIONS.map((region) => <option key={region} value={region} />)}
        </datalist>
      </label>
      <label className="field">
        <span className="field__label">Κατηγορία *</span>
        <select id={id('category')} required value={form.category} onChange={update('category')}>
          <option value="" disabled>Επιλέξτε κατηγορία</option>
          {Object.entries(CATEGORIES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field__label">Τιμή (€) *</span>
        <input id={id('price')} type="number" required min="0" step="0.01" value={form.price} onChange={update('price')} placeholder="0 για δωρεάν" />
      </label>
      <label className="field">
        <span className="field__label">Θέσεις *</span>
        <input id={id('capacity')} type="number" required min="1" step="1" value={form.capacity} onChange={update('capacity')} />
      </label>
      <div className="field form-card__full">
        <label className="field__label" htmlFor={id('image-file')}>Εικόνα εκδήλωσης (προαιρετική · JPEG, PNG ή WebP έως 5 MB)</label>
        <div className="image-upload">
          <input
            key={fileInputKey}
            id={id('image-file')}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onImageFileChange}
          />
          {previewSrc && (
            <div className="image-upload__preview">
              <img src={previewSrc} alt="Προεπισκόπηση εικόνας εκδήλωσης" className="image-upload__img" />
              <div className="image-upload__meta">
                {imageFile && <span className="muted small">{imageFile.name}</span>}
                <button type="button" className="btn btn--outline btn--small" onClick={onClearImage}>
                  Αφαίρεση εικόνας
                </button>
              </div>
            </div>
          )}
          <span className="image-upload__or muted small">ή επικόλλησε σύνδεσμο εικόνας</span>
          <input
            id={id('image')}
            type="text"
            pattern="(https://.*|/images/events/[A-Za-z0-9._\-]+)"
            value={form.imgEvent}
            onChange={update('imgEvent')}
            placeholder="https://… ή /images/events/101.jpg (προαιρετικό)"
          />
        </div>
      </div>
      <label className="field form-card__full">
        <span className="field__label">Περιγραφή</span>
        <textarea id={id('description')} rows={4} maxLength={2000} value={form.description} onChange={update('description')} placeholder="Περιγράψτε την εκδήλωση σας…" />
      </label>
    </>
  );
}

const EMPTY = {
  eventTitle: '',
  date: '',
  time: '20:00',
  location: '',
  region: '',
  category: '',
  price: '',
  capacity: '100',
  imgEvent: '',
  description: '',
};

export function ProviderNewEvent() {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState({ kind: '', text: '' });
  const [created, setCreated] = useState([]);
  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  function handleImageFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    const error = validateEventImageFile(file);
    if (error) {
      setImageFile(null);
      setFileInputKey((k) => k + 1);
      setResult({ kind: 'error', text: error });
      return;
    }
    setResult((prev) => (prev.kind === 'error' ? { kind: '', text: '' } : prev));
    setImageFile(file);
  }

  function clearImage() {
    setImageFile(null);
    setFileInputKey((k) => k + 1);
    setForm((prev) => ({ ...prev, imgEvent: '' }));
  }

  async function submit(e) {
    e.preventDefault();
    const imageError = validateEventImageFile(imageFile);
    if (imageError) {
      setResult({ kind: 'error', text: imageError });
      return;
    }

    setBusy(true);
    setResult({ kind: '', text: '' });
    const body = { ...form, price: Number(form.price), capacity: Number(form.capacity) };
    if (!body.description.trim()) delete body.description;
    try {
      if (imageFile) {
        body.imgEvent = await uploadProviderEventImage(user.id, imageFile);
      } else if (form.imgEvent.trim()) {
        body.imgEvent = form.imgEvent.trim();
      } else {
        delete body.imgEvent;
      }

      const event = await api(`/providers/${user.id}/events`, { method: 'POST', body });
      setCreated((prev) => [event, ...prev]);
      setForm(EMPTY);
      setImageFile(null);
      setFileInputKey((k) => k + 1);
      setResult({ kind: 'success', text: `Το «${event.eventTitle}» στάλθηκε για έγκριση. Θα φαίνεται σε όλους μόλις το εγκρίνει διαχειριστής.` });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="portal-page">
      <h1 className="title">Δημιουργία Νέας Εκδήλωσης</h1>
      <p className="lede">Συμπλήρωσε τη φόρμα για να δημοσιεύσεις μια νέα εκδήλωση. Θα εμφανιστεί αφού την εγκρίνει διαχειριστής.</p>

      <form className="form-card" onSubmit={submit}>
        <EventFields
          idPrefix="ev"
          form={form}
          update={update}
          minDate={todayIso()}
          imageFile={imageFile}
          onImageFileChange={handleImageFileChange}
          onClearImage={clearImage}
          fileInputKey={fileInputKey}
        />
        <div className="form-card__full stack">
          <Notice kind={result.kind}>{result.text}</Notice>
          <div className="confirm__row">
            <button type="submit" className="btn btn--navy btn--grow" disabled={busy}>{busy ? 'Στέλνεται…' : 'Δημοσίευση Εκδήλωσης'}</button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => {
                setForm(EMPTY);
                setImageFile(null);
                setFileInputKey((k) => k + 1);
                setResult({ kind: '', text: '' });
              }}
            >
              Άκυρο
            </button>
          </div>
        </div>
      </form>

      {created.length > 0 && (
        <section className="section">
          <h2 className="heading heading--small">Στάλθηκαν τώρα</h2>
          <ul className="sent-list">
            {created.map((event) => (
              <li key={event.eventID}>
                <strong>{event.eventTitle}</strong>
                <span className="muted small">{event.date} · {event.location}, {event.region} · {price(event.price)}</span>
                <span className="status status--pending">Περιμένει έγκριση</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
