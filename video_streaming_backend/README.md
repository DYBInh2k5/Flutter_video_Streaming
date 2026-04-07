# Video Streaming Backend - Express.js API

Express.js backend server for Video Streaming App with Premium Subscription support.

## 🚀 Features

- **User Authentication** (Email/Password + Social Login)
  - Google OAuth
  - Facebook OAuth
  - Apple Sign-In
- **Video Management** (Upload, Update, Delete)
- **Playlist Management** (Create, Manage Videos)
- **Premium Subscription** (Free tier with Stripe integration)
- **Video Streaming** (HLS support with AWS S3)
- **Database** (PostgreSQL with relational schema)

## 📦 Tech Stack

- **Framework**: Express.js (Node.js)
- **Database**: PostgreSQL
- **Storage**: AWS S3
- **Payment**: Stripe
- **Authentication**: JWT + OAuth
- **Media Upload**: Multer

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

Update these critical variables:
- `DB_*` - PostgreSQL connection details
- `JWT_SECRET` - Your secure JWT secret
- `AWS_*` - AWS S3 credentials
- `STRIPE_*` - Stripe API keys
- `GOOGLE_*`, `FACEBOOK_*`, `APPLE_*` - OAuth credentials

### 3. Setup PostgreSQL Database
```sql
-- Create database
CREATE DATABASE video_streaming;
```

The app will auto-create tables on first run.

### 4. Start Development Server
```bash
npm run dev
```

Server runs on `http://localhost:5000`

## 📡 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login with email/password
- `POST /social-login` - Login with OAuth provider

### Videos (`/api/videos`)
- `GET /` - List public videos (paginated)
- `GET /:id` - Get single video (increments views)
- `POST /` - Upload new video (Protected)
- `PUT /:id` - Update video metadata (Protected)
- `DELETE /:id` - Delete video (Protected)

### Playlists (`/api/playlists`)
- `GET /` - Get user's playlists (Protected)
- `GET /:id` - Get playlist with videos
- `POST /` - Create playlist (Protected)
- `POST /:playlistId/videos/:videoId` - Add video to playlist (Protected)
- `DELETE /:playlistId/videos/:videoId` - Remove video (Protected)
- `DELETE /:id` - Delete playlist (Protected)

### Subscriptions (`/api/subscriptions`)
- `GET /user/subscription` - Get user subscription (Protected)
- `POST /create-payment-intent` - Create Stripe payment intent (Protected)
- `POST /confirm-payment` - Confirm payment and activate subscription (Protected)
- `POST /cancel` - Cancel subscription (Protected)

## 🔐 Authentication

All Protected endpoints require Authorization header:
```
Authorization: Bearer <JWT_TOKEN>
```

## 📊 Database Schema

### Users Table
```sql
- id (PK)
- email (unique)
- password (hashed with bcrypt)
- provider (OAuth provider name)
- provider_id
- name
- profile_image
- role (admin, user, moderator)
- subscription_plan (free, monthly, yearly)
- subscription_status
- created_at, updated_at
```

### Videos Table
```sql
- id (PK)
- user_id (FK)
- title, description
- thumbnail_url, video_url
- hls_playlist_url
- duration
- views (auto-increment)
- visibility (public, private, unlisted)
- quality_available
- created_at, updated_at
```

### Playlists Table
```sql
- id (PK)
- user_id (FK)
- name, description
- thumbnail_url
- is_public
- created_at, updated_at
```

### Subscriptions Table
```sql
- id (PK)
- user_id (FK)
- plan (monthly, yearly)
- stripe_subscription_id
- status (active, cancelled, expired)
- price
- start_date, end_date
- created_at, updated_at
```

## 🎬 Video Upload Flow

1. User calls `POST /api/videos` with video file
2. File uploaded to AWS S3
3. Video metadata saved to PostgreSQL
4. Return video object with S3 URL
5. (Future) Trigger HLS conversion job

## 💳 Premium Features

- **Free Tier**: Watch videos with ads, limited quality (480p)
- **Monthly Premium ($9.99)**: No ads, HD quality (1080p), offline download
- **Yearly Premium ($99.99)**: All monthly features + priority support

## 📝 Example Requests

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure123",
    "name": "John Doe"
  }'
```

### Upload Video
```bash
curl -X POST http://localhost:5000/api/videos \
  -H "Authorization: Bearer <TOKEN>" \
  -F "video=@video.mp4" \
  -F "title=My Video" \
  -F "description=Video description"
```

### Create Playlist
```bash
curl -X POST http://localhost:5000/api/playlists \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Favorites",
    "description": "My favorite videos",
    "is_public": true
  }'
```

## 🚀 Deployment

Production deployment checklist:
- [ ] Generate secure JWT_SECRET
- [ ] Setup PostgreSQL on production server
- [ ] Configure AWS S3 bucket with CORS
- [ ] Setup Stripe production keys
- [ ] Configure OAuth redirect URIs
- [ ] Enable HTTPS
- [ ] Setup logging and monitoring
- [ ] Configure database backups
- [ ] Use environment variables for all secrets

## 📚 References

- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [AWS S3 SDK](https://docs.aws.amazon.com/s3/)
- [Stripe API](https://stripe.com/docs/api)
- [JWT Guide](https://jwt.io/)

## 🛠️ Development

### File Structure
```
src/
  config/     - Configuration files (database, AWS, JWT)
  middleware/ - Express middleware (auth, error handling)
  models/     - Database schema definitions
  routes/     - API route handlers
  services/   - Business logic services
server.js     - Main Express application
```

### Add New Feature
1. Add database table to `src/models/schema.js`
2. Create route in `src/routes/`
3. Add middleware if needed in `src/middleware/`
4. Update `.env.example`

---

**Version**: 1.0.0
**Node.js**: 16.x or higher
