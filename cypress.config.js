import { defineConfig } from 'cypress';
import { createEvent } from './cypress/tasks/createEvent.js';

// E2E tests (npm run test:e2e). By default they run against the local frontend and backend;
// CI points them elsewhere with environment variables, without changing any code:
//   CYPRESS_BASE_URL - where the frontend is served
//   API_URL          - the backend the tests call directly (use the same one the frontend uses)
// Test account passwords are never stored in the repo: copy cypress.env.example.json to
// cypress.env.json (gitignored) or set CYPRESS_userPassword etc.
export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:5173',
    // The deployed backend can be slower than a local one.
    defaultCommandTimeout: 10000,
    setupNodeEvents(on, config) {
      on('task', {
        createEvent: (event) =>
          createEvent({ apiUrl: config.expose.apiUrl, adminPassword: config.env.adminPassword, event }),
      });
    },
  },
  // Public values the tests read with Cypress.expose('apiUrl').
  expose: {
    apiUrl: process.env.API_URL || 'http://localhost:3000',
  },
});
