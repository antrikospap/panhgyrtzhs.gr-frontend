# panhgyrtzhs.gr-frontend

React frontend (Vite) for panhgyrtzhs.gr: find Greek festivals, reserve and buy tickets, rate past events,
submit events as a provider and approve them as an admin. It calls the backend in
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

## Screens

| Screen | Path | Backend endpoints |
|---|---|---|
| Search and upcoming events | `/` | `GET /events`, `GET /recommendations/events` |
| Event details, reserve, buy, rate | `/events/:id` | `GET /events/{eventid}`, `PUT /users/{userid}/events/{eventid}`, `POST .../reservation`, `POST .../payment`, `PUT /users/{userid}/past-events/{eventid}` |
| Login | `/login` | `POST /login`, `POST /logout` |
| My events (user) | `/my-events` | `GET /users/{userid}/my-events`, `GET /users/{userid}/recommendations/events` |
| New event (provider) | `/provider` | `POST /providers/{providerid}/events` |
| Approvals (admin) | `/admin` | `GET /events/pending`, `PUT /events/{eventid}/status` |

## Project structure

```
src/
├── api.js          # fetch wrapper (credentials, error messages)
├── auth.jsx        # logged-in user and login/logout
├── format.js       # dates, prices and Greek labels
├── components/     # layout, calendar date, event row, notices, role guard
├── pages/          # one file per screen
└── styles.css      # design tokens and styles
```
