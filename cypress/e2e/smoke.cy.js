// Fast, re-runnable smoke test: verifies home data and normal username login/reload/logout per role.

describe('Smoke test', () => {
  it('loads the home page with data from the backend', () => {
    cy.intercept('GET', '**/recommendations/events').as('recommended');
    cy.visit('/');
    cy.wait('@recommended').its('response.statusCode').should('be.oneOf', [200, 304]);
    cy.contains('h2', 'Προτεινόμενες εκδηλώσεις').should('be.visible');
  });

  ['user', 'provider', 'admin'].forEach((role) => {
    it(`logs in normally as ${role} with username, stays logged in after a reload and logs out`, () => {
      cy.loginNormallyAs(role);
      cy.reload();
      cy.location('pathname').should('not.eq', '/login');
      cy.logout();
    });
  });
});
