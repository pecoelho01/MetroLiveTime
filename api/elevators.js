const { getElevatorStatus, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(_req, res) {
  try {
    sendJson(res, 200, await getElevatorStatus());
  } catch (error) {
    handleError(res, error);
  }
};
