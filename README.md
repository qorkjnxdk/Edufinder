# EduFinder

A platform for searching and comparing educational institutions in Singapore, powered by official [data.gov.sg](https://data.gov.sg/) datasets.

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend**: [http://localhost:8080](http://localhost:8080)

Developed as part of the **SC2006 Software Engineering** group project (2006-SCSH-90).

---

## Quick Start (Docker)

### Prerequisites

- [Git](https://docs.github.com/en/get-started/git-basics/set-up-git)
- [Docker](https://docs.docker.com/get-docker/)

### Setup

```bash
git clone https://github.com/softwarelab3/2006-SCSH-90.git
cd 2006-SCSH-90
```

Configure your API keys in `backend/.env`:

```env
DATA_GOV_SG_API_KEY=your_data_gov_sg_api_key
GEMINI_API_KEY=your_gemini_api_key
```

And in `frontend/src/.env`:

```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### Run

```bash
docker compose up --build
```

This starts three containers:

| Service    | Container              | Port   |
|------------|------------------------|--------|
| MySQL 8.0  | `edufinder-mysql`      | `3306` |
| Backend    | `edufinder-backend`    | `8080` |
| Frontend   | `edufinder-frontend`   | `5173` |

The database is automatically initialized with the schema from `setup/database/edufinder.sql`. The backend waits for MySQL to be healthy before starting.

To stop:

```bash
docker compose down
```

To stop and remove persisted data:

```bash
docker compose down -v
```

---

## Manual Setup (Without Docker)

<details>
<summary>Click to expand</summary>

### Prerequisites

- [Node.js and npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)
- [JDK 22](https://www.oracle.com/asean/java/technologies/downloads/) (Java 25 is **not** supported)
- [Maven](https://maven.apache.org/install.html)
- [MySQL 8.0](https://dev.mysql.com/doc/refman/8.0/en/installing.html) or [XAMPP](https://www.apachefriends.org/)

### Database Setup

Start a local MySQL server on port **3306**, then populate the schema:

```bash
mysql -u root -p -h 127.0.0.1 -P 3306 < ./setup/database/edufinder.sql
```

If using **XAMPP**, start MySQL and Apache from the control panel, then import the SQL via [phpMyAdmin](http://localhost/phpmyadmin/).

### Install Dependencies

**Using the provided script:**

```bash
# Windows (PowerShell)
.\setup\dependencies\setup.ps1

# Windows (Command Prompt)
powershell -ExecutionPolicy Bypass -File ".\setup\dependencies\setup.ps1"

# macOS/Linux
chmod +x ./setup/dependencies/setup.sh && ./setup/dependencies/setup.sh
```

**Or manually:**

```bash
cd backend/edufinder && mvn clean install
cd ../../frontend && npm install
```

### Run

**Backend:**

```bash
cd backend/edufinder
mvn spring-boot:run
```

**Frontend** (in a separate terminal):

```bash
cd frontend
npm run dev
```

</details>

---

## Tech Stack

| Layer     | Technology                                         |
|-----------|----------------------------------------------------|
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS, Flowbite |
| Backend   | Spring Boot 3, Java 22, Spring Security, JPA       |
| Database  | MySQL 8.0                                          |
| Auth      | JWT (HTTP-only cookies)                            |
| APIs      | data.gov.sg, Google Maps, Google Gemini AI         |
| Infra     | Docker, Docker Compose                             |

---

## Folder Structure

```
2006-SCSH-90/
├── backend/
│   ├── edufinder/             # Spring Boot application (Maven)
│   │   └── src/
│   │       ├── main/java/     # Controllers, services, models, config
│   │       └── test/java/     # Unit and integration tests
│   ├── Dockerfile
│   └── .env                   # Backend API keys
├── frontend/
│   ├── src/
│   │   ├── pages/             # Page components
│   │   ├── context/           # Auth and School providers
│   │   ├── hooks/             # Custom React hooks
│   │   ├── components/        # Reusable UI components
│   │   └── .env               # Frontend API keys
│   ├── Dockerfile
│   └── package.json
├── setup/
│   ├── database/              # SQL schema (edufinder.sql)
│   └── dependencies/          # Setup scripts
├── docs/                      # Documentation and deliverables
├── docker-compose.yml
└── README.md
```

---

## Documentation

- [API Reference](./docs/API_REFERENCE.md)
- [Test Results](./docs/UnitTestResults.html)
- [Lab Deliverables](./docs/lab-deliverable)
- [Analysis Models](./docs/analysis-model)
- [JavaDoc](./docs/javadoc)
- [Video Demo](https://youtu.be/jWl_Qz3DzFE)

---

## Contributors

- **Lim Kiat Yang Ryan**
- **Peng Sizhe**
- **Tarun Ilangovan**
- **Yong Chee Seng**
- **Yu Wenhao**
