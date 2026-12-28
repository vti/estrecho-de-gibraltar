export function ddmToDecimal(input) {
  const match = input
    .trim()
    .match(/^([+-])?\s*(\d+(?:\.\d+)?)\s*°\s*(\d+(?:\.\d+)?)\s*['′]?\s*([NSEW])?$/i);

      if (!match) {
        return null;
      }

      const [, sign, degStr, minStr, hemi] = match;
      const degrees = Number(degStr);
      const minutes = Number(minStr);

      let decimal = degrees + minutes / 60;

      const isNegative = sign === "-" || /S|W/i.test(hemi ?? "");
      if (isNegative) {
        decimal = -decimal;
      }

  return decimal;
}

export function toFiniteNumber(value, fallback = null) {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : fallback;
    }
    if (typeof value !== "string" || value.trim() === "") {
        return fallback;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

export function formatAngle(value) {
    if (!value) return '0°';
    return `${toFiniteNumber(value).toFixed(1)}°`;
}

export function formatDistance(value) {
    if (!value) return '0nm';
    return `${value.toFixed(1)}nm`;
}

export function formatDDM(value, degWidth) {
    const abs = Math.abs(value);
    let deg = Math.floor(abs);
    let mins = Number(((abs - deg) * 60).toFixed(1));

    if (mins >= 60) {
        deg += 1;
        mins = 0;
    }

    const degStr = String(deg).padStart(degWidth, '0');
    const minStr = mins.toFixed(1).padStart(4, '0'); // e.g. "05.4" or "12.2"
    return `${degStr}°${minStr}'`;
}

export function formatLatLonDecimal(latLon) {
    const lat = new Number(latLon.lat).toFixed(4);
    const lon = new Number(latLon.lon).toFixed(4);

    return `${lat}, ${lon}`;
}

export function formatLat(lat) {
    const latHem = lat >= 0 ? 'N' : 'S';
    return `${formatDDM(lat, 2)} ${latHem}`;
}

export function formatLon(lon) {
    const lonHem = lon >= 0 ? 'E' : 'W';
    return `${formatDDM(lon, 3)} ${lonHem}`;
}

export function formatLatLon(ll) {
    return `${formatLat(ll.lat)}, ${formatLon(ll.lon)}`;
}
