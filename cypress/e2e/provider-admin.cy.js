function futureDateIso(daysAhead = 20) {
  const d = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

describe('Provider and Admin event approval flow', () => {
  it('lets a provider submit a new event and an admin approve it', () => {
    const uniqueTitle = `Πανηγύρι Δοκιμής ${Date.now()}`;
    const eventDate = futureDateIso(20);

    // 1. Provider creates a new event through the form
    cy.loginAs('provider');
    cy.contains('button, a', 'Νέα Εκδήλωση').first().click();

    // Βεβαιώσου ότι το eventDate είναι σε μορφή YYYY-MM-DD (π.χ. 2026-12-25)
    cy.fillFieldByLabel(/Τίτλος Εκδήλωσης/i, uniqueTitle);
    cy.fillFieldByLabel(/Ημερομηνία/i, eventDate);
    cy.fillFieldByLabel(/Τοποθεσία/i, 'Πλατεία Αριστοτέλους');
    cy.fillFieldByLabel(/Περιοχή/i, 'Θεσσαλονίκη');
    cy.selectFieldByLabel(/Κατηγορία/i, 1);
    cy.fillFieldByLabel(/Τιμή/i, '10');
    cy.fillFieldByLabel(/Θέσεις/i, '250');

    cy.contains('button', 'Δημοσίευση Εκδήλωσης').click();
    cy.contains(new RegExp(`${uniqueTitle}.*στάλθηκε για έγκριση`)).should('be.visible');

    // 2. Switch to Admin and approve the newly created event
    cy.logout();
    cy.loginAs('admin');
    cy.visit('/admin/events');

    cy.contains(uniqueTitle)
      .parentsUntil('section, main, body')
      .filter((_, el) => Cypress.$(el).find('button:contains("Έγκριση")').length === 1)
      .first()
      .within(() => {
        cy.contains('button', 'Έγκριση').click();
      });

    cy.contains(new RegExp(`${uniqueTitle}.*εγκρίθηκε`)).should('be.visible');
    cy.contains('h3, h4, article', uniqueTitle).should('not.exist');
    
  });
});