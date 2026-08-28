/**
 * Copyright (c) 2022 Pablo Ramirez Escudero
 * 
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

export class AircraftState {
  constructor({
    roll = 0,
    pitch = 0,
    airspeed = 0,
    airspeed_cmd = 0,
    altitude = 0,
    altitude_cmd = 0,
    vspeed = 0,
    heading = 0,
    heading_cmd = 0,
    course = 0
  } = {}) {
    this.roll = roll;
    this.pitch = pitch;
    this.airspeed = airspeed;
    this.airspeed_cmd = airspeed_cmd;
    this.altitude = altitude;
    this.altitude_cmd = altitude_cmd;
    this.vspeed = vspeed;
    this.heading = heading;
    this.heading_cmd = heading_cmd;
    this.course = course;
  }
}
