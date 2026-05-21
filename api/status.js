const { getStatus, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(req, res) {
  try {
    sendJson(res, 200, await getStatus());
  } catch (error) {
    await handleError(res, error);
  }
};
