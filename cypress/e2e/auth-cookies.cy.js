// Session-cookie authentication tests across USER, PROVIDER, and ADMIN accounts.

describe('Auth session cookies', () => {
  ['user1', 'user2', 'user3', 'provider1', 'provider2', 'admin1', 'admin2'].forEach((accountKey) => {
    it(`logs in via valid session cookie for ${accountKey} and stays logged in after a reload`, () => {
      cy.loginViaCookie(accountKey, 0);
      cy.reload();
      cy.location('pathname').should('not.eq', '/login');
    });
  });

  [
    ['user1', 0],
    ['user2', 1],
    ['user3', 2],
    ['provider1', 0],
    ['provider2', 1],
    ['admin1', 0],
    ['admin2', 2],
  ].forEach(([accountKey, sessionIndex]) => {
    it(`rejects invalid session cookie (${accountKey}, session ${sessionIndex}) and clears session`, () => {
      cy.loginInvalidCookie(accountKey, sessionIndex);
    });
  });
});
