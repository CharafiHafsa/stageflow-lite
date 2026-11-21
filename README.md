# StageFlow Lite

A lightweight internship management platform built with Next.js and TypeScript, designed to demonstrate modern software engineering and DevSecOps practices.

## Overview

StageFlow Lite is a web application designed to simplify internship management by centralizing information about interns, internships, and assigned tasks.

The project follows a modular monolith architecture and is developed incrementally, with a strong focus on automation, containerization, continuous integration, security, and observability.

## Technology Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Next.js Route Handlers
- **Database:** MongoDB
- **ODM:** Mongoose
- **Validation:** Zod
- **Package Manager:** pnpm
- **API Testing:** Postman

## Core Features

- Intern management
- Internship management
- Task management
- Dashboard with management statistics
- REST API endpoints
- Database health check

## Architecture

StageFlow Lite uses a modular monolith architecture.

The application is organized into feature modules. Each module separates its data models, validation schemas, repositories, services, and API routes.

The frontend communicates with the backend through HTTP API endpoints, while the backend handles business logic and database operations.

## Project Structure

```text
stageflow-lite/
├── docs/
├── postman/
├── public/
├── src/
│   ├── app/
│   │   └── api/
│   ├── features/
│   └── lib/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- pnpm
- MongoDB

### Installation

Clone the repository:

```bash
git clone <REPOSITORY_URL>
cd stageflow-lite
```

Install dependencies:

```bash
pnpm install
```

Create your local environment file:

```bash
Copy-Item .env.example .env.local
```

Configure the MongoDB connection in `.env.local`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/stageflow_lite
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Build the application for production |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

## API Documentation

API endpoints and example requests are documented in the `docs/API.md` file.

Postman collections are available in the `postman/` directory.

## DevSecOps Roadmap

The project will progressively integrate:

- Docker and Docker Compose
- GitHub Actions for CI/CD
- Static Application Security Testing (SAST)
- Software Composition Analysis (SCA)
- Secret detection
- Container security scanning
- Infrastructure as Code with Terraform
- Configuration management with Ansible
- Container orchestration with Kubernetes
- Monitoring and observability with Prometheus and Grafana

## Project Status

**In development.**

StageFlow Lite is an educational and portfolio project focused on applying DevOps and DevSecOps practices to a real application.