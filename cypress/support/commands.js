// Shared commands for the E2E tests.

/** The test accounts (backend data/users.js). Passwords come from cypress.env.json, never from here. */
const ACCOUNTS = {
  user: { username: 'eleni_p', passwordKey: 'userPassword', home: '/my-events' },
  provider: { username: 'panigyri_patras', passwordKey: 'providerPassword', home: '/provider' },
  admin: { username: 'admin_maria', passwordKey: 'adminPassword', home: '/admin' },
};

/**
 * Logs in through the login page, like a real user, and waits for the role's landing page.
 * To switch accounts inside one test, call cy.logout() first.
 * @example cy.loginAs('user') // 'user' | 'provider' | 'admin'
 */
Cypress.Commands.add('loginAs', (role) => {
  const account = ACCOUNTS[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(ACCOUNTS).join(', ')}.`);

  cy.env([account.passwordKey]).then((env) => {
    const password = env[account.passwordKey];
    if (!password) {
      throw new Error(`Missing ${account.passwordKey}: copy cypress.env.example.json to cypress.env.json and fill it in.`);
    }
    cy.visit('/login');
    cy.contains('label', 'Email ή όνομα χρήστη').find('input').type(account.username);
    cy.contains('label', 'Κωδικός').find('input').type(password, { log: false });
    cy.contains('button', 'Σύνδεση').click();
    cy.location('pathname').should('eq', account.home);
  });
});

/**
 * Logs out with the header button of any role and waits until the visitor is a guest on the home page.
 * The provider portal shows only an icon, so the button is found by its text or its aria-label.
 * @example cy.logout()
 */
Cypress.Commands.add('logout', () => {
  cy.get('button[aria-label="Αποσύνδεση"], button:contains("Αποσύνδεση")').filter(':visible').first().click();
  cy.location('pathname').should('eq', '/');
  cy.contains('a', 'Σύνδεση').should('be.visible');
});

/**
 * Creates an approved future event with a unique title through the API and yields it.
 * @example cy.createEvent({ price: 0 }).then((event) => cy.visit(`/events/${event.eventID}`))
 */
Cypress.Commands.add('createEvent', (overrides = {}) => cy.task('createEvent', overrides, { log: false }));

Cypress.Commands.add('fillFieldByLabel', (labelRegex, value) => {
  cy.contains('label', labelRegex)
    .find('input:not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea')
    .first()
    .clear()
    .type(String(value));
});

Cypress.Commands.add('selectFieldByLabel', (labelRegex, option) => {
  cy.contains('label', labelRegex).then(($label) => {
    const forId = $label.attr('for');
    if (forId) {
      cy.get(`#${CSS.escape(forId)}`).select(option);
      return;
    }

    cy.wrap($label).parent().find('select').first().select(option);
  });
});