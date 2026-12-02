# BioDex backend API DOCS


## Technical Stack
* **Runtime Environment:** Node.js (v20)
* **Web Framework:** Express.js (ES Modules)
* **Database Image:** PostgreSQL
* **Security & Hashing:** bcrypt
* **Session Management:** JWT

---

## Local Environment Setup

### .ENV
```ini
DB_USER=dbuser
DB_PASSWORD=password
DB_NAME=postgres
DB_PORT=5432
API_PORT=3000
JWT_SECRET=supersecretkey1234
TOTAL_SPECIES=1658193
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
BUCKET_NAME=your_bucket_name
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
```

---

### Launch the Application Container
```bash
docker compose up -d --build
```
### Launch API
```bash
npm start
```
## OR
```bash
node index.js
```

---

## API Endpoint Reference

Protected endpoints require an `Authorization: Bearer <JWT>` header. If the header is missing, the API returns `401` `{"error": "Access denied. No token provided."}`. If the token is expired, it returns `401` `{"error": "Unauthorized: Token has expired."}`. Other JWT verification failures return `500` `{"error": "Server side error."}`.

### 1. Health Diagnostics
Checks the live operational state of the server and its connection to the database layer.

* **Endpoint:** `GET /health`
* **Authentication:** None required
* **Success Response (`200 OK`):** plain text
```
Server up
 DB running: true
```

---

### 2. Account Registration (Signup)
Hashes user passwords securely using `bcrypt` and initializes a new row profile in the database.

* **Endpoint:** `POST /auth/signup`
* **Authentication:** None required
* **Payload Request Body:**

```json
{
  "username": "biodex_trainer",
  "email": "trainer@biodex.com",
  "password": "supersecurepassword1"
}
```
* **Success Response (`200`):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "username": "biodex_trainer",
    "email": "trainer@biodex.com",
    "created_at": "2026-11-08T00:00:00.000Z"
  }
}
```
* **Error Responses:**
  * `400`: `{"error": "Username, password, and email are required"}`
  * `400`: `{"error": "Password must be at least 8 characters long"}`
  * `400`: `{"error": "Username or email already exists"}`
  * `500`: `{"error": "There was a server side error."}`

---

### Login 
Validates plain-text credentials against stored database hashes and sends back a JWT.

* **Endpoint:** `POST /auth/login`
* **Authentication:** None required
* **Payload Request Body:**
```json
{
  "username": "biodex_trainer",
  "password": "supersecurepassword1"
}
```
* **Success Response (`200 OK`):**
```json
{
  "success": true,
  "JWT": "1293102931jknl12n3j2n3...",
  "user": {
    "id": 1,
    "username": "biodex_trainer",
    "email": "trainer@biodex.com"
  }
}
```
* **Error Responses:**
  * `400`: `{"error": "Username and password are required"}`
  * `401`: `{"error": "Invalid username or password"}`
  * `500`: `{"error": "There was a server side error."}`

---
### Search by Species Name
Searches for species by name sends back species sorted alphabetically by common name. Limited to 100 results. The handler maps `b.name` to the `biome` field.

* **Endpoint:** `POST /species/search/name`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "search_value": "boxfish"
}
```
* **Success Response (`200 OK`):**
```json
[
    {
        "species_id": 4807211,
        "common_name": "Black-banded Pygmy Boxfish",
        "scientific_name": "Capropygia unistriata",
        "info": "{species of fish}",
        "biome": "Marine"
    }
]
```
* **Error Responses:**
  * `500`: `{"error": "Server error while searching for species"}`

---
### Search Species by ID
Searches for species by ID. This route returns the raw query row. The biome column is selected as `b.name` with no alias, so the field is `name`, not `biome`.

* **Endpoint:** `POST /species/search/id`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "search_value": 4807211
}
```
* **Success Response (`200 OK`):**
```json
{
  "species_id": 4807211,
  "common_name": "Black-banded Pygmy Boxfish",
  "scientific_name": "Capropygia unistriata",
  "info": "{species of fish}",
  "name": "Marine",
  "animal_type": 3
}
```
* **Error Responses:**
  * `404`: `{"error": "No found id"}`
  * `500`: `{"error": "Server error while searching for species id"}`

---
### Get Species
Gets species alphabetically by common name. `limit` defaults to 10; `offset` defaults to 0. Requests with `limit` greater than 100 are rejected. This route returns raw query rows. The biome column is selected as `b.name` with no alias, so the field is `name`, not `biome`.

* **Endpoint:** `POST /species/get`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "limit": 2,
  "offset": 20
}
```
* **Success Response (`200 OK`):**
```json
[
    {
        "species_id": 4882899,
        "common_name": "19-spot Ladybird",
        "scientific_name": "Anisosticta novemdecimpunctata",
        "info": "{Anisosticta novemdecimpunctata, known as the water ladybird, is a species of beetle in family Coccinellidae. It is found in the Palearctic.}",
        "name": "Temperate Broadleaf & Mixed Forests",
        "animal_type": 3
    },
    {
        "species_id": 4967278,
        "common_name": "20-spotted Ladybird Beetle",
        "scientific_name": "Psyllobora vigintimaculata",
        "info": "{Psyllobora vigintimaculata, the twenty-spotted lady beetle, is a species of lady beetle in the family Coccinellidae. It is found in North America, where it has been recorded from Newfoundland to Alaska in the north and from Virginia to Tennessee and Louisiana, west to southern California.}",
        "name": "Temperate Broadleaf & Mixed Forests",
        "animal_type": 3
    }
]
```
* **Error Responses:**
  * `400`: `{"error": "Max limit of 100"}`
  * `500`: `{"error": "Server error"}`

---
### Get Species by Biome
Gets species in a given biome, sorted alphabetically by common name. `biome_id` is required. `limit` defaults to 10; `offset` defaults to 0. Requests with `limit` greater than 100 are rejected. The handler maps `b.name` to the `biome` field.

* **Endpoint:** `POST /species/get/biome`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "limit": 2,
  "offset": 20,
  "biome_id": 17
}
```
* **Success Response (`200 OK`):**
```json
[
    {
        "species_id": 3567708,
        "common_name": "Acoupa weakfish",
        "scientific_name": "Cynoscion acoupa",
        "info": "{Cynoscion acoupa, the acoupa weakfish, blacktail basher or grey snapper, is a species of marine ray-finned fish belonging to the family Sciaenidae, the drums and croakers. This fish is found in the western Atlantic.}",
        "biome": "Freshwater"
    },
    {
        "species_id": 4443593,
        "common_name": "Acre corydoras",
        "scientific_name": "Corydoras acrensis",
        "info": "{species of fish}",
        "biome": "Freshwater"
    }
]
```
* **Error Responses:**
  * `400`: `{"error": "biome_id is required"}`
  * `400`: `{"error": "Max limit of 100"}`
  * `500`: `{"error": "Server error"}`

---
### Get User Stats
Returns sighting counts for the authenticated user. The `:id` path parameter must match the user ID in the JWT. `total_sightings` and `species_sighted` come from Postgres `COUNT` values (typically strings). `total_species` is the `TOTAL_SPECIES` environment variable.

* **Endpoint:** `GET /user/stats/:id`
* **Authentication:** Required
* **Success Response (`200 OK`):**
```json
{
    "total_sightings": "2",
    "species_sighted": "1",
    "total_species": "1658193"
}
```
* **Error Responses:**
  * `400`: `{"error": "User ID and JWT are required"}`
  * `400`: `{"error": "You cannot get stats for an account that is not yours"}`
  * `500`: `{"error": "Server error"}`

---
### Check Auth
Checks whether the request has a valid JWT and returns the decoded user from the token.

* **Endpoint:** `GET /user/check-auth`
* **Authentication:** Required
* **Success Response (`200 OK`):**
```json
{
    "auth": true,
    "user": {
        "userId": 1,
        "username": "biodex_trainer"
    }
}
```
* **Error Responses:**
  * `401`: `{"auth": false}`

---
### Get Biomes
Returns a list of all the biomes in the db.

* **Endpoint:** `GET /biome/list`
* **Authentication:** Required
* **Success Response (`200 OK`):**
```json
[
    {
        "biome_id": 0,
        "name": "Unknown",
        "countries": null,
        "image_url": null
    },
    {
        "biome_id": 1,
        "name": "Tropical & Subtropical Moist Broadleaf Forests",
        "countries": null,
        "image_url": null
    }
]
```
* **Error Responses:**
  * `500`: `{"error": "Server error"}`

---
### Get Animal Types
Returns a list of animal types and the number of species in each type. `count` comes from `count(*)` with no `::int` cast, so it is typically a string. Types with zero species are omitted because the query uses an inner join.

* **Endpoint:** `GET /animal-type/list`
* **Authentication:** Required
* **Success Response (`200 OK`):**
```json
[
    {
        "animal_type_id": 1,
        "type_name": "type_name",
        "count": "100"
    }
]
```
* **Error Responses:**
  * `500`: `{"error": "Server error"}`

---
### Get Species by Animal Type
Returns species for a given animal type, sorted alphabetically by common name. `type_id` must be between 1 and 16. `limit` is capped at 100 if it is greater than 100. `offset` defaults to 0. Optional `search_value` is trimmed and matched case-insensitively against `common_name` or `scientific_name`; an empty value returns all species for that type.

* **Endpoint:** `POST /animal-type/get-species`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "type_id": 1,
  "limit": 50,
  "offset": 0,
  "search_value": "boxfish"
}
```
* **Success Response (`200 OK`):**
```json
[
    {
        "species_id": 4807211,
        "common_name": "Black-banded Pygmy Boxfish",
        "scientific_name": "Capropygia unistriata"
    }
]
```
* **Error Responses:**
  * `400`: `{"error": "type_id not found"}`
  * `500`: `{"error": "Server error"}`

---
### Get Sightings
Returns sightings sorted by `time` ascending. `limit` defaults to 10; `offset` defaults to 0. Requests with `limit` greater than 100 are rejected. `image` is `image.image_key` and `note` is `note.note_body`. `location` is the `gps_coordinate` composite column, returned as Postgres/node-pg sends it.

* **Endpoint:** `POST /sighting`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "limit": 10,
  "offset": 0
}
```
* **Success Response (`200 OK`):**
```json
[
    {
        "sighting_id": 1,
        "time": "2026-12-01T20:00:00.000Z",
        "location": null,
        "username": "biodex_trainer",
        "species_id": 4807211,
        "image": "species/4807211/1-uuid.jpeg",
        "note": "note_body"
    }
]
```
* **Error Responses:**
  * `400`: `{"error": "Max limit of 100"}`
  * `500`: `{"error": "Server error"}`

---
### Get Sightings by User
Returns all columns from `public.sighting` for the authenticated user (`created_by` equals the JWT `userId`), sorted by `time` ascending. This is a raw `SELECT *`, so `note` and `image` are the foreign key IDs from the sighting row, not the note body or image key.

* **Endpoint:** `GET /sighting/getbyuser`
* **Authentication:** Required
* **Success Response (`200 OK`):**
```json
[
    {
        "sighting_id": 1,
        "location": null,
        "time": "2026-12-01T20:00:00.000Z",
        "created_by": 1,
        "species_id": 4807211,
        "note": 1,
        "image": 1
    }
]
```
* **Error Responses:**
  * `404`: `{"error": "No user ID found"}`
  * `500`: `{"error": "Server error"}`

---
### Search Sightings by Species ID
Returns sightings whose `species_id` matches the request body `id` field (this is a species ID, not a sighting ID). Each row has the same mapped fields as `POST /sighting`. Results are ordered by `image.created_at` ascending.

* **Endpoint:** `POST /sighting/search/id`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "id": 4807211
}
```
* **Success Response (`200 OK`):**
```json
[
    {
        "sighting_id": 1,
        "time": "2026-12-01T20:00:00.000Z",
        "location": null,
        "username": "biodex_trainer",
        "species_id": 4807211,
        "image": "species/4807211/1-uuid.jpeg",
        "note": "note_body"
    }
]
```
* **Error Responses:**
  * `404`: `{"error": "no id specified"}`
  * `500`: `{"error": "Server error"}`

---
### Create Sighting
Creates a sighting for the authenticated user. `species_id` and `time` are required. Optional `image_key` inserts a row in `public.image` first; optional `noteBody` inserts a row in `public.note` first. Optional `lat` and `lon` are stored as `ROW(lat, lon)::gps_coordinate`; if either is missing, both are stored as `null`.

* **Endpoint:** `POST /sighting/create`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "species_id": 4807211,
  "time": "2026-12-01T20:00:00.000Z",
  "noteBody": "Saw this near the shore.",
  "image_key": "species/4807211/1-uuid.jpeg",
  "lat": 41.8781,
  "lon": -87.6298
}
```
* **Success Response (`200 OK`):**
```json
{
  "success": true
}
```
* **Error Responses:**
  * `404`: `{"error": "Invalid input"}`
  * `500`: `{"error": "there was a server error"}`

---
### Get Sighting Image Upload URL
Returns a presigned R2 upload URL and the object key to use later as `image_key`. `species_id` is required. The key is `species/{species_id}/{userId}-{uuid}.jpeg`. The URL expires in 360 seconds.

* **Endpoint:** `POST /sighting/create/uploadurl`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "species_id": 4807211
}
```
* **Success Response (`200 OK`):**
```json
{
  "uploadUrl": "https://...",
  "key": "species/4807211/1-uuid.jpeg"
}
```
* **Error Responses:**
  * `404`: `{"error": "no species_id specified"}`
  * `500`: `{"error": "r2 url creation error"}`

---
### Get Image URL
Returns a presigned R2 GET URL for an existing object `key`. The URL expires in 3600 seconds.

* **Endpoint:** `POST /image`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "key": "species/4807211/1-uuid.jpeg"
}
```
* **Success Response (`200 OK`):**
```json
{
  "url": "https://..."
}
```
* **Error Responses:**
  * `404`: `{"error": "no key found"}`
  * `500`: `{"error": "server error"}`

---
