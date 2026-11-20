import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import EventCard from '../components/EventCard.jsx';
import NightScene from '../components/NightScene.jsx';
import SearchBar from '../components/SearchBar.jsx';

export default function HomePage() {
  const [recommended, setRecommended] = useState(null);
  const [best, setBest] = useState([]);

  useEffect(() => {
    api('/recommendations/events').then(setRecommended).catch(() => setRecommended([]));
    api('/best-events').then(setBest).catch(() => setBest([]));
  }, []);

  return (
    <>
      <section className="hero">
        <NightScene />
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
