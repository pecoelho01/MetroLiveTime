const { getWaiting, handleError, sendJson } = require("../../lib/metro-api");

module.exports = async function handler(req, res) {
  try {
    const station = String(req.query.station || "").toUpperCase();

    if (station !== "ALL" && !/^[A-Z]{2}$/.test(station)) {
      sendJson(res, 400, { error: "invalid_station" });
      return;
    }

    sendJson(res, 200, await getWaiting(station.toLowerCase() === "all" ? "all" : station));
  } catch (error) {
    await handleError(res, error);
  }
};
