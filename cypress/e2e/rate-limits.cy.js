// Destructive rate-limit tests (run last / isolated because loginCookieRateLimit exhausts global apiLimiter).

describe('Auth and cookie rate limits', () => {
  ['user', 'provider', 'admin'].forEach((role) => {
    it(`rate limits repeated wrong login attempts for ${role}`, () => {
      cy.logInWrongTillRateLimit(role);
    });
  });

  it('rate limits repeated requests with invalid session cookies', () => {
    cy.loginCookieRateLimit('user1');
  });
});
