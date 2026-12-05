<p align="center">
  <img src="./frontend/assets/images/text_logo.png" width="500"alt="BioDex Logo" />
</p>

BioDex is a Pokédex-style mobile app for logging real-world wildlife sightings. Users create an account, browse a species catalog grouped by animal type, search by common or scientific name, and record sightings with an optional photo, field note, and GPS location. Photos are uploaded to Cloudflare R2 through short-lived signed URLs. A home progress view shows how many species you have recorded, and **My BioDex** lists the sightings you have logged.



## Features

- **Accounts:** sign up and log in; JWT is stored on-device with Expo SecureStore. Settings currently supports logout only (more settings are in progress).
- **Home:** species-discovered count and progress bar, a daily species fun fact, and a grid of animal types.
- **Search:** search the catalog by common or scientific name from Home, or filter within an animal-type list.
- **Species detail:** description, biome, and recent sightings (photo, note, and location when present), plus a path to log a new sighting.
- **Log a sighting:** attach a camera or library photo, an optional note, and the device's current location.
- **My BioDex:** a list of the signed-in user's sightings, with pull-to-refresh.

The API also exposes a biome list and a paginated species-by-biome query; those are not used by a dedicated screen in the app yet.

## Tech stack

| Layer | Stack |
| --- | --- |
| Frontend | Expo SDK 58, Expo Router, React Native, TypeScript, NativeWind (Tailwind CSS) |
| Backend | Node.js 20, Express |
| Database | PostgreSQL |
| Auth | JWT, passwords hashed with bcrypt |
| Storage | Cloudflare R2 |

## Project structure

```text
.
├── LICENSE
├── README.md
├── backend/
│   ├── docker-compose.yml      # Postgres + API services
│   └── api/
│       ├── README.MD           # Full endpoint reference
│       ├── dockerfile
│       ├── index.js            # Main API entry
│       ├── package.json
│       ├── db/                 # pg pool (connector.js)
│       ├── middleware/         # JWT verifyToken (auth.js)
│       └── endpoint/           
│           ├── auth.js
│           ├── health.js
│           ├── animal_type_endpoint/
│           ├── biome_endpoint/
│           ├── images/
│           ├── sighting_endpoint/
│           ├── species_endpoint/
│           └── user_endpoint/
└── frontend/
    ├── app.json
    ├── package.json
    ├── assets/
    └── src/
        ├── app/
        │   ├── (auth)/         # Login and signup
        │   ├── (pages)/        # Pages not listed on tabs
        │   ├── (tabs)/         # Home, My BioDex, Settings
        │   └── server_actions/ # Client fetch helpers
        ├── comps/
        ├── context/            # Auth and user context
        └── lib/                # Helper functions
```

## Getting started

### Prerequisites

- Docker with Docker Compose, to run the API and database
- Node.js 20 or later, to run the Expo app (the current API image is `node:20-alpine`)
- Expo Go, or a Mobile Simulator 

### Backend

1. Create `backend/.env`. This is the file Docker Compose loads (`env_file: .env` next to `backend/docker-compose.yml`). `backend/api/index.js` also loads `../.env` when the API is started outside Docker.

```ini
DB_USER=dbuser
DB_PASSWORD=password
DB_NAME=postgres
DB_PORT=5432
API_PORT=3000
JWT_SECRET=replace-with-a-long-random-string
TOTAL_SPECIES=1658193
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
BUCKET_NAME=your_bucket_name
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
```

| Variable | Where it is used | Notes |
| --- | --- | --- |
| `DB_USER` | Compose (`POSTGRES_USER`) and `connector.js` | Postgres role. |
| `DB_PASSWORD` | Compose (`POSTGRES_PASSWORD`) and `connector.js` | Postgres password. |
| `DB_NAME` | Compose only (`POSTGRES_DB`) | Postgress DB name |
| `DB_HOST` | Set to `db` by Compose | Postgres DB host |
| `DB_PORT` | `connector.js`, and Compose host mapping `${DB_PORT}:5432` | Keep this at `5432`. The same value is the port the API uses to reach Postgres and the host port Compose publishes. Inside the Compose network, Postgres listens on 5432. |
| `API_PORT` | `index.js` (defaults to 3000) and Compose mapping `${API_PORT}:3000` | Keep this at `3000`. It is both the listen port inside the container and the host port in the mapping, which is hardcoded to container port 3000. |
| `JWT_SECRET` | Auth routes and `verifyToken` middleware | Used to sign and verify JWTs. |
| `TOTAL_SPECIES` | `GET /user/stats/:id` | Catalog size returned as `total_species`. |
| `CLOUDFLARE_ACCOUNT_ID` | R2 client | Account id in the R2 endpoint URL. |
| `BUCKET_NAME` | R2 client | R2 bucket name (this is the variable the code reads; it is not `R2_BUCKET_NAME`). |
| `R2_ACCESS_KEY_ID` | R2 client | R2 access key. |
| `R2_SECRET_ACCESS_KEY` | R2 client | R2 secret key. Photo upload and download need these four R2 values. |

`endpoint/auth.js` loads env from `../../.env` (the repo root) when the API is started on the host. Docker Compose injects `backend/.env` into the container, so this does not matter in the default setup. If you run `npm start` outside Docker, either export the variables in your shell or also place a `.env` at the repo root — and you would still need to change `connector.js`, which hardcodes `host: "db"`.

<!-- 2. Create the database schema. The repo has no `schema.sql` and no migrations, and Compose does not seed the database. You need to create the schema yourself before the API can run queries. The handlers use these tables (and a custom type) in the `public` schema:

   - `users` — `id`, `username`, `email`, `password_hash`, `created_at`
   - `species` — `species_id`, `common_name`, `scientific_name`, `info` (treated as a text array), `animal_type` (joined to `animal_type.animal_type_id`), `biome` (joined to `biome.biome_id`)
   - `biome` — `biome_id`, `name`, `countries`, `image_url`
   - `animal_type` — `animal_type_id`, `type_name`
   - `sighting` — `sighting_id`, `location`, `time`, `created_by`, `species_id`, `note`, `image`
   - `note` — `note_id`, `note_body`, `species_id`
   - `image` — `image_id`, `image_key`, `species_id`, `created_at`
   - custom type `gps_coordinate` — sighting inserts use `ROW(lat, lon)::gps_coordinate`

   Column lists above are inferred from the queries, not from a checked-in schema. -->

1. From `backend/`, start Postgres and the API:

```bash
cd backend
docker compose up -d --build
```

The API should be reachable at `http://localhost:3000`. Check it with `GET /health`.

The API `package.json` scripts are `npm start` (`node index.js`) and a placeholder `npm test`. Prefer Compose for local development; running the API on the host will not reach Postgres until `connector.js` uses `DB_HOST` instead of the hardcoded `"db"`.

### Frontend

1. Install dependencies and point the app at the API. Create `frontend/.env` (or `.env.local`):

```bash
cd frontend
npm install
```

```ini
EXPO_PUBLIC_API_URL=http://localhost:3000
```

`EXPO_PUBLIC_API_URL` is the only frontend env var the code reads (`src/lib/api.tsx` and the auth check in `src/app/_layout.tsx`). On a physical device, `localhost` is the phone, not your computer — use your machine's LAN IP instead, and make sure the device can reach that host and port.

2. Start the Expo dev server:

```bash
npx expo start
```

`npm start` runs the same command (`expo start`). `npm run ios`, `npm run android`, and `npm run web` are also defined in `frontend/package.json`.

## API overview

Most routes require `Authorization: Bearer <JWT>`. `GET /health`, `POST /auth/signup`, and `POST /auth/login` do not.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Server and database status |
| `POST` | `/auth/signup` | Create an account |
| `POST` | `/auth/login` | Log in and receive a JWT |
| `POST` | `/species/search/name` | Search species by name |
| `POST` | `/species/search/id` | Get one species by id |
| `POST` | `/species/get` | Paginated species list |
| `POST` | `/species/get/biome` | Paginated species list for a biome |
| `GET` | `/species/get/funfact` | Daily species fun fact |
| `GET` | `/user/stats/:id` | Sighting counts for the signed-in user |
| `GET` | `/user/check-auth` | Validate the current JWT |
| `GET` | `/biome/list` | List biomes |
| `GET` | `/animal-type/list` | List animal types with species counts |
| `POST` | `/animal-type/get-species` | Paginated species for an animal type |
| `POST` | `/sighting` | Paginated sighting list |
| `GET` | `/sighting/getbyuser` | Sightings for the signed-in user |
| `POST` | `/sighting/search/id` | Sightings for a species id |
| `POST` | `/sighting/create` | Create a sighting |
| `POST` | `/sighting/create/uploadurl` | Presigned R2 upload URL |
| `POST` | `/image` | Presigned R2 download URL |

Request and response bodies, status codes, and error messages are documented in [`backend/api/README.MD`](backend/api/README.MD). (`GET /species/get/funfact` is implemented in the API but is not yet listed there.)

<!-- ## Roadmap

- Check in a `schema.sql` (or migrations) and apply it when Postgres starts, so a clone can come up without a manual schema.
- Drive the database connection from env vars (`DB_HOST`, `DB_NAME`) instead of hardcoded values in `connector.js`.
- Add tests and a CI workflow.
- Finish Settings beyond logout.
- Make API paths, HTTP methods, and field names consistent (some reads are `POST`, and the biome field is returned as `name` or `biome` depending on the route). -->

## License

This project is licensed under the [MIT License](LICENSE). Copyright (c) 2026 Tyler Lewis.
