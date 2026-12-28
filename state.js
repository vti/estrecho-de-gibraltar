function encodeState(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);

  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

function decodeState(encoded) {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  let val = JSON.parse(new TextDecoder().decode(bytes));
  return val;
}

export function getState() {
  try {
    return decodeState(window.location.hash.substring(1));
  } catch {
    return null;
  }
}

export function buildHash(state) {
  return `#${encodeState(state)}`;
}

export function replaceState(state) {
  const hash = buildHash(state);
  if (window.location.hash === hash) return;

  const url = `${window.location.pathname}${window.location.search}${hash}`;
  window.history.replaceState(state, "", url);
}

export function resetState(state) {
  for (const key of Reflect.ownKeys(state)) {
    delete state[key];
  }
}
