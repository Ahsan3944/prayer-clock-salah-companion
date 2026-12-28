export const KAABA_COORDINATES = {
  latitude: 21.422487,
  longitude: 39.826206,
};

export interface QiblaResult {
  bearing: number;
  distanceKm: number;
  distanceMeters: number;
  cardinal: string;
  isNearKaaba: boolean;
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

export function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Calculates great-circle distance in meters using the Haversine formula.
 */
export function calculateDistanceToKaabaMeters(userLat: number, userLng: number): number {
  if (!isValidCoordinate(userLat, userLng)) return 0;
  const R = 6371000;
  const dLat = toRadians(KAABA_COORDINATES.latitude - userLat);
  const dLng = toRadians(KAABA_COORDINATES.longitude - userLng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(userLat)) *
      Math.cos(toRadians(KAABA_COORDINATES.latitude)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - Math.min(1, a)));
  return Math.round(R * c);
}

/**
 * Calculates the great-circle forward azimuth bearing (in degrees, 0 to 360)
 * from a user coordinate to the Kaaba in Makkah.
 */
export function calculateQiblaBearing(userLat: number, userLng: number): number {
  if (!isValidCoordinate(userLat, userLng)) return 0;
  const distMeters = calculateDistanceToKaabaMeters(userLat, userLng);
  if (distMeters < 5) return 0;

  const phi1 = toRadians(userLat);
  const phi2 = toRadians(KAABA_COORDINATES.latitude);
  const deltaLambda = toRadians(KAABA_COORDINATES.longitude - userLng);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  let bearing = toDegrees(Math.atan2(y, x));
  bearing = (bearing + 360) % 360;

  return Math.round(bearing * 10) / 10;
}

/**
 * Calculates great-circle distance between user coordinates and the Kaaba in kilometers.
 */
export function calculateDistanceToKaaba(userLat: number, userLng: number): number {
  return Math.round(calculateDistanceToKaabaMeters(userLat, userLng) / 1000);
}

/**
 * Returns cardinal direction (e.g. "N", "NE", "ENE", etc.) for a given degree bearing.
 */
export function getCardinalDirection(bearing: number): string {
  const cardinals = [
    'N', 'NNE', 'NE', 'ENE',
    'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW',
    'W', 'WNW', 'NW', 'NNW',
  ];
  const normalized = ((bearing % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return cardinals[index];
}

export function getQiblaInfo(userLat: number, userLng: number): QiblaResult {
  const distanceMeters = calculateDistanceToKaabaMeters(userLat, userLng);
  const isNearKaaba = distanceMeters < 50;
  const bearing = isNearKaaba ? 0 : calculateQiblaBearing(userLat, userLng);
  return {
    bearing,
    distanceKm: Math.round(distanceMeters / 1000),
    distanceMeters,
    cardinal: isNearKaaba ? '—' : getCardinalDirection(bearing),
    isNearKaaba,
  };
}
