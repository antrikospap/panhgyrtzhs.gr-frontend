import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import EventRow from '../components/EventRow.jsx';
import Notice from '../components/Notice.jsx';
import { CATEGORIES, todayIso } from '../format.js';

const EMPTY = {
  eventTitle: '',
  date: '',
  time: '20:00',
  location: '',
  region: '',
  price: '0',
  capacity: '100',
  category: 'TRADITIONAL',
  imgEvent: '',
  description: '',
};

export default function ProviderPage() {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState({ kind: '', text: '' });
  const [submitted, setSubmitted] = useState([]);

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setResult({ kind: '', text: '' });
    const body = { ...form, price: Number(form.price), capacity: Number(form.capacity) };
    if (!body.description.trim()) delete body.description;
    try {
      const event = await api(`/providers/${user.id}/events`, { method: 'POST', body });
      setSubmitted((prev) => [event, ...prev]);
      setForm(EMPTY);
      setResult({ kind: 'success', text: `Το «${event.eventTitle}» στάλθηκε για έγκριση. Θα φαίνεται σε όλους μόλις το εγκρίνει διαχειριστής.` });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Νέο πανηγύρι</h1>
      <p className="lede">Συμπλήρωσε τα στοιχεία. Το event θα περιμένει έγκριση από διαχειριστή πριν εμφανιστεί στην αναζήτηση.</p>

      <form className="event-form" onSubmit={submit}>
        <label className="field field--full">
          <span className="field__label">Τίτλος</span>
          <input id="ev-title" required maxLength={150} value={form.eventTitle} onChange={update('eventTitle')} placeholder="π.χ. Πανηγύρι Αγίας Παρασκευής" />
        </label>
        <label className="field">
          <span className="field__label">Ημέρα</span>
          <input id="ev-date" type="date" required min={todayIso()} value={form.date} onChange={update('date')} />
        </label>
        <label className="field">
          <span className="field__label">Ώρα</span>
          <input id="ev-time" type="time" required value={form.time} onChange={update('time')} />
        </label>
        <label className="field">
          <span className="field__label">Είδος</span>
          <select id="ev-category" value={form.category} onChange={update('category')}>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Σημείο</span>
          <input id="ev-location" required maxLength={150} value={form.location} onChange={update('location')} placeholder="π.χ. Πλατεία χωριού" />
        </label>
        <label className="field">
          <span className="field__label">Περιοχή</span>
          <input id="ev-region" required maxLength={100} value={form.region} onChange={update('region')} placeholder="π.χ. Λάρισα" />
        </label>
        <label className="field">
          <span className="field__label">Τιμή εισόδου (€)</span>
          <input id="ev-price" type="number" required min="0" step="0.5" value={form.price} onChange={update('price')} />
        </label>
        <label className="field">
          <span className="field__label">Θέσεις</span>
          <input id="ev-capacity" type="number" required min="1" step="1" value={form.capacity} onChange={update('capacity')} />
        </label>
        <label className="field field--full">
          <span className="field__label">Φωτογραφία (σύνδεσμος https://)</span>
          <input id="ev-image" type="url" required pattern="https://.*" value={form.imgEvent} onChange={update('imgEvent')} placeholder="https://…" />
        </label>
        <label className="field field--full">
          <span className="field__label">Περιγραφή (προαιρετικά)</span>
          <textarea id="ev-description" rows={4} maxLength={2000} value={form.description} onChange={update('description')} />
        </label>
        <div className="field--full">
          <Notice kind={result.kind}>{result.text}</Notice>
          <button type="submit" className="btn" disabled={busy}>{busy ? 'Στέλνεται…' : 'Αποστολή για έγκριση'}</button>
        </div>
      </form>

      {submitted.length > 0 && (
        <section className="block">
          <h2 className="section-title">Στάλθηκαν τώρα</h2>
          <ul className="event-list">
            {submitted.map((event) => <EventRow key={event.eventID} event={event} />)}
          </ul>
        </section>
      )}
    </>
  );
}
