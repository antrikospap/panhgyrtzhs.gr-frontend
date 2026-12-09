// Credential authentication & logout tests: email login, logout edge cases, wrong/banned/unverified rejections.

describe('Auth login and logout', () => {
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
});
