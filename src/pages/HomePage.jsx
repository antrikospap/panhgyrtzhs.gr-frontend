import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import EventCard from '../components/EventCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import atmosphere1 from '../assets/atmosphere_1.jpg';
import atmosphere2 from '../assets/atmosphere_2.jpg';
import atmosphere3 from '../assets/atmosphere_3.png';
import atmosphere4 from '../assets/atmosphere_4.jpg';
import atmosphere5 from '../assets/atmosphere_5.jpg';
import atmosphere6 from '../assets/atmosphere_6.jpg';

const ATMOSPHERE_PHOTOS = [
  { src: atmosphere1, alt: 'Ελληνικό λιμάνι και παραθαλάσσια βραδιά στο ηλιοβασίλεμα', slot: 'tall' },
  { src: atmosphere2, alt: 'Κόσμος που γιορτάζει σε νυχτερινό πανηγύρι', slot: 'top-left' },
  { src: atmosphere3, alt: 'Χορός σε κύκλο γύρω από φωτιά', slot: 'top-mid' },
  { src: atmosphere5, alt: 'Τραπέζια και παρέες κάτω από λαμπιόνια', slot: 'wide' },
  { src: atmosphere4, alt: 'Πανηγύρι σε πετρόχτιστη πλατεία χωριού', slot: 'right-top' },
  { src: atmosphere6, alt: 'Χρυσαφένιο ηλιοβασίλεμα στη θάλασσα', slot: 'right-bottom' },
];

export default function HomePage() {
  const { user } = useAuth();
  const [recommended, setRecommended] = useState(null);
  const [best, setBest] = useState([]);

  useEffect(() => {
    api('/recommendations/events').then(setRecommended).catch(() => setRecommended([]));
    api('/best-events').then(setBest).catch(() => setBest([]));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero__content">
          <h1 className="hero__title">
            Ζήσε το <em>Πανηγύρι</em>
          </h1>
          <p className="hero__lede">
            Βρες μουσικές βραδιές, πανηγύρια και γιορτές κοντά σου. Από πανηγύρια στη Ρόδο μέχρι εκδηλώσεις Ελλήνων σε όλο το πλανήτη.
          </p>
          <SearchBar />
        </div>
      </section>

      <main className="home">
        {!user && (
          <section className="atmosphere" aria-labelledby="atmosphere-title">
            <p className="atmosphere__kicker">Η ΑΤΜΟΣΦΑΙΡΑ</p>
            <h2 className="atmosphere__title" id="atmosphere-title">
              Γλέντι, ποτά, φαΐ με τους φίλους σου. Μάθε τα όλα με ένα κλικ!
            </h2>
            <div className="atmosphere__grid">
              {ATMOSPHERE_PHOTOS.map((photo) => (
                <figure key={photo.src} className={`atmosphere__tile atmosphere__tile--${photo.slot}`}>
                  <img src={photo.src} alt={photo.alt} decoding="async" />
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="section" aria-labelledby="recommended-title">
          <h2 className="heading" id="recommended-title">Προτεινόμενες εκδηλώσεις</h2>
          {recommended === null && <p className="muted" role="status">Φορτώνει…</p>}
          {recommended?.length === 0 && <p className="muted">Δεν υπάρχουν επερχόμενες εκδηλώσεις αυτή τη στιγμή.</p>}
          {recommended?.length > 0 && (
            <div className="grid">
              {recommended.map((event) => <EventCard key={event.eventID} event={event} />)}
            </div>
          )}
        </section>

        {best.length > 0 && (
          <section className="section" aria-labelledby="best-title">
            <h2 className="heading" id="best-title">Οι καλύτερες της εβδομάδας</h2>
            <div className="grid">
              {best.map((event) => <EventCard key={event.eventID} event={event} />)}
            </div>
          </section>
        )}

        <section className="cta">
          <div>
            <h2 className="heading heading--light">Διοργανώνεις πανηγύρια;</h2>
            <p>Φτάσε σε όσους ψάχνουν γιορτή. Δημοσίευσε τις εκδηλώσεις σου και διαχειρίσου τις κρατήσεις από έναν πίνακα ελέγχου.</p>
          </div>
          <Link to="/become-provider" className="btn btn--amber">Γίνε Πανηγυρτζής</Link>
        </section>
      </main>
    </>
  );
}
