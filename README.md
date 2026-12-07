
# Social Development Events Platform

A community-driven platform where people can create, discover, and participate in social development events in their local communities. The platform encourages people to work together for positive social change.

## Live Website

https://social-developments-events.vercel.app/

## Features

- **User Authentication:** Secure registration and login using Better Auth with email/password and social login.
- **Create Events:** Authenticated users can create social development events with title, description, category, location, date, and image.
- **Upcoming Events:** Browse upcoming community events with dynamically fetched data from MongoDB.
- **Event Details:** View complete event information, including description, location, date, and organizer details.
- **Join Events:** Logged-in users can join events and participate in community activities.
- **Joined Events:** View and track all events joined by the logged-in user.
- **Manage Events:** Event creators can update and delete their own events.
- **User Profile:** View and update personal profile information.
- **Dark/Light Theme:** Switch between light and dark themes.
- **Responsive Design:** Optimized for mobile, tablet, and desktop devices.

## Technology Stack

### Frontend
- Next.js (App Router)
- JavaScript
- Tailwind CSS
- shadcn/ui

### Authentication
- Better Auth
- MongoDB Adapter
- JWT

### Backend
- Node.js
- Express.js
- JavaScript
- MongoDB

## Installation & Setup

### 1. Clone the Client Repository

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
cd client
npm install
```

### 2. Clone the Server Repository

```bash
git clone YOUR_SERVER_REPOSITORY_URL
cd server
npm install
```

### 3. Environment Variables

Create `.env.local` in the client directory:

```env
BETTER_AUTH_SECRET=your_secret
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=your_mongodb_connection_string
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Create `.env` in the server directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000
```

Never commit environment files or expose secret credentials.

### 4. Run the Development Servers

Client:

```bash
npm run dev
```

Server:

```bash
npm run dev
```

## Core Functionalities

| Functionality | Description |
|---|---|
| Authentication | Register and login |
| Create Event | Create community service events |
| Upcoming Events | Browse future events |
| Join Event | Participate in events |
| Manage Events | Update and delete own events |
| Joined Events | Track joined events |
| Theme Toggle | Switch between light and dark modes |

## Security

- JWT-based API authentication.
- Protected routes for authenticated users.
- Authorization checks for event ownership.
- Form validation.
- Secure environment variable management.

## Future Improvements

- Event participation statistics.
- Community activity tracking.
- Event reminders and notifications.
- Advanced event filtering and searching.

---

**Built to connect communities and inspire positive social change.**
