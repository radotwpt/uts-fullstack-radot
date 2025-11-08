const db = require('../config/database');

const getAllMedia = async () => {
    const [rows] = await db.query('SELECT * FROM media ORDER BY id_media DESC');
    return rows;
};

const getMediaById = async (id) => {
    const [rows] = await db.query('SELECT * FROM media WHERE id_media = ?', [id]);
    return rows[0];
};

const createMedia = async (mediaData) => {
    const { judul, tahun_rilis, genre } = mediaData;
    const sql = 'INSERT INTO media (judul, tahun_rilis, genre) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [judul, tahun_rilis, genre]);
    return { id_media: result.insertId, ...mediaData };
};

const updateMedia = async (id, mediaData) => {
    const { judul, tahun_rilis, genre } = mediaData;
    const sql = 'UPDATE media SET judul = ?, tahun_rilis = ?, genre = ? WHERE id_media = ?';
    const [result] = await db.query(sql, [judul, tahun_rilis, genre, id]);
    return result.affectedRows > 0;
};

const deleteMedia = async (id) => {
    const [result] = await db.query('DELETE FROM media WHERE id_media = ?', [id]);
    return result.affectedRows > 0;
};

module.exports = {
    getAllMedia,
    getMediaById,
    createMedia,
    updateMedia,
    deleteMedia
};