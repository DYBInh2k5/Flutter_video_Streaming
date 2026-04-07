const pool = require('../config/database');

// Create Users Table
const createUsersTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255),
      provider VARCHAR(50),
      provider_id VARCHAR(255),
      name VARCHAR(255),
      profile_image TEXT,
      role VARCHAR(50) DEFAULT 'user',
      subscription_plan VARCHAR(50) DEFAULT 'free',
      subscription_status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  try {
    await pool.query(query);
    console.log('Users table created');
  } catch (error) {
    console.log('Users table already exists');
  }
};

// Create Videos Table
const createVideosTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS videos (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      thumbnail_url TEXT,
      video_url TEXT NOT NULL,
      hls_playlist_url TEXT,
      duration INTEGER,
      views INTEGER DEFAULT 0,
      visibility VARCHAR(50) DEFAULT 'public',
      quality_available TEXT DEFAULT '480p,720p,1080p',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  try {
    await pool.query(query);
    console.log('Videos table created');
  } catch (error) {
    console.log('Videos table already exists');
  }
};

// Create Playlists Table
const createPlaylistsTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS playlists (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      thumbnail_url TEXT,
      is_public BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  try {
    await pool.query(query);
    console.log('Playlists table created');
  } catch (error) {
    console.log('Playlists table already exists');
  }
};

// Create Playlist Videos Table
const createPlaylistVideosTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS playlist_videos (
      id SERIAL PRIMARY KEY,
      playlist_id INTEGER REFERENCES playlists(id) ON DELETE CASCADE,
      video_id INTEGER REFERENCES videos(id) ON DELETE CASCADE,
      position INTEGER,
      added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  try {
    await pool.query(query);
    console.log('PlaylistVideos table created');
  } catch (error) {
    console.log('PlaylistVideos table already exists');
  }
};

// Create Subscriptions Table
const createSubscriptionsTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS subscriptions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      plan VARCHAR(50) NOT NULL,
      stripe_subscription_id VARCHAR(255),
      status VARCHAR(50),
      price DECIMAL(10, 2),
      start_date TIMESTAMP,
      end_date TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  try {
    await pool.query(query);
    console.log('Subscriptions table created');
  } catch (error) {
    console.log('Subscriptions table already exists');
  }
};

// Initialize all tables
const initializeTables = async () => {
  try {
    await createUsersTable();
    await createVideosTable();
    await createPlaylistsTable();
    await createPlaylistVideosTable();
    await createSubscriptionsTable();
    console.log('Database tables initialized successfully');
  } catch (error) {
    console.error('Error initializing tables:', error);
  }
};

module.exports = { initializeTables };
