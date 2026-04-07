const express = require('express');
const router = express.Router();
const multer = require('multer');
const pool = require('../config/database');
const authMiddleware = require('../middleware/authMiddleware');
const s3 = require('../config/aws');

const upload = multer({ storage: multer.memoryStorage() });

// Get all public videos
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const result = await pool.query(
      'SELECT * FROM videos WHERE visibility = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      ['public', limit, offset]
    );

    const countResult = await pool.query('SELECT COUNT(*) FROM videos WHERE visibility = $1', [
      'public',
    ]);

    res.json({
      videos: result.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch videos', error: error.message });
  }
});

// Get video by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('SELECT * FROM videos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Increment views
    await pool.query('UPDATE videos SET views = views + 1 WHERE id = $1', [id]);

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch video', error: error.message });
  }
});

// Upload video (Protected)
router.post('/', authMiddleware, upload.single('video'), async (req, res) => {
  try {
    const { title, description, visibility } = req.body;
    const { user } = req;

    if (!title || !req.file) {
      return res.status(400).json({ message: 'Title and video file are required' });
    }

    // Upload to S3
    const params = {
      Bucket: process.env.AWS_S3_BUCKET,
      Key: `videos/${user.id}/${Date.now()}-${req.file.originalname}`,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    };

    const uploadResult = await s3.upload(params).promise();

    // Save video metadata to database
    const result = await pool.query(
      'INSERT INTO videos (user_id, title, description, video_url, visibility) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [user.id, title, description || '', uploadResult.Location, visibility || 'public']
    );

    res.status(201).json({
      message: 'Video uploaded successfully',
      video: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: 'Video upload failed', error: error.message });
  }
});

// Update video metadata (Protected)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, visibility } = req.body;
    const { user } = req;

    // Check if user owns the video
    const videoResult = await pool.query('SELECT user_id FROM videos WHERE id = $1', [id]);
    if (videoResult.rows.length === 0 || videoResult.rows[0].user_id !== user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const result = await pool.query(
      'UPDATE videos SET title = $1, description = $2, visibility = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [title, description, visibility, id]
    );

    res.json({
      message: 'Video updated successfully',
      video: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: 'Update failed', error: error.message });
  }
});

// Delete video (Protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { user } = req;

    // Check if user owns the video
    const videoResult = await pool.query('SELECT user_id, video_url FROM videos WHERE id = $1', [id]);
    if (videoResult.rows.length === 0 || videoResult.rows[0].user_id !== user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Delete from S3
    const videoUrl = videoResult.rows[0].video_url;
    const key = videoUrl.split('.amazonaws.com/')[1];
    await s3
      .deleteObject({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
      })
      .promise();

    await pool.query('DELETE FROM videos WHERE id = $1', [id]);

    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Delete failed', error: error.message });
  }
});

module.exports = router;
