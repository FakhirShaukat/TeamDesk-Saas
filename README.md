# TeamDesk — Multi-Tenant Project Management SaaS

TeamDesk is a full-stack **multi-tenant project management SaaS platform** designed to help organizations manage projects, tasks, team members, roles, invitations, and activity logs from a centralized workspace.

The platform is built with the **MERN stack** and follows a modular backend architecture with authentication, organization-level isolation, role-based access control, project management, task management, and audit activity tracking.

---

## 🚀 Overview

Modern teams need a centralized platform where they can organize projects, collaborate with team members, assign tasks, and track important changes.

TeamDesk provides organizations with their own isolated workspace where users can:

* Create and manage organizations
* Invite team members
* Assign organization roles
* Create and manage projects
* Create and assign tasks
* Track task progress and priorities
* View organization activity
* Manage authentication securely
* Reset forgotten passwords
* Control access through role-based permissions

The system is designed around **multi-tenancy**, meaning each organization's data remains logically isolated from other organizations.

---

## ✨ Key Features

### 🔐 Authentication & Authorization

* User registration
* Secure login
* Logout
* Current authenticated user endpoint
* Password hashing with bcrypt
* JWT-based authentication
* HTTP-only authentication cookies
* Protected API routes
* Role-based authorization
* Forgot password workflow
* Password reset using secure tokens

---

### 🏢 Multi-Tenant Organizations

Each organization operates as an independent workspace.

Features include:

* Organization creation
* Organization membership
* Organization-level data isolation
* Organization owners
* Organization administrators
* Regular members
* Membership verification middleware

Example structure:

```text
Organization A
│
├── Owner
├── Admin
├── Member
├── Projects
├── Tasks
└── Activity Logs

Organization B
│
├── Owner
├── Admin
├── Member
├── Projects
├── Tasks
└── Activity Logs
```

Users from one organization cannot access another organization's protected resources without valid membership.

---

### 👥 Team & Member Management

Organization owners and administrators can manage their teams.

Features include:

* View organization members
* Invite users
* Accept invitations
* Assign organization roles
* Change member roles
* Remove members
* Prevent unauthorized membership operations
* Prevent owners from being removed or having their role changed

Supported roles:

```text
owner
admin
member
```

---

### 📩 Organization Invitations

TeamDesk provides an invitation workflow for adding users to an organization.

Workflow:

```text
Owner/Admin
    ↓
Send Invitation
    ↓
Invitation Token
    ↓
User Receives Invitation
    ↓
Accept Invitation
    ↓
Membership Created
    ↓
User Joins Organization
```

This allows organizations to onboard team members without manually creating accounts for them.

---

### 📁 Project Management

Organizations can create and manage multiple projects.

Project functionality includes:

* Create project
* View organization projects
* Update project
* Delete project
* Project status management
* Project ownership
* Project-level authorization
* Project activity tracking

Example project:

```json
{
  "name": "CRM Dashboard",
  "description": "Build the CRM dashboard for the client",
  "status": "active"
}
```

Supported project statuses can include:

```text
active
completed
```

---

### ✅ Task Management

Tasks belong to projects and organizations.

Features include:

* Create tasks
* View project tasks
* Update tasks
* Delete tasks
* Assign tasks to team members
* Task priorities
* Task status
* Due dates
* Task creator tracking
* Task assignment tracking

Task structure:

```text
Organization
    ↓
Project
    ↓
Tasks
    ├── Todo
    ├── In Progress
    └── Completed
```

Task priorities:

```text
low
medium
high
```

Task statuses:

```text
todo
in-progress
completed
```

---

### 📊 Activity & Audit Logs

TeamDesk records important actions performed inside an organization.

Activity records contain:

* Organization
* User who performed the action
* Action type
* Entity type
* Entity ID
* Description
* Timestamp

Example:

```text
FakhirShaukat created project "CRM Dashboard"

FakhirShaukat created task "Build Dashboard UI"

AliSameed updated task "Build Dashboard UI"

FakhirShaukat changed AliSameed's role
```

This provides an audit trail that can be displayed as an organization activity timeline.

---

## 🛡️ Role-Based Access Control

TeamDesk uses middleware-based authorization to control access to protected resources.

### Owner

The organization owner has full administrative access.

```text
Create projects
Update projects
Delete projects
Manage members
Change member roles
Remove members
Create tasks
Manage tasks
```

### Admin

Administrators can perform operational organization tasks according to the configured permissions.

### Member

Regular members have restricted access to organization resources.

The authorization flow is implemented through middleware such as:

```text
protect
    ↓
checkOrgMembership
    ↓
authorizeRoles
    ↓
Controller
    ↓
Service
    ↓
Database
```

---

# 🏗️ System Architecture

TeamDesk follows a layered backend architecture.

```text
React Frontend
       │
       │ HTTP / REST API
       ▼
Express.js API
       │
       ├── Routes
       │
       ├── Middleware
       │
       ├── Controllers
       │
       ├── Services
       │
       ├── Validators
       │
       └── Models
              │
              ▼
           MongoDB
```

The backend separates responsibilities between routes, middleware, controllers, services, validators, and database models.

---

# 🔄 Request Flow

A typical authenticated request follows this flow:

```text
Client
  ↓
API Route
  ↓
Authentication Middleware
  ↓
Organization / Project Permission Middleware
  ↓
Role Authorization
  ↓
Controller
  ↓
Validation
  ↓
Service
  ↓
MongoDB
  ↓
Response
```

This architecture keeps business logic separate from HTTP handling and makes the application easier to maintain and extend.

---

# 🧩 Backend Architecture

The backend is organized into modular components:

```text
backend/
│
├── src/
│   │
│   ├── config/
│   │   └── database.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── organizationController.js
│   │   ├── invitationController.js
│   │   ├── memberController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── activityController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── orgMiddleware.js
│   │   ├── projectMiddleware.js
│   │   └── roleMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Organization.js
│   │   ├── Membership.js
│   │   ├── Invitation.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   └── Activity.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── organizationRoutes.js
│   │   ├── invitationRoutes.js
│   │   ├── memberRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   └── activityRoutes.js
│   │
│   ├── services/
│   │   ├── authService.js
│   │   ├── organizationService.js
│   │   ├── invitationService.js
│   │   ├── memberService.js
│   │   ├── projectService.js
│   │   ├── taskService.js
│   │   └── activityService.js
│   │
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── organizationValidator.js
│   │   ├── memberValidator.js
│   │   ├── projectValidator.js
│   │   └── taskValidator.js
│   │
│   ├── utils/
│   │   ├── utilityToken.js
│   │   └── generateResetToken.js
│   │
│   ├── app.js
│   └── server.js
│
└── package.json
```

---

# 🎨 Frontend

The frontend is built with React and is designed around an organization-first SaaS workflow.

Planned application flow:

```text
Login / Signup
       ↓
Organization Selection
       ↓
Create Organization
       ↓
Organization Dashboard
       ↓
Projects
       ↓
Project Tasks
       ↓
Team Members
       ↓
Activity Feed
```

The frontend provides the user interface for interacting with the REST APIs exposed by the backend.

---

# 🔌 API Modules

The backend exposes RESTful API endpoints grouped by feature.

## Authentication

```http
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/forgot-password
POST /api/auth/reset-password/:token
```

## Organizations

```http
POST /api/orgs
GET  /api/orgs
```

## Members

```http
GET    /api/orgs/:orgId/members
PATCH  /api/orgs/:orgId/members/:userId
DELETE /api/orgs/:orgId/members/:userId
```

## Projects

```http
POST   /api/orgs/:orgId/projects
GET    /api/orgs/:orgId/projects
PATCH  /api/orgs/:orgId/projects/:projectId
DELETE /api/orgs/:orgId/projects/:projectId
```

## Tasks

```http
POST   /api/projects/:projectId/tasks
GET    /api/projects/:projectId/tasks
PATCH  /api/projects/:projectId/tasks/:taskId
DELETE /api/projects/:projectId/tasks/:taskId
```

## Activity

```http
GET /api/orgs/:orgId/activity
```

> Exact endpoints may evolve as the application continues to be developed.

---

# 🗄️ Database Design

TeamDesk uses MongoDB with Mongoose.

Core relationships:

```text
User
 │
 ├── Membership
 │       │
 │       └── Organization
 │
 ├── Projects
 │       │
 │       └── Tasks
 │
 └── Activities
```

### User

Stores authentication and profile information.

### Organization

Represents an independent tenant/workspace.

### Membership

Connects users with organizations and defines their roles.

### Invitation

Handles organization onboarding.

### Project

Belongs to an organization and tracks project information.

### Task

Belongs to a project and organization.

### Activity

Records actions performed within an organization.

---

# 🔐 Security

Security considerations implemented throughout the application include:

* Password hashing using bcrypt
* JWT authentication
* HTTP-only cookies
* Protected routes
* Organization membership verification
* Role-based authorization
* Input validation with Zod
* Secure password reset token generation
* Hashed password reset tokens
* Password reset token expiration
* Prevention of unauthorized organization access
* Prevention of owner deletion or unauthorized role modification

---

# 🧪 API Testing

The backend APIs can be tested using Postman.

Recommended testing workflow:

```text
1. Signup
      ↓
2. Login
      ↓
3. Create Organization
      ↓
4. Send Invitation
      ↓
5. Accept Invitation
      ↓
6. View Members
      ↓
7. Create Project
      ↓
8. Add / Manage Project
      ↓
9. Create Task
      ↓
10. Assign Task
      ↓
11. Update Task
      ↓
12. Delete Task
      ↓
13. View Activity Logs
```

This workflow validates the core multi-tenant application lifecycle.

---

# ⚙️ Tech Stack

## Frontend

* React
* JavaScript
* Tailwind CSS
* React Router
* REST API integration

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcrypt
* Zod
* Nodemailer

## Development Tools

* Git
* GitHub
* Postman
* VS Code
* npm

---

# 🚀 Getting Started

## Prerequisites

Make sure you have installed:

* Node.js
* npm
* MongoDB
* Git

---

## Clone Repository

```bash
git clone https://github.com/FakhirShaukat/TeamDesk-Saas.git

cd TeamDesk-Saas
```

---

# Backend Setup

Navigate to the backend:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Start the development server:

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:5000
```

---

# Frontend Setup

Navigate to the frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create:

```text
.env
```

Add:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will normally run on:

```text
http://localhost:5173
```

---

# 📧 Gmail Password Reset Setup

TeamDesk uses Nodemailer for password reset emails.

For Gmail SMTP, create a Google App Password and configure:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

The password reset flow uses a temporary secure token that expires after a limited period.

---

# 🧠 Design Principles

TeamDesk was developed around several important backend engineering principles:

### Separation of Concerns

Routes handle routing.

Controllers handle HTTP requests and responses.

Services handle business logic.

Models handle database structures.

Middleware handles authentication and authorization.

Validators handle input validation.

---

### Multi-Tenant Isolation

Organization ownership is attached to relevant resources such as:

```text
Projects
Tasks
Activities
Memberships
```

This allows the application to enforce organization-level access control.

---

### Middleware-Based Authorization

Instead of duplicating permission checks inside every controller, TeamDesk uses reusable middleware.

Example:

```javascript
protect
checkOrgMembership
authorizeRoles
```

This makes permission management easier to maintain.

---

# 📈 Future Roadmap

Planned improvements include:

* [ ] Advanced dashboard analytics
* [ ] Real-time notifications
* [ ] Task comments
* [ ] File attachments
* [ ] Advanced task filtering
* [ ] Search
* [ ] Pagination
* [ ] Drag-and-drop Kanban board
* [ ] Email notification system
* [ ] Stripe subscription billing
* [ ] Usage limits by subscription plan
* [ ] Redis caching
* [ ] Background jobs
* [ ] Automated testing
* [ ] CI/CD pipeline
* [ ] Production deployment
* [ ] API documentation with Swagger/OpenAPI

---

# 🎯 Project Goals

The primary goals of TeamDesk are to demonstrate practical implementation of:

* Multi-tenant SaaS architecture
* REST API development
* Authentication and authorization
* Role-based access control
* MongoDB data modeling
* Middleware architecture
* Service-layer architecture
* Secure password handling
* Organization-level data isolation
* Team collaboration workflows
* Audit/activity tracking
* Full-stack application development

---

# 👨‍💻 Author

**Fakhir Shaukat**

Software Engineer | MERN Stack Developer

GitHub: [FakhirShaukat](https://github.com/FakhirShaukat)

Portfolio: [dev-fakhir.vercel.app](https://dev-fakhir.vercel.app/)

---

# ⭐ Contributing

Contributions, suggestions, and improvements are welcome.

If you'd like to contribute:

```bash
git fork
git clone
git checkout -b feature/your-feature
git commit -m "Add your feature"
git push origin feature/your-feature
```

Then open a Pull Request.

---

# 📄 License

This project is currently intended for educational, portfolio, and demonstration purposes.
