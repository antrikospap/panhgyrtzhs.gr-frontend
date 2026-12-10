// Commands for the login/logout flow (cypress/e2e/auth-login.cy.js), based on Andreas's auth tests.
// They work against the local and the deployed backend alike: they never read the session cookie by
// name, because on Render it is "__Secure-better-auth.session_token" and belongs to the backend's site.
//
// Failed logins are rate limited (5 per account, 10 per IP in 15 minutes), so the flow makes only
// three failed attempts per run and never with an account the other tests log in with.

/** The message the login page shows for every rejected login (src/api.js, INVALID_CREDENTIALS). */
const INVALID_CREDENTIALS_MSG = 'Λάθος email, όνομα χρήστη ή κωδικός.';

/** The test accounts by email (backend data/users.js). Passwords come from cypress.env.json. */
const EMAIL_ACCOUNTS = {
  user: { username: 'eleni_p', email: 'eleni.p@gmail.com', passwordKey: 'userPassword', home: '/my-events' },
  provider: { username: 'panigyri_patras', email: 'contact@panigyripatras.gr', passwordKey: 'providerPassword', home: '/provider' },
  admin: { username: 'admin_maria', email: 'maria.admin@panhgyrtzhs.gr', passwordKey: 'adminPassword', home: '/admin' },
};

/** The provider account that is banned in the backend's seed data. */
const BANNED_ACCOUNT = { username: 'paralia_events', passwordKey: 'bannedPassword' };

/** Reads one password from cypress.env.json and fails with a clear message when it is missing. */
function withPassword(passwordKey, callback) {
  cy.env([passwordKey]).then((env) => {
    const password = env[passwordKey];
    if (!password) {
      throw new Error(`Missing ${passwordKey}: copy cypress.env.example.json to cypress.env.json and fill it in.`);
    }
    callback(password);
  });
}

/** Fills in the login form and submits it. The POST /login request is aliased as @login. */
function submitLogin(identifier, password) {
  cy.intercept('POST', '**/login').as('login');
  cy.visit('/login');
  cy.contains('label', 'Email ή όνομα χρήστη').find('input').type(identifier);
  cy.contains('label', 'Κωδικός').find('input').type(password, { log: false });
  cy.contains('button', 'Σύνδεση').click();
}

/** Checks that the last login was refused with the standard message and the visitor stayed on /login. */
function expectLoginRejected() {
  cy.wait('@login').its('response.statusCode').should('eq', 401);
  cy.contains(INVALID_CREDENTIALS_MSG).should('be.visible');
  cy.location('pathname').should('eq', '/login');
}

/**
 * Logs in with the account's email (cy.loginAs uses the username) and waits for the role's landing page.
 * @example cy.loginWithEmail('provider') // 'user' | 'provider' | 'admin'
 */
Cypress.Commands.add('loginWithEmail', (role) => {
  const account = EMAIL_ACCOUNTS[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(EMAIL_ACCOUNTS).join(', ')}.`);

  withPassword(account.passwordKey, (password) => {
    submitLogin(account.email, password);
    cy.wait('@login').then(({ request, response }) => {
      expect(request.body.email).to.eq(account.email);
      expect(response.statusCode).to.eq(303);
    });
    cy.location('pathname').should('eq', account.home);
  });
});

/**
 * Tries to log in with a username that does not exist, so no real account gets locked.
 * @example cy.loginWithUnknownUser()
 */
Cypress.Commands.add('loginWithUnknownUser', () => {
  submitLogin('e2e_no_such_user', 'wrong-password-123');
  expectLoginRejected();
});

/**
 * Tries to log in as the banned provider with its correct password: it is refused like a wrong password.
 * @example cy.loginAsBanned()
 */
Cypress.Commands.add('loginAsBanned', () => {
  withPassword(BANNED_ACCOUNT.passwordKey, (password) => {
    submitLogin(BANNED_ACCOUNT.username, password);
    expectLoginRejected();
  });
});

/**
 * Signs up a new account through the API and tries to log in before verifying its email: refused.
 * @example cy.loginUnverified()
 */
Cypress.Commands.add('loginUnverified', () => {
  const username = `e2e_unver_${String(Date.now()).slice(-8)}`;
  const email = `${username}@example.gr`;
  const password = 'Unverified123!'; // a throwaway account, not a secret

  cy.request('POST', `${Cypress.expose('apiUrl')}/usersignup`, { username, email, password })
    .its('status')
    .should('eq', 201);

  submitLogin(email, password);
  expectLoginRejected();
});

/**
 * POST /logout without a session still answers 200 (idempotent, not cached); GET /logout answers 405.
 * @example cy.checkLogoutEndpoint()
 */
Cypress.Commands.add('checkLogoutEndpoint', () => {
  const apiUrl = Cypress.expose('apiUrl');

  cy.request({ method: 'POST', url: `${apiUrl}/logout` }).then((res) => {
    expect(res.status).to.eq(200);
    expect(res.body.success).to.eq(true);
    expect(String(res.headers['cache-control'] ?? '')).to.include('no-store');
  });

  cy.request({ method: 'GET', url: `${apiUrl}/logout`, failOnStatusCode: false }).then((res) => {
    expect(res.status).to.eq(405);
    expect(res.body.error).to.eq('METHOD_NOT_ALLOWED');
  });
});

/**
 * Logs in on a second "device" through the API, logs out in the browser and checks that only the
 * browser's session ended: the second device stays logged in until it logs out itself.
 * @example cy.checkLogoutKeepsOtherDevice('user')
 */
Cypress.Commands.add('checkLogoutKeepsOtherDevice', (role) => {
  const account = EMAIL_ACCOUNTS[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(EMAIL_ACCOUNTS).join(', ')}.`);
  const apiUrl = Cypress.expose('apiUrl');
  const accountUrl = `${apiUrl}/users/${account.username}`;

  withPassword(account.passwordKey, (password) => {
    cy.request({
      method: 'POST',
      url: `${apiUrl}/login`,
      body: { username: account.username, password },
      followRedirect: false,
      log: false,
    }).then((res) => {
      expect(res.status).to.eq(303);
      const setCookies = [].concat(res.headers['set-cookie'] ?? []);
      // Local: better-auth.session_token, deployed: __Secure-better-auth.session_token
      const sessionCookie = setCookies.find((c) => /^(__Secure-)?better-auth\.session_token=/.test(c));
      expect(sessionCookie, 'second device session cookie').to.be.a('string');
      const otherDevice = { Cookie: sessionCookie.split(';')[0] };
      // cy.request stores the cookie it received in the browser too; on the deployed site the browser
      // would then send it on logout and end the second device's session instead of its own.
      cy.clearAllCookies();

      cy.loginAs(role);
      cy.logout();

      cy.request({ url: accountUrl, headers: otherDevice, log: false }).its('status').should('eq', 200);

      cy.request({ method: 'POST', url: `${apiUrl}/logout`, headers: otherDevice, log: false })
        .its('status')
        .should('eq', 200);

      cy.request({ url: accountUrl, headers: otherDevice, failOnStatusCode: false, log: false }).then((after) => {
        expect(after.status).to.eq(401);
        expect(after.body.error).to.eq('UNAUTHORIZED');
      });
    });
  });
});
