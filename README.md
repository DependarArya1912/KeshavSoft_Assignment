
# Hospital Appointment Queue Management System

A web-based hospital appointment management system developed as part of the KeshavSoft Placement Assignment. The application simplifies patient registration, appointment queue management and real-time patient notifications through two dedicated interfaces.

## Live Demo

- **Reception & Doctor Desk:** [Open Application](https://keshavsoft-assignment.onrender.com)
- **Waiting Room Display:** [Open Display](https://keshavsoft-assignment.onrender.com/display)

## Key Features

### Core Features

- Patient registration with name and mobile number validation.
- Automatic generation of unique appointment tokens.
- Patient record management using KeshavSoft schema-driven CRUD operations.
- JSON-based persistent data storage.
- Appointment status management: Waiting, Called and Completed.
- Dedicated reception and doctor desk interface.
- Separate waiting-room display showing the currently called patient and the next three appointments.
- Real-time synchronization between both interfaces using WebSocket.

### Additional Features

- Audio chime and automatic voice announcements when a patient is called.
- Simultaneous support for multiple waiting-room displays.
- Automatic WebSocket reconnection.
- Appointment state recovery after page refresh.
- Patient search by name, token number and mobile number.
- Appointment filtering based on status.
- Live appointment status counters.
- Printable appointment token slips.
- Automatic call-next-patient prompt after completing an appointment.
- Patient deletion with confirmation and validation.
- Sound enable/disable controls.
- Fullscreen waiting-room display.
- Responsive and user-friendly interface.
- Doctor desk functionality remains available during WebSocket disconnection.

## Screenshots

### Reception & Doctor Desk

The interface allows hospital staff to register patients, manage appointments, monitor queue statistics and update appointment statuses.

![Reception and Doctor Desk](screenshots/doctor-desk.jpeg)

### Waiting Room Display

The display shows the currently called patient, upcoming appointments and live connection status.

![Waiting Room Display](screenshots/waiting-room.jpeg)

## Technology Stack

| Component | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js |
| Data Storage | JSON |
| Database Operations | KeshavSoft kschema |
| Real-time Communication | WebSocket |
| Event and Message Binding | ws-primitive-bindings |
| Audio Notifications | Web Audio API and Speech Synthesis API |
| Deployment | Render |
| Version Control | Git and GitHub |

## Installation and Execution Instructions

### Prerequisites

- Node.js version 20 or above
- npm
- Git
- A modern web browser

### Step 1: Clone the Repository

```bash
git clone https://github.com/DependarArya1912/KeshavSoft_Assignment.git
```

### Step 2: Navigate to the Project Directory

```bash
cd KeshavSoft_Assignment
```

### Step 3: Install Dependencies

```bash
npm ci
```

### Step 4: Start the Application

```bash
npm start
```

### Step 5: Access the Application

Open the following URLs in your browser:

| Interface | URL |
| --- | --- |
| Reception & Doctor Desk | http://localhost:3000 |
| Waiting Room Display | http://localhost:3000/display |

Both interfaces can be opened in separate browser tabs or on different devices connected to the application server.

## KeshavSoft Repositories, Libraries and Packages Used

| Repository / Package | Purpose |
| --- | --- |
| [kschema](https://github.com/keshavsoft/kschema) | Schema-driven JSON storage, CRUD operations and appointment token counter management. |
| [ws-primitive-bindings](https://github.com/keshavsoft/ws-primitive-bindings) | WebSocket event binding and message routing for real-time communication. |
| [kWebSocket](https://github.com/keshavsoft/kWebSocket) | Reference implementation for integrating a WebSocket server with a Node.js HTTP server. |

### Installed Dependencies

- `@keshavsoft/kschema` — Version 1.18.1.
- `ws-primitive-bindings` — Installed directly from the KeshavSoft GitHub repository.
- `ws` — Additional dependency used for server-side WebSocket communication.

The kWebSocket repository is used as an implementation reference rather than an installed dependency.

## Application Architecture

The application follows a lightweight client-server architecture with separate frontend, backend, data storage and real-time communication components.

### Architecture Overview

```mermaid
flowchart TD
    A[Reception and Doctor Desk] -->|HTTP REST API| B[Node.js Server]
    B --> C[Database Operations]
    C --> D[KeshavSoft kschema]
    D --> E[JSON Data Storage]
    B --> F[WebSocket Server]
    F -->|Real-time Updates| A
    F -->|Real-time Updates| G[Waiting Room Display]
    G --> H[Audio and Voice Notifications]
```

### Component Responsibilities

- **Frontend:** Provides the reception and doctor desk interface and the waiting-room display using HTML, CSS and JavaScript.
- **Backend:** Handles HTTP requests, appointment validation, business logic and WebSocket communication.
- **Data Layer:** Uses KeshavSoft kschema to manage appointment records and token counters in JSON files.
- **Real-time Communication:** Broadcasts updated appointment states to connected clients whenever the queue changes.
- **Notification Layer:** Generates audio chimes and voice announcements when a patient is called.

### Application Workflow

1. Hospital staff register a patient through the doctor desk.
2. The backend validates the patient details and generates a unique appointment token.
3. The appointment is stored using KeshavSoft kschema.
4. The server broadcasts the updated queue to connected clients.
5. When a patient is called, the waiting-room display updates automatically and triggers an audio announcement.
6. After the appointment is completed, the system prompts the staff to call the next waiting patient.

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

## Deployment

The application is deployed on Render as a Node.js web service.

- Build Command: `npm ci`
- Start Command: `npm start`

The deployed application supports HTTP requests and secure WebSocket communication.

## Known Limitations

- The application is designed for a single-doctor appointment queue.
- Browser audio policies may require an initial user interaction to enable audio announcements.
- JSON data stored on Render's free-tier filesystem may be lost after a service restart or redeployment.
- Authentication is not implemented, as the application is intended for assessment and demonstration purposes.

Only fictional patient information should be used in the demonstration.

## Author

**Dependar Arya**

Developed as part of the KeshavSoft Placement Assignment.
