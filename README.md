# SportSphere Hub

A full-stack web application for booking sports facilities, written in TypeScript with Angular, Node.js, Express and MongoDB. Athletes reserve courts, book trainers, find teammates and order equipment, while employees manage facilities and administrators approve new accounts. Developed as the individual course project for Internet Application Programming (Programiranje internet aplikacija) at the School of Electrical Engineering, University of Belgrade (ETF).

The user interface is in Serbian.

## Features

**Visitor (not logged in)**
- Number of active facilities, the top 3 by likes, and facility search by name, city, sport and court type
- Facility details page
- Registration as an athlete or an employee, with an optional profile picture
- Login and password reset through a link that is valid for 30 minutes

**Athlete (`sportista`)**
- Profile editing and a sortable list of reservations, which can be cancelled up to 12 hours before the start
- Facility search with a filter for facilities that still have free slots today
- Weekly availability calendar and court reservation, with checks for overlaps, working hours and dates in the past
- Teammate ads: publish an ad, request to join, approve or reject requests. An ad closes when all spots are filled
- Individual training sessions with a trainer
- Equipment shop with a cart, orders and stock tracking

**Employee (`zaposleni`)**
- Adding a facility through a form or by loading a JSON file, and adding courts and pictures to an existing one
- Confirming or cancelling reservations and training sessions within 10 minutes of the start time
- Weekly calendar of reservations by court and training sessions by trainer
- Promotions, equipment catalogue and order processing
- PDF reports: monthly court occupancy and equipment sales

**Administrator (`admin`)**
- Approving and rejecting registration requests and new facilities
- Editing and deleting users

## Technologies

| Part | Technologies |
|---|---|
| Frontend | Angular 20 (standalone components), TypeScript, RxJS |
| Backend | Node.js, Express 5, TypeScript |
| Database | MongoDB, Mongoose |
| Other libraries | bcrypt (password hashing), jsonwebtoken (login and reset tokens), multer (image upload), PDFKit (reports) |

## Architecture

| Layer | Files | Role |
|---|---|---|
| Components | `frontend/src/app/*-component` | Pages for each role |
| Services | `frontend/src/app/services` | HTTP calls to the backend |
| Route guard | `frontend/src/app/guards` | Allows a page only to the matching role |
| Routers | `backend/src/routers` | Map URLs to controller methods |
| Controllers | `backend/src/controllers` | Validation and application logic |
| Models | `backend/src/models` | Mongoose schemas for 9 collections |

## Project structure

```
backend/     Express REST API, uploaded and sample images (slike/)
frontend/    Angular application
mongoBaza/   sample data, one JSON file per collection
```

## Running

Requirements: Node.js 20.19 or newer (20.x) or 22.12 or newer (22.x), and MongoDB (a local server or MongoDB Atlas).

**1. Database**

Import the sample data into a database named `SportSphereHub`. With [MongoDB Database Tools](https://www.mongodb.com/docs/database-tools/) installed, run from the project root:

```bash
mongoimport --db SportSphereHub --collection korisnici --file mongoBaza/korisnici.json --jsonArray
mongoimport --db SportSphereHub --collection objekti --file mongoBaza/objekti.json --jsonArray
mongoimport --db SportSphereHub --collection oglasi --file mongoBaza/oglasi.json --jsonArray
mongoimport --db SportSphereHub --collection oprema --file mongoBaza/oprema.json --jsonArray
mongoimport --db SportSphereHub --collection porudzbine --file mongoBaza/porudzbine.json --jsonArray
mongoimport --db SportSphereHub --collection promocije --file mongoBaza/promocije.json --jsonArray
mongoimport --db SportSphereHub --collection rezervacije --file mongoBaza/rezervacije.json --jsonArray
mongoimport --db SportSphereHub --collection treneri --file mongoBaza/treneri.json --jsonArray
mongoimport --db SportSphereHub --collection treninzi --file mongoBaza/treninzi.json --jsonArray
```

The files can also be imported in MongoDB Compass (**Add Data > Import JSON or CSV file**). Collection names must match the file names.

**2. Backend**

In `backend/`, copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`. Then:

```bash
cd backend
npm install
npm run build
npm start
```

The API runs on `http://localhost:4000`.

**3. Frontend**

In a second terminal:

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`. Administrators log in at `http://localhost:4200/adminSkrivenaRuta`.

### Sample accounts

All sample users are fictional and share the password `Demo123!`.

| Role | Username |
|---|---|
| Administrator | `admin` |
| Employee | `uros123` |
| Athlete | `petar123` |
