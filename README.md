# 🚀 HireLoop – Online Job Search Platform

<div align="center">

### Find Jobs. Hire Talent. Build Your Future.

A modern full-stack job search platform connecting job seekers and recruiters through a simple and organized online experience.

<br />

[🌐 Live Demo](https://hireloop-ten-cyan.vercel.app/) · [💻 Frontend Repository](https://github.com/asifdev62/HireLoop) · [⚙️ Backend Repository](https://github.com/asifdev62/hireloop-server)

<br />

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Better Auth](https://img.shields.io/badge/Better_Auth-333333?style=for-the-badge)

</div>

---

## 🖥️ Homepage Preview

<div align="center">

![HireLoop Homepage](./public/images/homescreen.png)

</div>

---

## 📖 About The Project

**HireLoop** is a full-stack online job search platform designed to connect job seekers with recruiters.

Job seekers can explore available job opportunities, search and filter jobs, submit applications, and track their application status.

Recruiters can create company profiles, publish job opportunities, manage job listings, and review applicants.

Administrators can manage users, job listings, and overall platform activities.

The platform provides role-based dashboards, secure authentication, and premium subscription features to make the recruitment process easier and more organized.

### 🔗 Project Links

| Resource | Link |
|---|---|
| 🌐 Live Website | [HireLoop Live Demo](https://hireloop-ten-cyan.vercel.app/) |
| 💻 Frontend Source Code | [HireLoop Frontend](https://github.com/asifdev62/HireLoop) |
| ⚙️ Backend Source Code | [HireLoop Server](https://github.com/asifdev62/hireloop-server) |

---

## ✨ Features

### 👨‍💻 Job Seeker Features

- 🔍 Browse available job opportunities.
- 🔎 Search and filter jobs.
- 📄 View detailed job information.
- 📝 Apply for jobs online.
- 📊 Track application status.
- 👤 Create and manage personal profiles.
- ⭐ Access premium subscription features.

### 🏢 Recruiter Features

- 🏢 Create and manage company profiles.
- 📢 Post new job opportunities.
- ✏️ Edit and delete job listings.
- 👥 View applicants for posted jobs.
- 📋 Manage job applications.
- 📊 Access recruiter dashboard.

### 🛡️ Admin Features

- 👥 View and manage registered users.
- ⚙️ Manage user roles.
- 💼 Manage job listings.
- 📊 Monitor platform activities.
- 🛡️ Access admin dashboard.

### 🔐 Authentication & Security

- Better Auth authentication system.
- Email and password authentication.
- Role-Based Access Control (RBAC).
- Protected dashboard routes.
- Server-side authorization.
- Secure API communication.
- Environment-based secret management.

---

## 🛠️ Technology Stack

### Frontend

<p>
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind" alt="Frontend Technologies" />
</p>

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| React.js | Building interactive user interfaces |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive styling |
| Better Auth | Authentication and session management |

### Backend & Database

<p>
  <img src="https://skillicons.dev/icons?i=nodejs,express,mongodb" alt="Backend Technologies" />
</p>

| Technology | Purpose |
|---|---|
| Node.js | Backend JavaScript runtime |
| Express.js | REST API development |
| MongoDB | Database and data storage |
| REST API | Frontend and backend communication |

### Payment Integration

- Stripe – Secure payment processing and premium subscriptions.

### Development Tools

<p>
  <img src="https://skillicons.dev/icons?i=git,github,vscode,vercel" alt="Development Tools" />
</p>

- Git & GitHub
- Visual Studio Code
- Vercel

---

## 🔒 Authentication & Security

Security and role-based access are important parts of HireLoop.

### Better Auth

Better Auth is used to handle user authentication and session management.

### Role-Based Access Control

The platform supports three user roles:

- **Job Seeker** — Browse jobs, apply for positions, and manage applications.
- **Recruiter** — Publish jobs, manage company information, and review applicants.
- **Admin** — Manage users, roles, and platform operations.

### Protected Routes

Protected dashboard routes ensure that users can access only the sections permitted by their roles.

### Server-side Authorization

Authorization checks help prevent unauthorized users from accessing restricted resources and performing restricted actions.

### Payment Security

Stripe is used to handle payment processing without directly storing sensitive card information in the application database.

---

## 🏗️ Project Architecture

HireLoop follows a client-server architecture with separate frontend and backend repositories.

```text
                 ┌──────────────────────┐
                 │        User          │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Next.js Frontend   │
                 │ React + TypeScript   │
                 └──────────┬───────────┘
                            │
                       API Requests
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Express Backend    │
                 │       Node.js        │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │       MongoDB        │
                 │   Application Data   │
                 └──────────────────────┘
```

### Repository Structure

| Repository | Responsibility |
|---|---|
| HireLoop | Frontend, UI, routing, and authentication integration |
| hireloop-server | Backend APIs and database operations |

---

## 🚀 Getting Started

Follow these instructions to run HireLoop locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [MongoDB](https://www.mongodb.com/)
- npm

### 1. Clone the Frontend Repository

```bash
git clone https://github.com/asifdev62/HireLoop.git
```

### 2. Navigate to the Frontend Directory

```bash
cd HireLoop
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the frontend project root.

Example:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Add the remaining authentication and payment environment variables required by your project.

**Important:** Never commit your `.env` file or expose private API keys and secrets in frontend code.

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

---

## ⚙️ Backend Setup

HireLoop uses a separate Express.js backend repository.

### 1. Clone the Backend Repository

```bash
git clone https://github.com/asifdev62/hireloop-server.git
```

### 2. Navigate to the Backend Directory

```bash
cd hireloop-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Backend Environment Variables

Create a `.env` file in the backend project root and configure MongoDB, authentication, and other required environment variables according to your backend source code.

### 5. Start the Backend Server

```bash
npm run dev
```

Make sure the frontend API URL points to the correct backend address.

---

## 🗄️ Database

HireLoop uses MongoDB for data storage.

Main application data includes:

- User information
- Company information
- Job listings
- Job applications
- Payment and subscription records

---

## 🚀 Deployment

The frontend is deployed using [Vercel](https://vercel.com/).

The backend is also deployed separately.

### Deployment Checklist

- Configure all required environment variables.
- Set the production frontend URL.
- Configure backend CORS.
- Verify MongoDB connection settings.
- Configure authentication callback URLs.
- Configure Stripe environment variables.
- Test authentication and protected routes after deployment.

### Live Website

🌐 [https://hireloop-ten-cyan.vercel.app/](https://hireloop-ten-cyan.vercel.app/)

---

## 🎯 Project Goal

The main goal of HireLoop is to simplify the recruitment process by providing a centralized platform where job seekers can discover career opportunities and recruiters can efficiently manage hiring activities.

It aims to create a convenient and organized job searching and recruitment experience.

---

## 🤝 Contributing

Suggestions and contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Commit your changes.
5. Open a pull request.

---

## 👨‍💻 Developer

<div align="center">

### Md Asif Ali

**Full Stack Web Developer | CSE Student**

<a href="https://github.com/asifdev62">
  <img src="https://img.shields.io/badge/GitHub-asifdev62-181717?style=for-the-badge&logo=github" alt="GitHub" />
</a>

<br />

<a href="https://linkedin.com/in/asifali62/">
  <img src="https://img.shields.io/badge/LinkedIn-Md_Asif_Ali-0A66C2?style=for-the-badge&logo=linkedin" alt="LinkedIn" />
</a>

<br /><br />

[🌐 Live Website](https://hireloop-ten-cyan.vercel.app/) · [💻 Frontend GitHub](https://github.com/asifdev62/HireLoop) · [⚙️ Backend GitHub](https://github.com/asifdev62/hireloop-server)

</div>

---

<div align="center">

### 🚀 HireLoop

**Connecting Job Seekers with Opportunities.**

Built with ❤️ using Next.js, TypeScript, Express.js, and MongoDB.

<br />

[🌐 Live Demo](https://hireloop-ten-cyan.vercel.app/) · [💻 Frontend Repository](https://github.com/asifdev62/HireLoop) · [⚙️ Backend Repository](https://github.com/asifdev62/hireloop-server)

<br />

⭐ If you find this project interesting, consider giving it a star!

</div>
