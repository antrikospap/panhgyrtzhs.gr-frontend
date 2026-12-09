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

    // Συμπλήρωσε τα πεδία ανάλογα με τα labels/placeholders/inputs της φόρμας σου
    cy.contains('label', /Τίτλος Εκδήλωσης/i).parent().find('input').clear().type(uniqueTitle);
    cy.contains('label', /Ημερομηνία/i).parent().find('input').clear().type(eventDate);
    cy.contains('label', /Τοποθεσία/i).parent().find('input').clear().type('Πλατεία Αριστοτέλους');
    // Αν το "Περιοχή" είναι <select>, άλλαξε σε .select('Θεσσαλονίκη')
    cy.contains('label', /Περιοχή/i).parent().find('input').clear().type('Θεσσαλονίκη');
    // Αν το "Κατηγορία" είναι <select>, χρησιμοποίησε .select(...)
    cy.contains('label', /Κατηγορία/i).parent().find('select').select(1);
    cy.contains('label', /Τιμή/i).parent().find('input').clear().type('10');
    cy.contains('label', /Θέσεις/i).parent().find('input').clear().type('250');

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
    cy.contains(uniqueTitle).should('not.exist');
  });
});