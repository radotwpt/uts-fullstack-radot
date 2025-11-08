// Response helper functions
const sendSuccess = (res, data, status = 200) => {
    res.status(status).json({
        success: true,
        data
    });
};

const sendError = (res, message, status = 500) => {
    res.status(status).json({
        success: false,
        error: message
    });
};

const sendValidationError = (res, message) => {
    sendError(res, message, 400);
};

const sendNotFoundError = (res, message) => {
    sendError(res, message, 404);
};

module.exports = {
    sendSuccess,
    sendError,
    sendValidationError,
    sendNotFoundError
};