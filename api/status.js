const { getStatus, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(_req, res) {
  try {
    sendJson(res, 200, await getStatus());
  } catch (error) {
    handleError(res, error);
  }
};
