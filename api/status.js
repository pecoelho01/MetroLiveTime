const { getStatus, handleError, sendJson } = require("../lib/metro-api");

module.exports = async function handler(_req, res) {
  try {
    sendJson(res, 200, await getStatus(), {
      cacheControl: "public, max-age=15, s-maxage=15, stale-while-revalidate=30",
    });
  } catch (error) {
    handleError(res, error);
  }
};
