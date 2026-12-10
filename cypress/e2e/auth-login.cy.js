// Flow: logging in and out. Unhappy path: wrong, banned and unverified logins are refused with the
// login page's error message. Based on Andreas's auth tests.

describe('Login and logout', () => {
  ['user', 'provider', 'admin'].forEach((role) => {
    it(`logs in as ${role} with email, stays logged in after a reload and logs out`, () => {
      cy.loginWithEmail(role);
      cy.reload();
      cy.location('pathname').should('not.eq', '/login');
      cy.logout();
    });
  });

  it('logging out in the browser keeps another device logged in', () => {
    cy.checkLogoutKeepsOtherDevice('user');
  });

  it('POST /logout works without a session and GET /logout is refused', () => {
    cy.checkLogoutEndpoint();
  });

  it('refuses a username that does not exist', () => {
    cy.loginWithUnknownUser();
  });

  it('refuses a banned account even with its correct password', () => {
    cy.loginAsBanned();
  });

  it('refuses an account whose email is not verified yet', () => {
    cy.loginUnverified();
  });
});
