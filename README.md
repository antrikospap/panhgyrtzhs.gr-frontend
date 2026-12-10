# panhgyrtzhs.gr-frontend

React frontend (Vite) for panhgyrtzhs.gr, built from the team's mockups: find Greek festivals, reserve and buy
tickets, rate past events, run a provider portal and approve things as an admin. It calls the backend in
[panhgyrtzhs.gr-backend](https://github.com/antrikospap/panhgyrtzhs.gr-backend).

## Run it locally

1. Start the backend first (see its README): it listens on `http://localhost:3000` and trusts
   `http://localhost:5173` by default.
2. Then here:

```bash
npm install
npm run dev
```

Open http://localhost:5173. To point at another backend, copy `.env.example` to `.env` and set `VITE_API_URL`.

Test accounts for every role (user, provider, admin) and their passwords are in the backend's `data/users.js`.

## E2E tests (Cypress)

### Setup (once)

```bash
npm install
```

Copy `cypress.env.example.json` to `cypress.env.json` and fill in the passwords of the test accounts, taken from
the backend's `data/users.js`: `userPassword` (`eleni_p`), `providerPassword` (`panigyri_patras`),
`adminPassword` (`admin_maria`), `bannedPassword` (`paralia_events`, the banned provider). The file is gitignored:
never commit passwords.

### Run

Start the backend and the frontend (`npm run dev` in each), then in a third terminal:

```bash
npm run test:e2e        # all tests, headless
npm run cypress:open    # with a window: choose E2E Testing, a browser and a test file
```

To run against the deployed apps instead (PowerShell; no local servers needed):

```powershell
$env:CYPRESS_BASE_URL = "https://panhgyrtzhs-gr-frontend.onrender.com"
$env:API_URL = "https://panhgyrtzhs-gr-backend.onrender.com"
npm run test:e2e
Remove-Item Env:CYPRESS_BASE_URL, Env:API_URL
```

The free Render backend sleeps when idle, so open it once in the browser and wait for an answer before running.

### Writing a flow

Each user flow has its own file in `cypress/e2e/` (`smoke.cy.js` shows the basics). Shared commands
(`cypress/support/commands.js`):

| Command | What it does |
|---|---|
| `cy.loginAs('user' \| 'provider' \| 'admin')` | Logs in through the login page |
| `cy.logout()` | Logs out and waits for the home page |
| `cy.createEvent(overrides)` | Creates an approved future event with a unique title through the API and yields it |

```js
describe('Event page', () => {
  it('shows a new event to a logged-in user', () => {
    cy.createEvent({ price: 15 }).then((event) => {
      cy.loginAs('user');
      cy.visit(`/events/${event.eventID}`);
      cy.contains('h1', event.eventTitle).should('be.visible');
    });
  });
});
```

- Do not rely on the mock events: create your own data. The deployed backend is shared and keeps data in memory,
  so every test must pass however many times it runs.
- Find elements by their text or label, not by CSS class, and avoid fixed waits like `cy.wait(5000)`.
- Test wrong passwords only with a username that does not exist: 5 failed logins lock an account for 15 minutes.
  Failed logins are also limited to 10 per IP in 15 minutes, so `auth-login.cy.js` makes only 3 per run
  (its commands are in `cypress/support/authCommands.js`). Rate limits themselves are tested in the backend,
  not here: hitting them would block every other test from the same IP for 15 minutes.

## Screens

| Screen | Path | Who | Backend endpoints |
|---|---|---|---|
| Home with search | `/` | everyone | `GET /recommendations/events`, `GET /best-events` |
| Search results with filters | `/events?date=&location=` | everyone | `GET /events` |
| Event details, reserve, buy, interest, rate | `/events/:id` | everyone, actions need a user | `GET /events/{eventid}`, `PUT /users/{userid}/events/{eventid}`, `POST .../reservation`, `POST .../payment`, `PUT /users/{userid}/past-events/{eventid}` |
| Login, sign up, forgot password | `/login`, `/signup`, `/forgot` | guests | `POST /login`, `POST /logout`, `POST /usersignup`, `POST /password-reset` |
| Become a provider | `/become-provider` | guests | `POST /providersignup` |
| My events, past events | `/my-events`, `/my-events/past` | user | `GET /users/{userid}/my-events`, `GET /users/{userid}/recommendations/events`, `PUT /users/{userid}/past-events/{eventid}` |
| Provider portal: subscription, new event | `/provider`, `/provider/new-event` | provider | `POST` and `PUT /providers/{providerid}/subscription`, `POST /providers/{providerid}/events` |
| Admin: provider requests, events, users | `/admin`, `/admin/events`, `/admin/users` | admin | `GET /providers/registration-requests`, `.../{requestid}/documents`, `PUT .../{requestid}/status`, `GET /events/pending`, `PUT /events/{eventid}/status`, `GET` and `PUT /events/deletion-requests`, `GET /users`, `PUT /users/{userid}/status` |

Event photos are not used yet: the cards and banners are colored by category.

## Project structure

```
src/
├── api.js          # fetch wrapper (credentials, error messages)
├── auth.jsx        # logged-in user and login/logout
├── format.js       # dates, prices, regions and Greek labels
├── components/     # layouts per role, hero scene, event card, icons, search bar, stars
├── pages/          # home, results, event, auth, user, provider and admin screens
└── styles.css      # design tokens and styles
```
