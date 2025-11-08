const express = require('express');
const cors = require('cors');
const { validateMedia } = require('./middleware/validators');
const { sendSuccess, sendError, sendNotFoundError } = require('./utils/response');
const mediaModel = require('./models/mediaModel');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Error handler middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    sendError(res, 'Terjadi kesalahan pada server');
});

// Media Routes
// GET all media
app.get('/api/media', async (req, res) => {
    try {
        const media = await mediaModel.getAllMedia();
        sendSuccess(res, media);
    } catch (error) {
        console.error('Error fetching media:', error);
        sendError(res, 'Gagal mengambil data media');
    }
});

// GET media by ID
app.get('/api/media/:id_media', async (req, res) => {
    try {
        const media = await mediaModel.getMediaById(req.params.id_media);
        if (media) {
            sendSuccess(res, media);
        } else {
            sendNotFoundError(res, `Media dengan ID ${req.params.id_media} tidak ditemukan`);
        }
    } catch (error) {
        console.error(`Error fetching media with id ${req.params.id_media}:`, error);
        sendError(res, 'Gagal mengambil data media');
    }
});

// POST new media
app.post('/api/media', validateMedia, async (req, res) => {
    try {
        const newMedia = await mediaModel.createMedia(req.body);
        sendSuccess(res, newMedia, 201);
    } catch (error) {
        console.error('Error creating media:', error);
        sendError(res, 'Gagal membuat data media baru');
    }
});


// PUT update media
app.put('/api/media/:id_media', validateMedia, async (req, res) => {
    try {
        const { id_media } = req.params;
        const success = await mediaModel.updateMedia(id_media, req.body);
        
        if (success) {
            sendSuccess(res, {
                message: 'Data media berhasil diperbarui',
                updatedMedia: { id_media, ...req.body }
            });
        } else {
            sendNotFoundError(res, `Media dengan ID ${id_media} tidak ditemukan`);
        }
    } catch (error) {
        console.error(`Error updating media with id ${req.params.id_media}:`, error);
        sendError(res, 'Gagal memperbarui data media');
    }
});


// DELETE media
app.delete('/api/media/:id_media', async (req, res) => {
    try {
        const { id_media } = req.params;
        const success = await mediaModel.deleteMedia(id_media);
        
        if (success) {
            sendSuccess(res, {
                message: `Media dengan ID ${id_media} berhasil dihapus`
            });
        } else {
            sendNotFoundError(res, `Media dengan ID ${id_media} tidak ditemukan`);
        }
    } catch (error) {
        console.error(`Error deleting media with id ${req.params.id_media}:`, error);
        sendError(res, 'Gagal menghapus data media');
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server REST API berjalan di http://localhost:${port}`);
});