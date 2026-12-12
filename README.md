
# Hospital Appointment Queue Management System

A hospital appointment queue management system developed for the KeshavSoft Placement Assignment.

The system allows hospital staff to register patients, generate appointment tokens and manage the patient queue. A separate waiting-room display shows the current patient and upcoming appointments with real-time updates and audio announcements.

## Live Demo

- **Reception & Doctor Desk:** [Open Application](https://keshavsoft-assignment.onrender.com)
- **Waiting Room Display:** [Open Display](https://keshavsoft-assignment.onrender.com/display)
- **GitHub Repository:** [Source Code](https://github.com/DependarArya1912/KeshavSoft_Assignment)

## Features

### Core Features

- Patient registration with name and mobile number validation.
- Sequential numeric appointment tokens (001, 002, 003).
- Appointment status management: Waiting, Called and Completed.
- Patient record management using KeshavSoft kschema.
- JSON-based data storage.
- Waiting-room display showing the current patient and next three appointments.
- Real-time queue updates using WebSocket.

### Additional Features

- Audio chime and voice announcements.
- Support for multiple waiting-room displays.
- Automatic WebSocket reconnection.
- Patient search and status filtering.
- Printable appointment token slips.
- Call-next-patient prompt after appointment completion.
- Patient deletion with confirmation.
- Sound controls and fullscreen display.

## Screenshots

### Reception & Doctor Desk

![Reception and Doctor Desk](screenshots/doctor-desk.jpeg)

### Waiting Room Display

![Waiting Room Display](screenshots/waiting-room.jpeg)

## Technology Stack

- **Frontend:** HTML, CSS and Vanilla JavaScript
- **Backend:** Node.js
- **Data Storage:** JSON
- **Database Operations:** KeshavSoft kschema
- **Real-time Communication:** WebSocket
- **Audio:** Web Audio API and Speech Synthesis API
- **Deployment:** Render

## Installation and Execution Instructions

### Prerequisites

- Node.js (version 20 or above)
- npm
- Git (required for installing the GitHub dependency)

### 1. Clone the repository

```bash
git clone https://github.com/DependarArya1912/KeshavSoft_Assignment.git
```

### 2. Navigate to the project directory

```bash
cd KeshavSoft_Assignment
```

### 3. Install dependencies

```bash
npm ci
```

### 4. Start the application

```bash
npm start
```

### 5. Open the application

| Interface | URL |
| --- | --- |
| Reception & Doctor Desk | http://localhost:3000 |
| Waiting Room Display | http://localhost:3000/display |

Open both interfaces in separate browser tabs to observe real-time queue updates.

## KeshavSoft Repositories, Libraries and Packages Used

| Repository / Package | Usage |
| --- | --- |
| [kschema](https://github.com/keshavsoft/kschema) | Used for appointment records, schema validation and token counter management. |
| [ws-primitive-bindings](https://github.com/keshavsoft/ws-primitive-bindings) | Used in `live.js` to handle incoming WebSocket messages and connection events. |
| [kWebSocket](https://github.com/keshavsoft/kWebSocket) | Used as a reference for WebSocket integration with Node.js. |

### Installed Dependencies

- `@keshavsoft/kschema` (1.18.1)
- `ws-primitive-bindings`
- `ws`

### Additional Dependency

The `ws` package is used because Node.js does not provide a built-in WebSocket server. The browser uses its native WebSocket API.

The kWebSocket repository is used as a reference rather than an installed dependency.

## Application Architecture

```mermaid
flowchart TD
    A[Reception and Doctor Desk] -->|HTTP API| B[Node.js Server]
    B --> C[src/db.js]
    C --> D[KeshavSoft kschema]
    D --> E[JSON Data Storage]
    B -->|WebSocket| A
    B -->|WebSocket| F[Waiting Room Display]
```

The doctor desk communicates with the Node.js server through HTTP APIs. The server uses `src/db.js` and KeshavSoft kschema to manage appointment records and token counters in JSON files.

Whenever the queue changes, the server sends updated information through WebSocket to both interfaces. The waiting-room display updates automatically and triggers an audio announcement when a patient is called.

## Project Structure

```text
KeshavSoft_Assignment/
├── public/
│   ├── doctor.html
│   ├── doctor.css
│   ├── doctor.js
│   ├── display.html
│   ├── display.css
│   ├── display.js
│   ├── audio.js
│   └── live.js
├── schema/
│   ├── appointments.json
│   └── counters.json
├── screenshots/
│   ├── doctor-desk.jpeg
│   └── waiting-room.jpeg
├── src/
│   └── db.js
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Implementation Decisions and Challenges

- **Record updates:** Records store `pk` equal to `id` for compatibility with kschema. Status updates pass the complete appointment record to the library.
- **Token management:** A separate counter prevents deleted appointment numbers from being reused while the stored data is retained.
- **Queue management:** The backend prevents multiple patients from being in the Called state at the same time.
- **Real-time connection:** Automatic reconnection allows the waiting-room display to reconnect after a temporary WebSocket disconnection.

## Known Limitations

- The application supports a single-doctor appointment queue.
- Audio announcements may require an initial click due to browser audio policies.
- Render's free-tier service may take some time to start after inactivity, and locally stored JSON data may be lost after a restart or redeployment.
- Authentication is not implemented, so the API endpoints are publicly accessible, including appointment records containing mobile numbers.

The application is intended for demonstration purposes only. Use fictional patient information.
