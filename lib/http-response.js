function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(JSON.stringify(body));
}

function handleError(res, error) {
  sendJson(res, error.status || 500, {
    error: "request_failed",
    message: error.message,
    details: error.payload || null,
  });
}

module.exports = {
  handleError,
  sendJson,
};
