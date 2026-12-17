<div align="center">

#  MoodAnime

### Find anime that matches your soul.

 **Live demo:** [moodanime-mu.vercel.app](https://moodanime-mu.vercel.app)

Tell MoodAnime how you're feeling, and it shows anime that fit your mood.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)

<img src="screenshots/01-home.png" alt="MoodAnime home page" width="90%">

</div>

---

##  About

Choosing what to watch next is hard. **MoodAnime** makes it easier by starting with a simple question: **"How are you feeling today?"**

Pick a mood such as *Hype*, *Sad*, or *Romance*, and the site filters its anime collection to match. Users can also keep their own watch list, read about characters, and discover other fans.

---

##  Features

-  **Mood-based browsing:** Hype, Happy, Sad, Competitive, Horror, Romance, Mystery, and Epic
-  **Search:** find any anime by name
-  **What's Hot Today:** a pop-up with trending anime and their ratings
-  **Personal watch list:** mark anime as *Watching*, *Completed*, *Plan to Watch*, or *Paused*
-  **Anime detail pages:** rating, synopsis, tags, trailer link, and character profiles
-  **Community:** find other users on the site ("Mooders") and view their profiles
-  **Add, edit and delete anime** for logged-in users
-  **Admin area** for managing the site
-  **Register and login** with a show/hide password option

---

##  Screenshots

### Browse by mood
Choose how you feel and the list updates. You can also search by name.

<img src="screenshots/02-browse-moods.png" alt="Browse anime by mood" width="100%">

### What's Hot Today
A pop-up shows trending anime with their ratings.

<img src="screenshots/03-whats-hot.png" alt="What's Hot Today pop-up" width="100%">

### Anime details
Rating, watch-list buttons, tags, trailer, and characters on one page.

<img src="screenshots/04-anime-details.png" alt="Anime detail page" width="100%">

### Login
<img src="screenshots/05-login.png" alt="Login page" width="100%">

---

##  Tech Stack

| Area | Technology |
|------|------------|
| Framework | [Next.js](https://nextjs.org/) |
| Language | JavaScript |
| UI | React |

<!-- Add anything else you used, for example your database, authentication, or the API the anime data comes from. -->

---

##  Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 
- npm, yarn, pnpm, or bun

### Installation

```bash
git clone https://github.com/SushiUchihah/moodanime.git
cd moodanime

# 3. Install dependencies
npm install
```

<!-- If the project needs environment variables (such as a database URL), explain them here. -->

### Run the development server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page updates automatically as you edit the file.

---

##  Security

- Passwords are hashed with scrypt. Older plain-text accounts are upgraded automatically the next time they log in.
- Login sets a signed, HttpOnly session cookie (7 days). The server reads the user id and admin flag from that cookie and never trusts them from the request body.
- Admin-only routes (approve, reject, edit/delete anime, delete tags/characters) and per-user routes (edit/delete a profile) are checked on the server.
- Set an `AUTH_SECRET` environment variable (at least 16 random characters) in Vercel and in `.env.local`.

Known limits: the form field is still named `password_hash` (it carries the plain password over HTTPS), there is no login rate limiting, and sessions cannot be revoked before they expire.

---

##  Team

Built as a university Web Programming project.

- **Phone Myat Thar** — backend
- **Tin Lin Aung** — database
- **Aung Nyein Min** — frontend

---

##  License

This project was made for educational purposes. Anime titles, posters, and character names belong to their respective owners.
