const { handleError, sendJson } = require("./http-response");
const { getExitAddress, getGeocode, getStationExits } = require("./location");
const { getElevatorStatus, getStatus, getWaiting } = require("./metro-lisboa");

module.exports = {
  getElevatorStatus,
  getExitAddress,
  getGeocode,
  getStatus,
  getStationExits,
  getWaiting,
  handleError,
  sendJson,
};
