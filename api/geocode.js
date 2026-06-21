const { getGeocode, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(req, res) {
  try {
    const query = req.query?.q;
    const network = req.query?.network === "porto" ? "porto" : "lisbon";
    sendJson(res, 200, await getGeocode(query, network));
  } catch (error) {
    await handleError(res, error);
  }
};
