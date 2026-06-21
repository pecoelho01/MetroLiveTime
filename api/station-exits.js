const { getStationExits, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(req, res) {
  try {
    sendJson(res, 200, await getStationExits(
      req.query?.name,
      req.query?.code,
      req.query?.lat,
      req.query?.lon,
    ));
  } catch (error) {
    await handleError(res, error);
  }
};
