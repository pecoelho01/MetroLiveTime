const { getIntervals, handleError, sendJson } = require("../../../lib/metro-api");

const validLines = new Set(["Amarela", "Azul", "Verde", "Vermelha"]);
const validDayTypes = new Set(["S", "F"]);

module.exports = async function handler(req, res) {
  try {
    const line = String(req.query.line || "");
    const dayType = String(req.query.dayType || "").toUpperCase();

    if (!validLines.has(line) || !validDayTypes.has(dayType)) {
      sendJson(res, 400, { error: "invalid_interval_request" });
      return;
    }

    sendJson(res, 200, await getIntervals(line, dayType));
  } catch (error) {
    await handleError(res, error);
  }
};
