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
