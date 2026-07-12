const { getElevatorStatus, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(_req, res) {
  try {
    sendJson(res, 200, await getElevatorStatus(), {
      cacheControl: "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
    });
  } catch (error) {
    handleError(res, error);
  }
};
