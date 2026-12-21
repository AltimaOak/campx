Campus Navigation System

A smart campus navigation system designed for **VPP College of Engineering & Technology**. It helps students, staff and visitors find buildings, classrooms and facilities across the campus.

## Features

- **Campus Map:** Use a route-focused 2D map or a labeled 3D overview with visible paths.
- **Search:** Find classrooms, buildings and campus facilities.
- **Navigation:** Get directions to your selected destination.
- **Accessible Routes:** Find step-free routes where supported by campus data.
- **Building Details:** View available rooms, floors and facilities.
- **QR Code Generator:** Generate downloadable QR codes for verified campus locations.
- **Responsive Design:** Designed for desktop and mobile devices.
- **Loading Screen:** Branded preloader during application startup.

## Technologies Used

- React
- TypeScript
- Vite
- CSS
- React Router
- qrcode.react

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
```

### 2. Open the project folder

```bash
cd quasar
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build production application |
| `npm run lint` | Check code quality |
| `npm run preview` | Preview production build |

## Important Pages

| Page | Route |
|---|---|
| Home | `/` |
| Campus Map | `/map` |
| QR Administration | `/admin/qr` |

## Campus Data

Campus information is stored in:

```text
public/campus-data/vppcoe.json
```

This file contains the campus locations and navigation information used by the application.

**Important:** Campus information is currently prototype data. Verify building locations, room numbers, floors, entrances and accessible routes before using the system officially.

QR codes can only be generated for locations explicitly marked as verified.

## Current Limitations

- Campus locations require verification.
- QR administration does not yet have authentication.
- Physical QR scanning requires testing.
- Mobile and desktop browser testing is still required.
- 3D map performance can be further optimized.

## Project Goal

To create a unified campus experience by combining digital navigation, physical wayfinding and a consistent campus brand identity.

---

**Project:** Quasar – Campus Navigation System  
**Institution:** VPP College of Engineering & Technology  
**Purpose:** Smart Campus Navigation and Wayfinding