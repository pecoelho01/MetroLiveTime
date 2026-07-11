const { handleError, sendJson } = require("./http-response");
const { getExitAddress, getGeocode, getStationExits } = require("./location");
const { getElevatorStatus, getResolvedWaiting, getStatus, getWaiting } = require("./metro-lisboa");

module.exports = {
  getElevatorStatus,
  getExitAddress,
  getGeocode,
  getResolvedWaiting,
  getStatus,
  getStationExits,
  getWaiting,
  handleError,
  sendJson,
};
