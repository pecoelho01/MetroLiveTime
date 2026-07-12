const { hasValidSession } = require("../lib/admin-auth");
const { getAdminHealth } = require("../lib/admin-health");
const { handleError, sendJson } = require("../lib/http-response");

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "GET") {
      res.setHeader("allow", "GET");
      sendJson(res, 405, { error: "method_not_allowed" });
      return;
    }

    if (!hasValidSession(req)) {
      sendJson(res, 401, { error: "authentication_required" });
      return;
    }

    sendJson(res, 200, await getAdminHealth());
  } catch (error) {
    handleError(res, error);
  }
};
