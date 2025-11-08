const validateMedia = (req, res, next) => {
    const { judul, tahun_rilis, genre } = req.body;
    
    if (!judul || !tahun_rilis || !genre) {
        return res.status(400).json({
            success: false,
            error: 'Data tidak lengkap. Judul, tahun rilis, dan genre harus diisi.'
        });
    }

    // Validate tahun_rilis is a number and within reasonable range
    const year = parseInt(tahun_rilis);
    if (isNaN(year) || year < 1900 || year > 2100) {
        return res.status(400).json({
            success: false,
            error: 'Tahun rilis harus berupa angka antara 1900 dan 2100.'
        });
    }

    // Validate judul length
    if (judul.length < 1 || judul.length > 255) {
        return res.status(400).json({
            success: false,
            error: 'Judul harus memiliki panjang antara 1 dan 255 karakter.'
        });
    }

    // Validate genre length
    if (genre.length < 1 || genre.length > 100) {
        return res.status(400).json({
            success: false,
            error: 'Genre harus memiliki panjang antara 1 dan 100 karakter.'
        });
    }

    next();
};

module.exports = {
    validateMedia
};