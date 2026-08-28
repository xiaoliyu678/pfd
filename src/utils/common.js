/**
 * Copyright (c) 2022 Pablo Ramirez Escudero
 * 
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

/**
 * Filter array values within range
 */
export function quitOutRange(arr, minVal, maxVal) {
  return arr.filter(val => val >= minVal && val <= maxVal);
}

/**
 * Get digit at position n (0 = ones, 1 = tens, 2 = hundreds, etc.)
 */
export function getDigit(number, n) {
  return Math.floor(number / Math.pow(10, n)) % 10;
}

/**
 * Clip angle to [-π, π]
 */
export function clipAnglePi(angle) {
  if (angle > Math.PI) {
    return angle % -Math.PI;
  }
  if (angle < -Math.PI) {
    return angle % Math.PI;
  }
  return angle;
}

/**
 * Clip angle to [-180, 180]
 */
export function clipAngle180(angle) {
  angle = angle % 360;
  if (angle > 180.0) {
    return angle % -180.0;
  }
  return angle;
}

/**
 * Clip angle to [0, 360]
 */
export function clipAngle360(angle) {
  angle = angle % 360;
  if (angle === 0.0) {
    return 360.0;
  }
  return angle;
}

/**
 * Calculate difference between two angles in [-π, π] range
 */
export function diffAnglePi(angle1, angle2) {
  let a1 = angle1;
  while (a1 - angle2 > Math.PI) {
    a1 = a1 - 2.0 * Math.PI;
  }
  while (a1 - angle2 < -Math.PI) {
    a1 = a1 + 2.0 * Math.PI;
  }
  return a1 - angle2;
}

/**
 * Calculate difference between two angles in [-180, 180] range
 */
export function diffAngle180(angle1, angle2) {
  let a1 = angle1;
  while (a1 - angle2 > 180.0) {
    a1 = a1 - 360.0;
  }
  while (a1 - angle2 < -180.0) {
    a1 = a1 + 360.0;
  }
  return a1 - angle2;
}
