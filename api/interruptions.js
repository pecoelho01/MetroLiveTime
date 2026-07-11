const { getInterruptionSummary } = require("../lib/interruption-summary");
const { handleError, sendJson } = require("../lib/http-response");

module.exports = async function handler(_req, res) {
  try {
    sendJson(res, 200, await getInterruptionSummary());
  } catch (error) {
    handleError(res, error);
  }
};
