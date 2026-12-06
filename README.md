# Event Manager: a sample Django + Vue.js app

This is a small **Event Management** app. It shows how a **Django** backend
and a **Vue.js 3** frontend fit together in one project. You can list,
view, create, edit and delete events (title, description, date, location).

The app is deliberately simple. The point is not the events. The point is
to see **how a browser, a Vue single-page app and a Django REST API talk
to each other**, both while you develop and when the app is "built" for
production.

The project was built step by step from the instructions in
[`prompt.txt`](prompt.txt). Read that file too: it is a good example of
how to ask a coding assistant to *teach* you instead of just writing
code for you.

---

## How to use this repository

This repository has two parts: **the prompt** and **one example
solution**. The prompt is the lesson. The code shows where the prompt
can lead.

1. **Read [`prompt.txt`](prompt.txt)** to see what you're going to build
   and how the prompt tells the assistant to teach you.
2. **Work through the prompt yourself** with an AI coding assistant, in a
   **new, empty folder**, not inside your copy of this repository. Paste
   in the prompt and follow it one step at a time.
3. **Compare your project with this one** when you're done, or whenever
   you're stuck.

Your code will **not** match this code line for line, and that's
expected. AI assistants answer differently each time, so this is *one
possible solution*, not the answer key. The interesting questions are
where the two projects differ and why. This example doesn't fully meet
the prompt either: see [Known issues](#known-issues-and-things-to-notice).

### Tested with

| Tool | Version |
|------|---------|
| Python | 3.13 |
| Node.js | 24 |
| Django | 6.1 |
| Django REST Framework | 3.18 |
| WhiteNoise | 6.12 |
| Vue | 3.5 |
| Vue Router | 4.6 |
| Vite | 8.4 |

The exact Python package versions are in
[`backend/requirements.txt`](backend/requirements.txt) and the exact
JavaScript package versions are in `frontend/package-lock.json`. The
prompt asks for "current" versions, so if you follow it later you may
get newer ones. Expect small differences.

> **For learning only.** This code was written with an AI coding
> assistant as a teaching example. It runs with development settings and
> has no login or permissions, so don't put it on the internet as it is.

---

## What's inside

```
sample-django-with-vue/
├── prompt.txt               # The instructions used to build this project
├── LICENSE                  # MIT License
├── backend/                 # Django project
│   ├── manage.py
│   ├── requirements.txt     # Python packages, with exact versions
│   ├── config/              # Project settings, root URLs, the view that serves Vue
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── views.py         # VueAppView: returns Vue's index.html
│   └── events/              # The "events" Django app
│       ├── models.py        # Event model (the database table)
│       ├── serializers.py   # Converts Event <-> JSON
│       ├── views.py         # REST API views (Django REST Framework)
│       └── urls.py          # /api/events/ and /api/events/<id>/
└── frontend/                # Vue 3 app, created with Vite
    ├── vite.config.js       # Dev server + proxy to Django + build settings
    └── src/
        ├── main.js          # Creates the Vue app and installs the router
        ├── App.vue          # Page layout: header, nav links, <RouterView>
        ├── router/index.js  # Frontend routes (/events, /events/new, ...)
        └── views/
            ├── EventListView.vue    # List of all events
            ├── EventDetailView.vue  # One event + Delete button
            └── EventFormView.vue    # Create AND edit form (one component)
```

### The tools used

| Part | Technology | What it does here |
|------|-----------|-------------------|
| Backend | Django 6.1 (Python 3.13) | Models, database, admin, URL routing |
| API | Django REST Framework | Turns the `Event` model into a JSON API |
| Database | SQLite | One file, `backend/db.sqlite3`. No server needed |
| Frontend | Vue 3 (Composition API, `<script setup>`) | The user interface |
| Routing | Vue Router 4 | Changes "pages" in the browser without reloading |
| Build tool | Vite | Fast dev server, and builds the production files |
| Static files | WhiteNoise | Lets Django serve the built JS/CSS itself |

---

## How the pieces talk to each other

### The API

| Method | URL | What it does |
|--------|-----|--------------|
| `GET` | `/api/events/` | List all events |
| `POST` | `/api/events/` | Create an event |
| `GET` | `/api/events/<id>/` | Get one event |
| `PUT` / `PATCH` | `/api/events/<id>/` | Update an event (all fields / some fields) |
| `DELETE` | `/api/events/<id>/` | Delete an event |

All of this comes from two short classes in `backend/events/views.py`:
`ListCreateAPIView` and `RetrieveUpdateDestroyAPIView`. Compare how little
code they are with how much they do.

### Development mode: two servers

```
Browser ──> Vite dev server (port 5173) ──> serves the Vue code, reloads it as you edit
                    │
                    └── any request to /api/... is *proxied* ──> Django (port 8000)
```

The Vue code always calls **relative** URLs such as `fetch('/api/events/')`.
The browser only ever talks to Vite, so it sees a single origin and there
are **no CORS problems**. Vite forwards API calls to Django behind the
scenes. The `proxy` section of `frontend/vite.config.js` sets this up.

### Production mode: one server

```
Browser ──> Django (port 8000)
              ├── /api/...     → REST API
              ├── /admin/...   → Django admin
              ├── /static/...  → built Vue JS/CSS (served by WhiteNoise)
              └── anything else → Vue's index.html (VueAppView)
```

`npm run build` compiles the Vue app into `frontend/dist/`. Django then
serves that `index.html` for every URL that isn't the API, the admin or a
static file. That's the "catch-all" `re_path` in `backend/config/urls.py`.
Because of it, you can refresh the page on `/events/3` or paste that link
into a new tab, and Vue Router still shows the right page.

---

## Running the app

### First-time setup (after you clone)

A fresh copy has no Python virtual environment, no `node_modules/`, no
database and no built frontend. Those are created on your machine and
kept out of Git. Run these once, starting in the project folder:

```bash
cd backend
python3 -m venv .venv                # create the virtual environment
source .venv/bin/activate            # turn it on
pip install -r requirements.txt      # install Django, DRF and WhiteNoise
python manage.py migrate             # create db.sqlite3 and its tables
cd ../frontend
npm install                          # install Vue, Vue Router and Vite
npm run build                        # build the frontend into frontend/dist/
cd ..
```

Build the frontend **before** you start Django. Until `frontend/dist/`
exists, Django prints a `staticfiles.W004` warning, and opening the app
on port 8000 fails because Vue's `index.html` isn't there yet. The API
under `/api/` works either way.

The new database starts empty. Add a few events from the app or from
`/api/events/`.

### Every time

You need two terminals. Run all commands from the project folder.

### 1. Backend (Django)

```bash
cd backend
source .venv/bin/activate          # turn on the Python virtual environment
python manage.py migrate           # create/update database tables
python manage.py runserver 0.0.0.0:8000
```

Check it: open `/api/events/` on port 8000 in the Preview tab. You should
see DRF's browsable API page with the events as JSON.

### 2a. Frontend in development mode (Vite)

```bash
cd frontend
npm install                        # only needed the first time
npm run dev
```

Open port 5173 in the Preview tab. See the **known issues** below about
the `/static/` path in dev mode.

### 2b. Or: the production-style build served by Django

```bash
cd frontend
npm run build                      # writes frontend/dist/
cd ../backend
python manage.py collectstatic --noinput
python manage.py runserver 0.0.0.0:8000
```

Now open port 8000. Django serves the whole app: the frontend and the API.

> **Host names:** `ALLOWED_HOSTS` in `settings.py` and `allowedHosts` in
> `vite.config.js` list specific preview host names. If you get
> "Invalid HTTP_HOST header" or "Blocked request", add your own preview
> host there.

---

## Ways to use this project if you're new to Django and Vue

### 1. Read it in the order the data flows

Follow one event from the database to the screen:

1. `backend/events/models.py`: what an Event *is*
2. `backend/events/serializers.py`: how it becomes JSON
3. `backend/events/views.py` + `urls.py`: which URL returns that JSON
4. `frontend/src/router/index.js`: which Vue component handles `/events`
5. `frontend/src/views/EventListView.vue`: the `fetch()` call, then the
   `v-for` that draws the list

Then do the same trip backwards for **creating** an event, starting from
the `<form>` in `EventFormView.vue`.

### 2. Watch the traffic

* Open `/api/events/` directly. DRF's browsable API lets you `POST`,
  `PUT` and `DELETE` from a web form without any Vue at all.
* Try the API from the terminal:
  ```bash
  curl http://127.0.0.1:8000/api/events/
  curl -X POST http://127.0.0.1:8000/api/events/ \
       -H "Content-Type: application/json" \
       -d '{"title":"Study group","event_date":"2027-01-15T18:00:00Z","location":"Library"}'
  ```
* Leave the `runserver` terminal visible while you click around the Vue
  app. Each line it prints is one API request from Vue.

### 3. Small first exercises (one file at a time)

* **Show more on the list page:** display each event's date in
  `EventListView.vue`. (Hint: copy how `EventDetailView.vue` formats it.)
* **Register the model in the admin:** add `admin.site.register(Event)` to
  `backend/events/admin.py`, run `python manage.py createsuperuser`, and
  manage events at `/admin/`.
* **Add validation:** in `serializers.py`, write a `validate_title` method
  that rejects titles shorter than 3 characters. Then show the error
  message in the form. Right now the form only says "HTTP error: 400".
* **Add a field:** give `Event` a `capacity` (`PositiveIntegerField`).
  This one touches every layer: model → `makemigrations`/`migrate` →
  serializer `fields` → form input → detail view. It's a great way to
  see how everything connects.

### 4. Bigger exercises

* **Search or filter:** add a text box on the list page that filters
  events by title, first in Vue only, then on the server with a query
  parameter (`/api/events/?search=...`).
* **Upcoming vs. past events:** add a toggle that sorts or filters by
  `event_date`.
* **Write tests:** `backend/events/tests.py` is empty. Use DRF's
  `APITestCase` to check that POST creates an event and DELETE removes it.
  Then add a "Tests" check (`cd backend && .venv/bin/python manage.py test`)
  to `.portikus/checks.json` so you can rerun it from the Checks pane.
* **Pull out an API helper:** all three views call `fetch()` and check
  `response.ok`. Move that into a `src/api/events.js` file. Practice
  removing duplicated code without breaking anything.
* **Login and permissions:** make reading public but require login to
  create, edit or delete (DRF `IsAuthenticatedOrReadOnly`). You'll then
  need to send Django's **CSRF token** from Vue. See the known issues
  below.

### 5. Reuse it as a template

The setup in `vite.config.js`, `config/urls.py`, `config/views.py` and
the static-file settings is the part that's hard to get right. Copy
it for your own idea (a to-do list, a book tracker, a club roster).
Then replace the `events` app with your own.

### 6. Reuse the prompt

`prompt.txt` asks an AI assistant to teach **one step at a time**, explain
*why*, verify each step, and wait for you. Copy its structure for the next
technology you learn.

---

## Known issues and things to notice

These are honest rough edges. Each one is also a good thing to
investigate and fix yourself.

1. **Dev-mode URLs and `base: '/static/'`.** `vite.config.js` sets
   `base: '/static/'` so the *built* files work under Django's
   `/static/`. But the dev server then moves the app to `/static/`
   too: `/` redirects to `/static/`, where no Vue route matches, and
   refreshing `/events` on port 5173 gives a 404. One fix is to use that
   base only when building:
   `export default defineConfig(({ command }) => ({ base: command === 'build' ? '/static/' : '/', ... }))`.
2. **CSRF is not sent yet.** The Vue `fetch()` calls don't send an
   `X-CSRFToken` header. That works now only because nobody is logged in:
   DRF checks CSRF only for session-logged-in users. If you log in to
   `/admin/` in the same browser, creating, editing or deleting from Vue
   will fail with **403 Forbidden**. The fix is to read the `csrftoken`
   cookie and send it as a header. Don't fix it by turning CSRF off.
3. **Anyone can edit or delete.** No permissions are configured, so the
   API is fully open. That's fine for learning on your own machine, not
   for the internet.
4. **Development-only settings.** `DEBUG = True`, a hard-coded
   `SECRET_KEY`, and hard-coded host names. For production, read these
   from environment variables.
5. **Middleware order.** The WhiteNoise docs say
   `WhiteNoiseMiddleware` should come right after `SecurityMiddleware`.
   Here it's last.
6. **Leftover starter file.** `src/components/HelloWorld.vue` from the
   Vite template isn't used anymore.

---

## Useful links

* Django tutorial: <https://docs.djangoproject.com/en/stable/intro/tutorial01/>
* Django REST Framework tutorial: <https://www.django-rest-framework.org/tutorial/quickstart/>
* Vue.js guide: <https://vuejs.org/guide/introduction.html>
* Vue Router: <https://router.vuejs.org/guide/>
* Vite server proxy: <https://vite.dev/config/server-options#server-proxy>
* WhiteNoise with Django: <https://whitenoise.readthedocs.io/en/stable/django.html>

---

## License

This project is released under the [MIT License](LICENSE). You may use,
copy, change and share it, including `prompt.txt`, as long as you keep
the copyright notice.
