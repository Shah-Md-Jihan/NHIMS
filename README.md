
<div align="center">

# 🏥 NHIMS
### National Health Information Management System

**A Centralized Digital Healthcare Management Platform**

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

![Status](https://img.shields.io/badge/Status-In_Development-orange?style=flat-square)
![GitHub Stars](https://img.shields.io/github/stars/Shah-Md-Jihan/NHIMS?style=flat-square)
![GitHub Last Commit](https://img.shields.io/github/last-commit/Shah-Md-Jihan/NHIMS?style=flat-square)
![GitHub Repo Size](https://img.shields.io/github/repo-size/Shah-Md-Jihan/NHIMS?style=flat-square)

**[🌐 Live Website](https://nhims-theta.vercel.app) | [💻 Frontend Repository](https://github.com/Shah-Md-Jihan/NHIMS) | [⚙️ Backend Repository](https://github.com/Shah-Md-Jihan/-NHIMS-server)**

Developed by **Group D**  
World University of Bangladesh

</div>

---

## 📖 Table of Contents

- [Project Overview](#-project-overview)
- [Project Objectives](#-project-objectives)
- [Key Features](#-key-features)
- [Group Members and Contributions](#-group-members-and-contributions)
- [Technologies Used](#-technologies-used)
- [System Architecture](#-system-architecture)
- [User Roles](#-user-roles)
- [Project Repositories](#-project-repositories)
- [Installation and Run Guide](#-installation-and-run-guide)
- [API Endpoints](#-api-endpoints)
- [AI Tools Used](#-ai-tools-used)
- [Current Limitations](#-current-limitations)
- [Future Improvements](#-future-improvements)
- [Academic Information](#-academic-information)
- [Acknowledgment](#-acknowledgment)

---

## 📌 Project Overview

**NHIMS (National Health Information Management System)** is a full-stack web-based healthcare management system designed to connect patients, doctors, hospitals, and administrators through a centralized digital platform.

The system simplifies healthcare service management by providing doctor discovery, appointment booking, patient management, medical record management, hospital registration, and role-based dashboards.

NHIMS aims to reduce manual administrative processes, improve healthcare information accessibility, and support efficient coordination between healthcare service providers and patients.

This project has been developed as part of the **Software Engineering Lab** course at the **World University of Bangladesh**.

---

## 🎯 Project Objectives

- Develop a centralized digital healthcare management platform.
- Simplify doctor searching and appointment booking.
- Improve patient information and medical record management.
- Support digital healthcare service coordination.
- Provide role-based user interfaces.
- Streamline doctor and hospital registration processes.
- Reduce dependency on manual healthcare documentation.
- Establish a foundation for scalable healthcare information management.

---

## ✨ Key Features

### 👤 Patient Module

- User registration and login
- Personal profile management
- Doctor searching and filtering
- Doctor profile viewing
- Online appointment booking
- Booking details
- Application to become a registered doctor

### 👨‍⚕️ Doctor Module

- Doctor profile management
- Appointment management
- Patient management
- Appointment status updates
- Patient medical record management
- Medical history access
- Medical notes and diagnostic test information

### 🏥 Hospital Module

- Hospital registration
- Hospital document submission
- Hospital application tracking
- Hospital application review and approval

### 🛡️ Admin Module

- Doctor management
- Patient management
- Doctor application review
- Hospital registration review
- Application status updates
- User role management support

### ⚙️ General Features

- Email and password authentication
- Session management
- Role-based dashboards
- REST API integration
- MongoDB database integration
- Cloud-based image hosting
- Responsive user interface
- Search, filtering, and pagination

Some modules and administrative controls are still under development.

---

## 👥 Group Members and Contributions

**Group Name: Group D**

| Member Name | Student ID | Contributions |
| :--- | :---: | :--- |
| **Shah Md. Jihan** | 4350 | Requirement Analysis, System Architecture, Frontend Development, Backend Development |
| **Yasir Arafat** | 4370 | UML Diagrams and Project Presentation |
| **Mst Smrity Akter** | 4359 | Software Requirements Specification (SRS) Document and Project Documentation |
| **Fariha Nur Rabia** | 4367 | Software Requirements Specification (SRS) Document and Project Documentation |

---

## 🛠️ Technologies Used

### Frontend Technologies

| Technology | Purpose |
| :--- | :--- |
| Next.js 16 | Full-stack React framework |
| React 19 | User interface development |
| TypeScript | Type-safe application development |
| Tailwind CSS v4 | Responsive styling |
| daisyUI 5 | UI components |
| Better Auth | Authentication and session management |
| Turbopack | Development bundler |
| ESLint | Static code analysis |

### Backend Technologies

| Technology | Purpose |
| :--- | :--- |
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| MongoDB | Database management |
| MongoDB Native Driver | Database connectivity |
| CORS | Cross-origin resource sharing |
| dotenv | Environment variable management |

### Development and Deployment

| Technology | Purpose |
| :--- | :--- |
| Git | Version control |
| GitHub | Source code hosting and collaboration |
| Vercel | Application deployment |
| ImgBB | Cloud-based image hosting |
| npm | Dependency management |
| Mermaid | System architecture visualization |

---

## 🏗️ System Architecture

NHIMS follows a client-server architecture consisting of a Next.js frontend, an Express.js REST API, MongoDB databases, and external image hosting.

```mermaid
flowchart TD
    U["NHIMS Users"] --> FE["Next.js Frontend"]

    FE --> AUTH["Better Auth"]
    AUTH --> AUTHDB[("MongoDB Authentication Database")]

    AUTH --> ROLE{"User Role"}

    ROLE --> P["Patient Dashboard"]
    ROLE --> D["Doctor Dashboard"]
    ROLE --> A["Admin Dashboard"]

    FE --> PUBLIC["Public Website"]

    PUBLIC --> SEARCH["Doctor Search"]
    PUBLIC --> HREG["Hospital Registration"]

    P --> BOOK["Appointment Booking"]
    P --> DAPP["Doctor Application"]

    D --> APPT["Appointment Management"]
    D --> PATIENTS["Patient Management"]
    D --> RECORDS["Medical Records"]

    A --> DREVIEW["Doctor Application Review"]
    A --> HREVIEW["Hospital Application Review"]
    A --> MANAGE["Administrative Management"]

    SEARCH --> API
    HREG --> API
    BOOK --> API
    DAPP --> API
    APPT --> API
    PATIENTS --> API
    RECORDS --> API
    DREVIEW --> API
    HREVIEW --> API
    MANAGE --> API

    API["Node.js and Express REST API"] --> DB[("MongoDB Application Database")]

    API --> AUTHDB

    FE --> IMG["ImgBB Image Hosting"]

    style FE fill:#0d8a76,color:#ffffff
    style API fill:#2563eb,color:#ffffff
    style AUTH fill:#6366f1,color:#ffffff
    style AUTHDB fill:#166534,color:#ffffff
    style DB fill:#166534,color:#ffffff
    style ROLE fill:#f59e0b,color:#111111
```

### Architecture Components

| Component | Description |
| :--- | :--- |
| Presentation Layer | Next.js frontend responsible for user interaction and page rendering |
| Authentication Layer | Better Auth handles account authentication and sessions |
| Application Layer | Express.js REST API processes application requests and business operations |
| Database Layer | MongoDB stores authentication and healthcare application data |
| Image Storage Layer | ImgBB hosts uploaded avatars and registration documents |

### Data Management

The system uses two logical MongoDB databases:

- `user` — User accounts, authentication information, sessions, and roles.
- `nhims_db` — Healthcare application data, including doctors, bookings, medical records, hospitals, and administrative data.

---

## 🔄 System Workflow

```mermaid
flowchart TD
    START([Start]) --> VISIT[Visit NHIMS Website]

    VISIT --> LOGIN{Registered User?}

    LOGIN -->|No| REGISTER[Create Account]
    LOGIN -->|Yes| SIGNIN[Sign In]

    REGISTER --> SIGNIN
    SIGNIN --> VERIFY[Authenticate User]

    VERIFY --> ROLE{Check User Role}

    ROLE -->|Patient| PATIENT[Patient Dashboard]
    ROLE -->|Doctor| DOCTOR[Doctor Dashboard]
    ROLE -->|Admin| ADMIN[Admin Dashboard]

    PATIENT --> SEARCH[Search Doctors]
    SEARCH --> DETAILS[View Doctor Profile]
    DETAILS --> BOOK[Book Appointment]
    BOOK --> CONFIRM[Booking Confirmation]

    CONFIRM --> APPOINTMENTS[Doctor Receives Appointment]

    DOCTOR --> APPOINTMENTS
    APPOINTMENTS --> STATUS[Update Appointment Status]
    STATUS --> CONSULT[Patient Consultation]
    CONSULT --> MEDICAL[Update Medical Information]
    MEDICAL --> HISTORY[Store Patient Medical History]

    PATIENT --> APPLY[Apply as Doctor]
    APPLY --> REVIEW[Doctor Application Review]

    VISIT --> HOSPITAL[Hospital Registration]
    HOSPITAL --> HREVIEW[Hospital Application Review]

    ADMIN --> REVIEW
    ADMIN --> HREVIEW

    REVIEW --> DECISION{Approved?}
    DECISION -->|Yes| PROMOTE[Update User Role to Doctor]
    DECISION -->|No| REJECT[Reject Application]

    PROMOTE --> DOCTOR

    HREVIEW --> HSTATUS[Update Hospital Application Status]

    HISTORY --> END([Process Completed])
    HSTATUS --> END
    REJECT --> END
```

---

## 🔐 User Roles

| User Role | Responsibilities |
| :--- | :--- |
| Visitor | Browse public pages, search doctors, and register an account |
| Patient | Book appointments, manage personal profile, and apply to become a doctor |
| Doctor | Manage appointments, patients, medical records, notes, and tests |
| Admin | Review applications and oversee administrative operations |
| Hospital Representative | Submit hospital registration information and supporting documents |

Newly registered accounts are assigned the `patient` role by default in the documented client configuration.

User role changes must be handled through authorized administrative processes.

---

## 🔗 Project Repositories

The NHIMS project is organized into separate frontend and backend repositories.

| Repository | Link |
| :--- | :--- |
| Frontend Source Code | [NHIMS Frontend](https://github.com/Shah-Md-Jihan/NHIMS) |
| Backend Source Code | [NHIMS Server](https://github.com/Shah-Md-Jihan/-NHIMS-server) |
| Live Application | [Visit NHIMS](https://nhims-theta.vercel.app) |
| Deployed Backend | [NHIMS REST API](https://nhims-server.vercel.app) |

---

## 🚀 Installation and Run Guide

Follow the instructions below to configure and run NHIMS locally.

### Prerequisites

Make sure the following requirements are available:

- Node.js 22 or later, recommended
- npm
- Git
- MongoDB Atlas account or compatible MongoDB access
- ImgBB API key
- Internet connection

### Step 1: Clone Both Repositories

```bash
git clone https://github.com/Shah-Md-Jihan/NHIMS.git

git clone https://github.com/Shah-Md-Jihan/-NHIMS-server.git NHIMS-server
```

The project directory will contain:

```text
NHIMS/
    Frontend source code

NHIMS-server/
    Backend source code
```

### Step 2: Backend Installation

Navigate to the backend directory:

```bash
cd NHIMS-server
```

Install the required dependencies:

```bash
npm install
```

Create a `.env` file in the backend root directory:

```env
PORT=5000
MONGODB_USER=your_mongodb_username
MONGODB_PASSWORD=your_mongodb_password
```

The current backend uses a configured MongoDB Atlas cluster in `index.js`.

If you are using a different MongoDB cluster, update the connection configuration in `index.js` accordingly.

Start the backend server:

```bash
npm start
```

The local backend server will run at:

```text
http://localhost:5000
```

### Step 3: Frontend Installation

Open another terminal and navigate to the frontend directory:

```bash
cd NHIMS
```

Install the required dependencies:

```bash
npm install
```

Create a `.env` file in the frontend root directory:

```env
MONGODB_URI=your_mongodb_connection_string

BETTER_AUTH_URL=http://localhost:3000

BETTER_AUTH_SECRET=your_secure_auth_secret

NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key

NEXT_PUBLIC_BASE_URL=http://localhost:5000
```

The frontend authentication database and backend user database should use compatible MongoDB configuration so that account records and role updates remain consistent.

To generate a secure authentication secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `BETTER_AUTH_SECRET`.

### Step 4: Run the Frontend

```bash
npm run dev
```

Open the application in your browser:

**http://localhost:3000**

### Alternative: Use the Deployed Backend

For frontend-only local development, the deployed backend URL can be configured as:

```env
NEXT_PUBLIC_BASE_URL=https://nhims-server.vercel.app
```

Use the deployed backend only with permission and appropriate test data. Local authentication and remote backend user data may require additional configuration.

### Environment Variable Security

- Never commit `.env` files to GitHub.
- Never share MongoDB credentials or authentication secrets.
- Variables prefixed with `NEXT_PUBLIC_` are accessible in the browser.
- Use synthetic or demonstration data during development.
- Do not upload real patient records or confidential medical documents.

---

## ⚙️ Available Commands

### Frontend Commands

| Command | Description |
| :--- | :--- |
| `npm install` | Install frontend dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run a successful production build |
| `npm run lint` | Run ESLint |

### Backend Commands

| Command | Description |
| :--- | :--- |
| `npm install` | Install backend dependencies |
| `npm start` | Start the Express.js server |

### Production Build Memory Configuration

If the frontend build encounters memory-related issues, increase the Node.js heap size.

**Windows PowerShell:**

```powershell
$env:NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

**Linux or macOS:**

```bash
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

Increasing the heap size may address memory-related errors but does not resolve application prerendering errors.

---

## 📡 API Endpoints

### Doctor APIs

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/doctors` | Retrieve approved doctors |
| GET | `/doctors/:id` | Retrieve doctor details |
| GET | `/doctors/user/:userId` | Retrieve doctor profile by user ID |
| POST | `/doctor` | Submit doctor application |
| GET | `/doctors-applications` | Retrieve doctor applications |
| PATCH | `/doctors-applications/:id` | Update doctor application status |

### Patient and Appointment APIs

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/patients` | Retrieve patient accounts |
| POST | `/booking` | Create appointment booking |
| GET | `/bookings/:id` | Retrieve booking details |
| GET | `/my-patients/:doctorId` | Retrieve doctor's patients |
| PATCH | `/my-patients/:bookingId/status` | Update appointment status |
| PATCH | `/bookings/:bookingId/medical` | Update booking medical information |

### Medical Record APIs

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/patient-records/:patientId` | Retrieve patient medical records |
| GET | `/patient-history/:patientId` | Retrieve patient medical history |
| POST | `/patient-records/:patientId/tests` | Add diagnostic test information |
| POST | `/patient-records/:patientId/notes` | Add medical notes |

### Hospital APIs

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/hospitals` | Submit hospital registration |
| GET | `/hospitals-registration` | Retrieve hospital applications |
| PATCH | `/hospitals-registration/:id` | Update hospital application status |

### Contact API

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/contact` | Submit contact message |

The above table documents the principal application endpoints rather than every available backend route.

---

## 🗄️ Database Structure

### Authentication Database

**Database Name:** `user`

Stores authentication-related information, including:

- User accounts
- User roles
- Authentication records
- Session information

### Application Database

**Database Name:** `nhims_db`

| Collection | Purpose |
| :--- | :--- |
| `doctor` | Doctor profiles and applications |
| `patients` | Appointment booking information |
| `patient_records` | Patient medical records |
| `hospital-info` | Hospital registration information |
| `contact_messages` | User contact messages |
| `prescriptions` | Prescription-related data |
| `audit_logs` | Administrative and application activity logs |
| `system_settings` | System configuration |

The presence of a database collection does not necessarily indicate that its corresponding frontend module is fully implemented.

---

## 📂 Project Structure

### Frontend

```text
NHIMS/
├── public/
├── src/
│   ├── app/
│   │   ├── (authentication)/
│   │   ├── (Dashboard)/
│   │   ├── (hospital)/
│   │   ├── Components/
│   │   ├── api/
│   │   ├── doctors/
│   │   ├── booking/
│   │   ├── about/
│   │   ├── contact/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── lib/
│       ├── auth.ts
│       └── auth-client.ts
├── .gitignore
├── AGENTS.md
├── next.config.ts
├── eslint.config.mjs
├── tsconfig.json
├── package.json
└── README.md
```

### Backend

```text
NHIMS-server/
├── index.js
├── package.json
├── package-lock.json
└── .gitignore
```

---

## 🤖 AI Tools Used

AI-assisted tools were used to support the academic development and documentation process.

| AI Tool | Purpose |
| :--- | :--- |
| ChatGPT | Project documentation, requirement analysis support, system architecture visualization, UML diagram planning, and README preparation |

AI tools were used as supportive resources rather than replacements for individual learning and group collaboration.

AI-generated content should be reviewed, verified, and adapted by the group members to ensure technical accuracy, relevance, and compliance with academic requirements.

---

## ⚠️ Current Limitations

NHIMS is currently an academic project under active development.

Known limitations include:

- Some dashboard modules are not fully implemented.
- Backend authentication and authorization require further improvement.
- Frontend session management does not automatically secure external REST API endpoints.
- Some administrative controls are visual-only or incomplete.
- Production build and prerendering issues require resolution.
- Automated testing and CI/CD are not yet established.
- Additional input validation and data privacy safeguards are required.
- Image hosting requires stronger privacy controls for sensitive documents.

The current version should not be used to process real patient information or provide production healthcare services without substantial security, privacy, and reliability improvements.

---

## 🔮 Future Improvements

- Complete patient and hospital management dashboards
- Enhanced Electronic Health Records (EHR)
- Digital prescription management
- Diagnostic and laboratory report management
- Improved patient medical history access
- Secure backend authentication and role-based authorization
- Appointment notifications and reminders
- Email and SMS integration
- Advanced hospital management
- Pharmacy and diagnostic center integration
- Administrative reporting and analytics
- Improved audit logging
- Secure medical document storage
- Automated testing and CI/CD
- Performance and accessibility optimization

---

## 🎓 Academic Information

| Information | Details |
| :--- | :--- |
| **Project Name** | National Health Information Management System (NHIMS) |
| **Project Type** | Full-Stack Web Application |
| **Group Name** | Group D |
| **Course Name** | Software Engineering Lab |
| **Submitted To** | Dr. Md Amran Hossen |
| **Institution** | World University of Bangladesh |
| **Submission Date** | 03 December 2026 |

---

## 🙏 Acknowledgment

We would like to express our sincere gratitude to our respected course instructor, **Dr. Md Amran Hossen**, for his valuable guidance, continuous support, constructive feedback, and encouragement throughout the development of this project.

We are also grateful to the **World University of Bangladesh** for providing us with the opportunity to apply our theoretical knowledge and practical software engineering skills through this academic project.

We sincerely acknowledge the dedication, teamwork, and contributions of all members of **Group D**, whose combined efforts supported the planning, design, development, documentation, and presentation of NHIMS.

We would also like to acknowledge the open-source developer community, official technical documentation, development platforms, and AI-assisted tools that provided valuable resources and support during the project development process.

---

## 📚 References and Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [daisyUI Documentation](https://daisyui.com/docs/)
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Node.js Documentation](https://nodejs.org/docs/latest/api/)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Vercel Documentation](https://vercel.com/docs)
- [GitHub Documentation](https://docs.github.com/)
- [Mermaid Documentation](https://mermaid.js.org/)
- [ImgBB](https://imgbb.com/)

---

## 📄 Disclaimer

NHIMS has been developed for academic and educational purposes as part of the Software Engineering Lab course at the World University of Bangladesh.

This project is an academic prototype and is not an official government healthcare platform, certified medical information system, or substitute for professional healthcare services.

---

<div align="center">

# 🏥 NHIMS

### National Health Information Management System

**Connecting Patients, Doctors, and Healthcare Institutions**

**Developed with dedication by Group D**

🎓 World University of Bangladesh

**Software Engineering Lab — 2026**

[🌐 Live Website](https://nhims-theta.vercel.app) •
[💻 Frontend](https://github.com/Shah-Md-Jihan/NHIMS) •
[⚙️ Backend](https://github.com/Shah-Md-Jihan/-NHIMS-server)

⭐ Star this repository if you find the project useful!

© 2026 NHIMS | Academic Project

</div>
