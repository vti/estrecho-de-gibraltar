export function quantize(value, step = 0.01) {
  const rounded = Math.round(value / step) * step;
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  return Number(rounded.toFixed(decimals));
}

export function toRad(deg) { return (deg * Math.PI) / 180; }
export function toDeg(rad) { return (rad * 180) / Math.PI; }

export function projectToSegment(dotPos, startPos, endPos) {
  const dx = endPos.x - startPos.x;
  const dy = endPos.y - startPos.y;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) return null;

  let t = ((dotPos.x - startPos.x) * dx + (dotPos.y - startPos.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));

  return { x: startPos.x + t * dx, y: startPos.y + t * dy, t };
}

export function isOverDot(currentPos, dotPos, hitRadius = 4) {
  const threshold = hitRadius;
  if (Math.hypot(dotPos.x - currentPos.x, dotPos.y - currentPos.y) <= threshold) return true;
  return false;
}

export function isOverCircle(currentPos, startPos, radius, hitRadius = 4) {
  const threshold = hitRadius;
  if (Math.abs(Math.hypot(startPos.x - currentPos.x, startPos.y - currentPos.y) - radius) < threshold) return true;
  return false;
}

export function isOverLine(currentPos, startPos, endPos, hitDistance = 4) {
  const threshold = hitDistance;
  if (pointToSegmentDist(currentPos.x, currentPos.y, startPos.x, startPos.y, endPos.x, endPos.y) <= threshold) return true;
  return false;
}

export function findDotAt(x, y, hitRadius = 4) {
  const threshold = hitRadius;
  for (let i = dots.length - 1; i >= 0; i--) {
    if (Math.hypot(dots[i].x - x, dots[i].y - y) <= threshold) return dots[i];
  }
  return null;
}

export function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
}

export function findLineAt(x, y, hitDistance = 4) {
  const threshold = hitDistance;
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i];
    if (pointToSegmentDist(x, y, l.from.x, l.from.y, l.to.x, l.to.y) <= threshold) return l;
  }
  return null;
}

export function calculateEndPosAtAngle(startPos, length, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const endX = startPos.x + Math.cos(rad) * length;
  const endY = startPos.y + Math.sin(rad) * length;

  return {
    x: endX,
    y: endY,
  };
}

export function getLineAngle(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.hypot(dx, dy) < 8) return;

  return getAngleFromTop(dx, dy);
}

export function getAngleFromTop(dx, dy) {
  const cwRad = (((Math.atan2(dx, -dy)) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return toDeg(cwRad);
}

export function calculateDistance(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function cross2D(ax, ay, bx, by) {
  return ax * by - ay * bx;
}

export function getCircleSegmentIntersection(a, b, center, radius) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const fx = a.x - center.x;
  const fy = a.y - center.y;

  const A = dx * dx + dy * dy;
  if (A === 0) return []; // degenerate segment

  const B = 2 * (fx * dx + fy * dy);
  const C = fx * fx + fy * fy - radius * radius;

  let discriminant = B * B - 4 * A * C;

  if (discriminant < 0) {
    if (Math.abs(discriminant) <= 1e-4) {
      discriminant = 0;
    } else {
      return [];
    }
  }

  const hits = [];
  const sqrtD = Math.sqrt(discriminant);

  for (const t of [(-B - sqrtD) / (2 * A), (-B + sqrtD) / (2 * A)]) {
    if (t >= 0 && t <= 1) {
      hits.push({
        x: a.x + t * dx,
        y: a.y + t * dy,
        t,
      });
    }
  }

  // Deduplicate tangent hits
  if (hits.length === 2 && Math.abs(hits[0].t - hits[1].t) < 1e-4) {
    hits.pop();
  }

  return hits;
}

export function getSegmentIntersection(a, b, c, d, eps = 1e-9) {
  const rX = b.x - a.x;
  const rY = b.y - a.y;
  const sX = d.x - c.x;
  const sY = d.y - c.y;

  const denom = cross2D(rX, rY, sX, sY);
  const qpX = c.x - a.x;
  const qpY = c.y - a.y;

  if (Math.abs(denom) < eps) return null;

  const t = cross2D(qpX, qpY, sX, sY) / denom;
  const u = cross2D(qpX, qpY, rX, rY) / denom;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      x: a.x + t * rX,
      y: a.y + t * rY,
      t,
      u,
    };
  }

  return null;
}

export function findAllCrossings(segments) {
  const hits = [];

  for (let i = 0; i < segments.length; i++) {
    for (let j = i + 1; j < segments.length; j++) {
      const segA = segments[i];
      const segB = segments[j];

      // Optional: skip segments that share an endpoint
      //if (
      //    (segA.a.x === segB.a.x && segA.a.y === segB.a.y) ||
      //    (segA.a.x === segB.b.x && segA.a.y === segB.b.y) ||
      //    (segA.b.x === segB.a.x && segA.b.y === segB.a.y) ||
      //    (segA.b.x === segB.b.x && segA.b.y === segB.b.y)
      //) {
      //    continue;
      //}

      const pt = getSegmentIntersection(segA.a, segA.b, segB.a, segB.b);
      if (pt) {
        hits.push({ i, j, ...pt });
      }
    }
  }

  return hits;
}

export function getQuadrant(value) {
  if (value >= 0 && value <= 90) return 1;
  if (value >= 90 && value <= 180) return 4;
  if (value >= 180 && value <= 270) return 2;
  return 3;
}

export function getTangentPointsFromPoint(point, center, radius) {
  const vx = point.x - center.x;
  const vy = point.y - center.y;
  const distSq = vx * vx + vy * vy;
  const rSq = radius * radius;

  if (distSq <= rSq || radius <= 0) return [];

  const dist = Math.sqrt(distSq);
  const cosA = radius / dist;
  const sinA = Math.sqrt(distSq - rSq) / dist;

  const ux = vx / dist;
  const uy = vy / dist;

  return [
    {
      x: center.x + radius * (ux * cosA - uy * sinA),
      y: center.y + radius * (ux * sinA + uy * cosA),
    },
    {
      x: center.x + radius * (ux * cosA + uy * sinA),
      y: center.y + radius * (-ux * sinA + uy * cosA),
    },
  ];
}
