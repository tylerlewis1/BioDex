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
DB_PORT=5432
API_PORT=3000
JWT_SECRET=supersecretkey1234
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

---
### Search by Species Name
Searches for species by name sends back species sorted alphabetically by common name.

* **Endpoint:** `POST /species/search/name`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "search_value": "boxfish",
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

---
### Search Species by ID
Searches for species by ID.

* **Endpoint:** `POST /species/search/id`
* **Authentication:** Required
* **Payload Request Body:**
```json
{
  "search_value": 4807211,
}
```
* **Success Response (`200 OK`):**
```json

    {
      "species_id": 4807211,
      "common_name": "Black-banded Pygmy Boxfish",
      "scientific_name": "Capropygia unistriata",
      "info": "{species of fish}",
      "biome": "Marine",
      "animal_type": 3
  }
```
---
### Get Species
Gets species alphabetically by common name. Max limit 100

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
        "biome": "Temperate Broadleaf & Mixed Forests",
        "animal_type": 3
    },
    {
        "species_id": 4967278,
        "common_name": "20-spotted Ladybird Beetle",
        "scientific_name": "Psyllobora vigintimaculata",
        "info": "{Psyllobora vigintimaculata, the twenty-spotted lady beetle, is a species of lady beetle in the family Coccinellidae. It is found in North America, where it has been recorded from Newfoundland to Alaska in the north and from Virginia to Tennessee and Louisiana, west to southern California.}",
        "biome": "Temperate Broadleaf & Mixed Forests",
        "animal_type": 3
    }
]
```

---
### Get Species by Biome
Gets species in a given biome, sorted alphabetically by common name. Max limit 100.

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

---
### Get User Stats
Returns sighting counts for the authenticated user. The `:id` path parameter must match the user ID in the JWT.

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
    },
]
```
---
### Get Animal Types
Returns a list of animal types and the number of species in each type.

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
---
