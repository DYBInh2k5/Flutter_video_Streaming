const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const authMiddleware = require('../middleware/authMiddleware');

// Get user's playlists (Protected)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { user } = req;

    const result = await pool.query(
      'SELECT * FROM playlists WHERE user_id = $1 ORDER BY created_at DESC',
      [user.id]
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch playlists', error: error.message });
  }
});

// Get playlist with videos (Protected)
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { user } = req;

    const playlistResult = await pool.query(
      'SELECT * FROM playlists WHERE id = $1 AND (user_id = $2 OR is_public = true)',
      [id, user.id]
    );

    if (playlistResult.rows.length === 0) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    const videosResult = await pool.query(
      `SELECT v.* FROM videos v
       INNER JOIN playlist_videos pv ON v.id = pv.video_id
       WHERE pv.playlist_id = $1
       ORDER BY pv.position ASC`,
      [id]
    );

    res.json({
      playlist: playlistResult.rows[0],
      videos: videosResult.rows,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch playlist', error: error.message });
  }
});

// Create playlist (Protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description, is_public } = req.body;
    const { user } = req;

    if (!name) {
      return res.status(400).json({ message: 'Playlist name is required' });
    }

    const result = await pool.query(
      'INSERT INTO playlists (user_id, name, description, is_public) VALUES ($1, $2, $3, $4) RETURNING *',
      [user.id, name, description || '', is_public !== false]
    );

    res.status(201).json({
      message: 'Playlist created successfully',
      playlist: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: 'Playlist creation failed', error: error.message });
  }
});

// Add video to playlist (Protected)
router.post('/:playlistId/videos/:videoId', authMiddleware, async (req, res) => {
  try {
    const { playlistId, videoId } = req.params;
    const { user } = req;

    // Check if user owns the playlist
    const playlistResult = await pool.query('SELECT user_id FROM playlists WHERE id = $1', [
      playlistId,
    ]);
    if (playlistResult.rows.length === 0 || playlistResult.rows[0].user_id !== user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Get max position
    const maxPositionResult = await pool.query(
      'SELECT MAX(position) as max_pos FROM playlist_videos WHERE playlist_id = $1',
      [playlistId]
    );
    const position = (maxPositionResult.rows[0].max_pos || 0) + 1;

    const result = await pool.query(
      'INSERT INTO playlist_videos (playlist_id, video_id, position) VALUES ($1, $2, $3) RETURNING *',
      [playlistId, videoId, position]
    );

    res.status(201).json({
      message: 'Video added to playlist',
      playlistVideo: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add video to playlist', error: error.message });
  }
});

// Remove video from playlist (Protected)
router.delete('/:playlistId/videos/:videoId', authMiddleware, async (req, res) => {
  try {
    const { playlistId, videoId } = req.params;
    const { user } = req;

    // Check if user owns the playlist
    const playlistResult = await pool.query('SELECT user_id FROM playlists WHERE id = $1', [
      playlistId,
    ]);
    if (playlistResult.rows.length === 0 || playlistResult.rows[0].user_id !== user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await pool.query('DELETE FROM playlist_videos WHERE playlist_id = $1 AND video_id = $2', [
      playlistId,
      videoId,
    ]);

    res.json({ message: 'Video removed from playlist' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove video', error: error.message });
  }
});

// Delete playlist (Protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { user } = req;

    // Check if user owns the playlist
    const playlistResult = await pool.query('SELECT user_id FROM playlists WHERE id = $1', [id]);
    if (playlistResult.rows.length === 0 || playlistResult.rows[0].user_id !== user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await pool.query('DELETE FROM playlists WHERE id = $1', [id]);

    res.json({ message: 'Playlist deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Delete failed', error: error.message });
  }
});

module.exports = router;
