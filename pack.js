import {quantize} from "./math.js";

const packingMap = {
  'heading': 1,
  'circle': 2,
};

export function packState(state) {
  const packed = [];

  if (state.features) {
    for (const id of Object.keys(state.features)) {
      const feature = state.features[id];

      if (feature.type === 'heading') {
        packed.push([
          packingMap[feature.type],
          quantize(feature.latLon.lat, 0.0001),
          quantize(feature.latLon.lon, 0.0001),
          quantize(feature.distance, 0.1),
          quantize(feature.angle, 0.1),
        ]);
      }
      else if (feature.type === 'circle') {
        packed.push([
          packingMap[feature.type],
          quantize(feature.latLon.lat, 0.0001),
          quantize(feature.latLon.lon, 0.0001),
          quantize(feature.radius, 0.1),
        ]);
      }
    }
  }

  return packed;
}

export function unpackState(packed) {
  if (!packed) packed = [];

  const state = {features: {}};

  let id = 1;
  for (const packedFeature of packed) {
    if (packedFeature[0] === packingMap.heading) {
      state.features[id] = {
        id: id,
        type: 'heading',
        latLon: {lat: packedFeature[1], lon: packedFeature[2]},
        distance: packedFeature[3],
        angle: packedFeature[4],
      };
    }
    else if (packedFeature[0] === packingMap.circle) {
      state.features[id] = {
        id: id,
        type: 'circle',
        latLon: {lat: packedFeature[1], lon: packedFeature[2]},
        radius: packedFeature[3],
      };
    }

    id++;
  }

  return state;
}
