const { getResolvedWaiting, handleError, sendJson } = require("../../lib/metro-api");

module.exports = async function handler(req, res) {
  try {
    const station = String(req.query.station || "").toUpperCase();

    if (station !== "ALL" && !/^[A-Z]{2}$/.test(station)) {
      sendJson(res, 400, { error: "invalid_station" });
      return;
    }

    sendJson(res, 200, await getResolvedWaiting(station), {
      cacheControl: "public, max-age=5, s-maxage=5, stale-while-revalidate=10",
    });
  } catch (error) {
    handleError(res, error);
  }
};
