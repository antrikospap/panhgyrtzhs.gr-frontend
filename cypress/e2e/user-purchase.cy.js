describe('Κράτηση και πληρωμή εκδήλωσης', () => {
  it('κάνει κράτηση, πληρώνει με κάρτα και βρίσκει το εισιτήριο στα events του', () => {
    cy.createEvent({ price: 10, capacity: 100 }).then((event) => {
      cy.loginAs('user');
      cy.visit(`/events/${event.eventID}`);
      cy.contains('h1', event.eventTitle).should('be.visible');

      cy.intercept('POST', `**/users/*/events/${event.eventID}/reservation`).as('reservation');
      cy.contains('button', 'Κάντε Κράτηση').should('be.enabled').click();
      cy.contains('button', 'Ναι, κράτηση').click();
      cy.wait('@reservation').its('response.statusCode').should('eq', 201);
      cy.contains('[role="status"]', /^Κράτησες/).should('be.visible');

      cy.intercept('POST', `**/users/*/events/${event.eventID}/payment`).as('payment');
      cy.contains('button', 'Απόκτησε Εισιτήριο').should('be.enabled').click();
      cy.get('#payment-method').should('have.value', 'CARD');
      cy.contains('button', /^Πλήρωσε /).click();
      cy.wait('@payment').then(({ request, response }) => {
        expect(request.body).to.deep.equal({ numberOfTickets: 1, paymentMethod: 'CARD' });
        expect(response.statusCode).to.eq(201);
        expect(response.body.data.amount).to.eq(event.price);
        expect(response.body.data.qrCode).to.be.a('string').and.not.be.empty;
        cy.contains('[role="status"]', `Κωδικός εισόδου: ${response.body.data.qrCode}`)
          .should('be.visible');
      });

      cy.visit('/my-events');
      cy.location('pathname').should('eq', '/my-events');
      cy.contains('h2', 'Έχεις εισιτήρια').closest('section').within(() => {
        cy.contains('a', event.eventTitle)
          .should('be.visible')
          .and('have.attr', 'href', `/events/${event.eventID}`);
      });
    });
  });
});
