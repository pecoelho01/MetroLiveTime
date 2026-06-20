const { getElevatorStatus, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(req, res) {
  try {
    sendJson(res, 200, await getElevatorStatus());
  } catch (error) {
    await handleError(res, error);
  }
};
