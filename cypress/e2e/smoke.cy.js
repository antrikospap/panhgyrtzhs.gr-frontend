// Smoke test: verifies home data, credential/banned/wrong logins, session-cookie logins, and rate limits.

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

  ['user', 'provider', 'admin'].forEach((role) => {
    it(`logs in normally as ${role} with email, stays logged in after a reload and logs out`, () => {
      cy.loginNormallyAs(role, 'email');
      cy.reload();
      cy.location('pathname').should('not.eq', '/login');
      cy.logout();
    });
  });

  it('handles logout idempotently when already signed out and rejects GET /logout', () => {
    cy.logoutIdempotent();
  });

  it('logging out on one device revokes only that session and keeps another device logged in', () => {
    cy.logoutOtherDeviceStaysActive('user');
  });

  ['user', 'provider', 'admin'].forEach((role) => {
    it(`rejects wrong credentials for ${role}`, () => {
      cy.loginWrong(role);
    });
  });

  ['user', 'provider'].forEach((role) => {
    it(`rejects banned ${role} account`, () => {
      cy.loginBanned(role);
    });
  });

  it('rejects login for an unverified account', () => {
    cy.loginUnverified();
  });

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

  ['user', 'provider', 'admin'].forEach((role) => {
    it(`rate limits repeated wrong login attempts for ${role}`, () => {
      cy.logInWrongTillRateLimit(role);
    });
  });

  it('rate limits repeated requests with invalid session cookies', () => {
    cy.loginCookieRateLimit('user1');
  });
});
