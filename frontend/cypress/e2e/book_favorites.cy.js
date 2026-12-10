describe('Book Favorites App', () => {
  // generate a random username and password for the e2e tests
  const username = `e2euser${Math.floor(Math.random() * 1000)}`;
  const password = `e2epass${Math.floor(Math.random() * 1000)}`;
  const user = { username, password };

  beforeEach(() => {
    cy.visit('http://localhost:5173');
  });

  it('should allow a new user to register and login', () => {
    cy.contains('Create Account').click();
    cy.get('input[name="username"]').type(user.username);
    cy.get('input[name="password"]').type(user.password);
    cy.get('button#register').click();
    cy.contains('Registration successful! You can now log in.').should('exist');
    // wait for a bit to ensure the success message is visible
    cy.wait(2000);
    cy.get('input[name="username"]').type(user.username);
    cy.get('input[name="password"]').type(user.password);
    cy.get('button#login').click();
    cy.contains(`Hi, ${user.username}`).should('exist');
    cy.contains('Favorites').should('exist');
  });

  it('should allow removing and re-adding a favorite', () => {
    // Login first
    cy.contains('Login').click();
    cy.get('input[name="username"]').type(user.username);
    cy.get('input[name="password"]').type(user.password);
    cy.get('button#login').click();
    cy.contains('Books').click();
    cy.contains('h2', 'Books').should('exist');
    cy.get('button').contains('Add to Favorites').first().parent()
      .find('div').first().invoke('text').as('bookTitle');
    cy.get('@bookTitle').then(bookTitle => {
      cy.intercept('GET', '**/api/favorites').as('fetchFavorites');
      cy.contains('div', bookTitle).parent().contains('button', 'Add to Favorites').click();
      cy.wait('@fetchFavorites');
      cy.contains('div', bookTitle).parent().contains('button', 'In Favorites').should('exist');
      cy.get('a#favorites-link').click();
      cy.contains('li', bookTitle).should('exist');

      cy.intercept({ method: 'DELETE', url: '**/api/favorites/*', times: 1 }, { statusCode: 500 }).as('failedRemoval');
      cy.contains('li', bookTitle).contains('button', 'Remove from Favorites').click();
      cy.wait('@failedRemoval');
      cy.contains('Failed to remove favorite. Please try again.').should('exist');
      cy.contains('li', bookTitle).should('exist');

      cy.contains('li', bookTitle).contains('button', 'Remove from Favorites').click();
      cy.contains('li', bookTitle).should('not.exist');
      cy.contains('No favorite books yet.').should('exist');
      cy.reload();
      cy.contains('li', bookTitle).should('not.exist');

      cy.get('a#books-link').click();
      cy.wait('@fetchFavorites');
      cy.contains('div', bookTitle).parent().contains('button', 'Add to Favorites').click();
      cy.wait('@fetchFavorites');
      cy.contains('div', bookTitle).parent().contains('button', 'In Favorites').should('exist');
      cy.get('a#favorites-link').click();
      cy.contains('li', bookTitle).should('exist');
    });
  });

  it('should logout and protect routes', () => {
    // Login first
    cy.contains('Login').click();
    cy.get('input[name="username"]').type(user.username);
    cy.get('input[name="password"]').type(user.password);
    cy.get('button#login').click();
    cy.get('button#logout').click();
    cy.contains('Login').should('exist');
    cy.visit('http://localhost:5173/books');
    cy.url().should('eq', 'http://localhost:5173/');
  });
});
