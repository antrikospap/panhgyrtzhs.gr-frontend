// Smoke test: the frontend talks to the backend and the shared commands work.

describe('Smoke test', () => {
  it('loads the home page with data from the backend', () => {
    cy.intercept('GET', '**/recommendations/events').as('recommended');
    cy.visit('/');
    cy.wait('@recommended').its('response.statusCode').should('be.oneOf', [200, 304]);
    cy.contains('h2', 'Προτεινόμενες εκδηλώσεις').should('be.visible');
  });

  ['user', 'provider', 'admin'].forEach((role) => {
    it(`logs in as ${role}, stays logged in after a reload and logs out`, () => {
      cy.loginAs(role);
      cy.reload();
      cy.location('pathname').should('not.eq', '/login');
      cy.logout();
    });
  });

  it('creates an event and opens its page', () => {
    cy.createEvent().then((event) => {
      cy.visit(`/events/${event.eventID}`);
      cy.contains('h1', event.eventTitle).should('be.visible');
    });
  });
});
