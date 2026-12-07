// Flow: a visitor searches for an event (no login needed), filters the results and opens one.
// Every test creates its own event with a unique title, so it passes however many times it runs.

describe('Search flow', () => {
  it('finds a new event by date and region and opens its page', () => {
    cy.createEvent({ region: 'Κρήτη' }).then((event) => {
      cy.visit('/');
      cy.get('#search-date-hero').type(event.date);
      cy.get('#search-location-hero').select('Κρήτη');
      cy.contains('button', 'Αναζήτηση').click();

      cy.location('pathname').should('eq', '/events');
      cy.location('search').should('include', 'location=').and('include', `date=${event.date}`);
      // The page says "1 εκδήλωση βρέθηκε" for one result and "N εκδηλώσεις βρέθηκαν" for more.
      cy.contains(/εκδήλωση βρέθηκε|εκδηλώσεις βρέθηκαν/).should('be.visible');

      cy.contains('h3', event.eventTitle).should('be.visible').click();
      cy.location('pathname').should('eq', `/events/${event.eventID}`);
      cy.contains('h1', event.eventTitle).should('be.visible');
    });
  });

  it('filters the results by category', () => {
    cy.createEvent({ region: 'Κρήτη', category: 'MUSIC' }).then((event) => {
      cy.visit(`/events?location=${encodeURIComponent('Κρήτη')}&date=${event.date}`);
      cy.contains('h3', event.eventTitle).should('be.visible');

      // Only food events: the music event disappears.
      cy.contains('label', 'Φαγητό').find('input').check();
      cy.contains('h3', event.eventTitle).should('not.exist');

      // Only music events: it comes back.
      cy.contains('label', 'Φαγητό').find('input').uncheck();
      cy.contains('label', 'Μουσική').find('input').check();
      cy.contains('h3', event.eventTitle).should('be.visible');
    });
  });
});
