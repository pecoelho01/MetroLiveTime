const { getInterruptionSummary } = require("../lib/interruption-summary");
const { handleError, sendJson } = require("../lib/http-response");

module.exports = async function handler(_req, res) {
  try {
    sendJson(res, 200, await getInterruptionSummary(), {
      cacheControl: "public, max-age=60, s-maxage=60, stale-while-revalidate=120",
    });
  } catch (error) {
    handleError(res, error);
  }
};
