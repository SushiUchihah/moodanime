# MoodAnime

MoodAnime is a web application for discovering anime by mood. Instead of presenting an unfiltered catalogue, it lets a user select how they feel (for example Hype, Sad or Mystery) and returns titles whose tags correspond to that mood. Registered users can maintain a personal watch list, react to and comment on titles, and browse other members' profiles.

Live demo: https://moodanime-mu.vercel.app

![MoodAnime home page](screenshots/01-home.png)

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Authentication and Authorization](#authentication-and-authorization)
- [API Reference](#api-reference)
- [Database](#database)
- [Local Development](#local-development)
- [Deployment](#deployment)
- [Known Limitations](#known-limitations)
- [Team](#team)
- [Disclaimer](#disclaimer)

## Features

**Discovery**
- Mood-based filtering across eight moods (Hype, Happy, Sad, Competitive, Horror, Romance, Mystery, Epic) plus an unfiltered view. Each mood maps to a set of tags, and a title is shown when at least one of its tags belongs to that set.
- Title search.
- A featured dialog, shown once per browser session, presenting up to three randomly selected titles rated 8.5 or higher.
- Detail pages with rating, synopsis, tags, trailer link and character profiles.

**Community**
- Registration and login.
- Personal watch list with four statuses: watching, completed, plan to watch and paused.
- Reactions (like, love, dislike, hate) with aggregated counts, one reaction per user per title.
- Comments on each title.
- Member directory with profile pages and profile editing.

**Content management**
- Any logged-in user can submit a title together with its tags and characters. Submissions from non-administrators are held for review.
- Administrators approve or reject pending submissions, and are the only users who can edit or delete titles.

## Screenshots

**Mood browsing.** The list is filtered by the selected mood and can additionally be searched by name.

![Browse by mood](screenshots/02-browse-moods.png)

**Featured titles.**

![Featured titles dialog](screenshots/03-whats-hot.png)

**Title detail.** Rating, watch-list controls, tags, trailer and characters.

![Anime detail page](screenshots/04-anime-details.png)

**Login.**

![Login page](screenshots/05-login.png)

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | JavaScript |
| User interface | React |
| Server | Next.js Route Handlers (REST-style JSON API) |
| Database | TiDB Cloud (MySQL-compatible); any MySQL-compatible database works for local development |
| Database driver | mysql2 (connection pool, TLS enforced) |
| Authentication | Signed HttpOnly session cookies; scrypt password hashing (Node.js `crypto`) |
| Image handling | No file storage; images are referenced by URL |
| Hosting | Vercel |

## Project Structure

```
app/
  api/                      Route Handlers (server-side API)
    admin/                  Moderation: pending list, approve, reject
    anime/                  Catalogue list, create, read, update, delete
    characters/ tags/       Character and tag creation and removal
    comments/ reactions/    Per-title comments and reactions
    favorites/              Watch list
    users/                  Registration, directory, profiles, login, logout
  admin/ anime/ users/      Pages
  login/ register/
components/
  Navbar.js                 Global navigation
database/
  schema.sql                Database schema
utils/
  auth.js                   Password hashing, session cookies, access checks
  db.js                     Database connection pool
screenshots/                Images used in this document
```

## Authentication and Authorization

- **Passwords** are hashed with scrypt using a per-user random salt. Accounts created before hashing was introduced are upgraded transparently on their next successful login.
- **Sessions** are stored in a signed, HttpOnly, SameSite=Lax cookie (Secure in production) that expires after seven days. The cookie payload is authenticated with HMAC-SHA256 using the `AUTH_SECRET` environment variable, and verified with a constant-time comparison.
- **Authorization is enforced on the server.** The user identity and administrator flag are read from the verified session cookie and are never accepted from the request body. The browser's `sessionStorage` is used only to render the interface.
- **Access levels**

| Level | Description |
|---|---|
| Public | Browsing approved titles, tags, characters, comments and reaction counts; registration; login |
| Logged in | Submitting titles, tags and characters; commenting; reacting; managing one's own watch list; viewing member profiles and the directory |
| Owner or administrator | Editing or deleting a user account |
| Administrator | Moderation, and editing or deleting titles, tags and characters |

- **Privacy:** a member's email address is returned only to that member and to administrators. Directory search matches usernames only.
- **Administrator accounts** are designated by setting `users.is_admin = 1` directly in the database. There is no self-service promotion.

## API Reference

All endpoints exchange JSON. Unauthenticated access to a protected endpoint returns `401`; insufficient privileges return `403`.

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/anime?search=` | Public | Approved titles with tags; optional title search |
| POST | `/api/anime` | Logged in | Create a title. Approved immediately for administrators, otherwise pending |
| GET | `/api/anime/{id}` | Public | One title with tags and characters |
| PUT | `/api/anime/{id}` | Administrator | Update a title |
| DELETE | `/api/anime/{id}` | Administrator | Delete a title and its dependent records |
| POST | `/api/tags` | Logged in | Add a tag to a title |
| DELETE | `/api/tags/{anime_id}` | Administrator | Remove all tags of a title |
| POST | `/api/characters` | Logged in | Add a character to a title |
| DELETE | `/api/characters/{anime_id}` | Administrator | Remove all characters of a title |
| GET | `/api/comments/{anime_id}` | Public | Comments for a title |
| POST | `/api/comments/{anime_id}` | Logged in | Post a comment as the current user |
| GET | `/api/reactions/{anime_id}` | Public | Reaction counts by type |
| POST | `/api/reactions/{anime_id}` | Logged in | Set the current user's reaction |
| DELETE | `/api/reactions/{anime_id}` | Logged in | Remove the current user's reaction |
| POST | `/api/favorites` | Logged in | Add or update a watch-list entry for the current user |
| DELETE | `/api/favorites` | Logged in | Remove a watch-list entry for the current user |
| POST | `/api/users` | Public | Register an account |
| GET | `/api/users?search=` | Logged in | Member directory; search by username |
| GET | `/api/users/{id}` | Logged in | Profile with comments, reactions and watch list |
| PUT | `/api/users/{id}` | Owner or administrator | Update a profile |
| DELETE | `/api/users/{id}` | Owner or administrator | Delete an account together with its comments, reactions and watch list |
| POST | `/api/users/login` | Public | Authenticate and start a session |
| POST | `/api/users/logout` | Public | End the session |
| GET | `/api/admin/pending` | Administrator | Titles awaiting review |
| PUT | `/api/admin/approve/{id}` | Administrator | Approve a submission |
| PUT | `/api/admin/reject/{id}` | Administrator | Reject a submission |

## Database

All application data is stored in a TiDB Cloud database, which is MySQL-compatible and accessed through the `mysql2` driver over TLS. The application uses seven tables. The complete definition is in [`database/schema.sql`](database/schema.sql).

Images are not uploaded to the application or stored in the database. Anime cover images (`anime.coverimage`), character images (`characters.image`) and profile pictures (`users.profileimage`) are stored as URLs that point to externally hosted images, and trailers are stored as links in the same way.

| Table | Purpose |
|---|---|
| `users` | Accounts: username, email, password hash, profile image, administrator flag |
| `anime` | Catalogue entries: title, cover image, synopsis, rating, trailer, review status |
| `tags` | Tags attached to a title; drive mood filtering |
| `characters` | Characters attached to a title |
| `comments` | User comments on a title |
| `favorites` | Watch-list entries; status is one of `watching`, `completed`, `plan_to_watch`, `dropped` (displayed as "Paused") |
| `reactions` | A user's reaction to a title: `like`, `dislike`, `love` or `hate` |

Relationships: `tags`, `characters`, `comments`, `favorites` and `reactions` reference `anime(id)`; `comments`, `favorites` and `reactions` also reference `users(id)`.

Review status in `anime.approved`: `0` pending, `1` approved (publicly visible), `2` rejected.

The collation is `utf8mb4_bin`, so usernames, emails and searches are case-sensitive. A user has at most one watch-list entry per title, enforced by a unique key on `favorites(anime_id, user_id)`. The one-reaction-per-user rule for `reactions` is maintained by the application rather than by a database constraint. Foreign keys do not cascade; the API removes dependent rows explicitly before deleting a title or a user.

## Local Development

**Prerequisites**
- Node.js 20.9 or later, with npm
- A MySQL-compatible database that accepts TLS connections (MySQL 8, TiDB or equivalent)

**Installation**

```bash
git clone https://github.com/SushiUchihah/moodanime.git
cd moodanime
npm install
```

**Database setup**

Create an empty database and load the schema:

```bash
mysql -h <host> -P <port> -u <user> -p <database> < database/schema.sql
```

**Environment variables**

Create `.env.local` in the project root. A template is provided in `.env.example`.

| Variable | Description |
|---|---|
| `DB_HOST` | Database host name |
| `DB_PORT` | Database port (TiDB Cloud uses 4000, MySQL uses 3306) |
| `DB_USER` | Database user |
| `DB_PASS` | Database password |
| `DB_NAME` | Database name |
| `AUTH_SECRET` | Session-signing secret, at least 16 characters; 32 or more random characters recommended |

A suitable secret can be generated with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The database connection enforces TLS 1.2 or later with certificate verification, so the database must present a certificate signed by a publicly trusted authority.

**Run**

```bash
npm run dev
```

The application is served at http://localhost:3000. A production build is created with `npm run build` and served with `npm start`.

## Deployment

The application is deployed on Vercel, with the GitHub repository connected, so a push to the production branch triggers a new build. The environment variables listed above are configured in the Vercel project settings. Changing an environment variable requires a redeployment to take effect. The production database is hosted on TiDB Cloud.

## Known Limitations

- The registration and login forms submit the password in a field named `password_hash`. The value is the plain password transmitted over HTTPS and is hashed on the server; the field name is retained from the original schema and does not reflect its content.
- Login attempts are not rate limited.
- Sessions cannot be revoked server-side before their seven-day expiry. Logging out clears the cookie in the current browser only.
- The one-reaction-per-user rule is not backed by a database unique constraint, so two simultaneous requests from the same user could in theory create a duplicate row.
- Anime data is entered manually; there is no integration with an external anime database.
- Images and trailers are stored as links to external hosts. The application does not host or back up these files, so an image disappears from the site if its source removes it.


## Troubleshooting

| Problem | Fix |
|---|---|
| The app cannot connect to a local MySQL database (certificate or TLS error) | The connection requires TLS with a publicly trusted certificate, and a default local MySQL install uses a self-signed one. Use a free TiDB Cloud cluster for development, or a database with a trusted certificate. |
| Connection refused or timed out | Check `DB_HOST` and `DB_PORT` in `.env.local`. TiDB Cloud uses port `4000` and MySQL uses `3306`. For TiDB Cloud, also check that your IP address is allowed to connect. |
| Login fails or the app errors on start | `AUTH_SECRET` must be set and at least 16 characters long. Generate one with the command in [Environment variables](#local-development), then restart `npm run dev`. |
| Login fails with the correct password | Usernames and emails are case-sensitive (`utf8mb4_bin` collation). Type them exactly as registered. |
| Search does not find a title | Search is case-sensitive too. Try the exact capitalisation of the title. |
| A submitted title does not appear | Titles from non-administrators stay pending until an administrator approves them on the admin page. |
| No access to the admin page | Administrators are set in the database: `UPDATE users SET is_admin = 1 WHERE username = 'your_name';` Log out and log in again afterwards. |
| A mood shows no titles | A title appears under a mood only when at least one of its tags belongs to that mood. Check the title's tags and that it is approved. |
| The featured dialog does not appear | It is shown once per browser session, and only when there are approved titles rated 8.5 or higher. |
| A cover, character or profile image is broken | Images are links to external sites. The source may have removed the image or may block linking from other sites. Replace it with a working image URL. |
| A changed environment variable has no effect on Vercel | Redeploy the project after changing environment variables in the Vercel settings. |
| `npm install` or `npm run dev` fails | Check the Node.js version with `node -v`. It must be 20.9 or later. |


## Team

Developed as a team project for a university Web Programming course.

| Name | Responsibility |
|---|---|
| Phone Myat Thar | Backend |
| Tin Lin Aung | Database |
| Aung Nyein Min | Frontend |

## Disclaimer

This project was developed for educational purposes. Anime titles, cover images and character names are the property of their respective owners and are used for demonstration only.
