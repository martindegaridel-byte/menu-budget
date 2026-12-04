// Fonctions partagées (contenu, options).
const FY_DEFAULTS = { channels: [], unlockUntil: 0, unlockMinutes: 20, tasks: [] };

// Extrait un identifiant de chaîne depuis un chemin d'URL (/@nom, /channel/UC...).
function fyIdFromPath(path) {
  const m = path.match(/^\/(?:@([^/?#]+)|channel\/([^/?#]+)|c\/([^/?#]+)|user\/([^/?#]+))/);
  if (!m) return null;
  const raw = m[1] || m[2] || m[3] || m[4];
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

// Accepte « @nom », « nom », un lien YouTube ou un identifiant UC...
function fyParseChannel(input) {
  const s = String(input || "").trim();
  if (!s) return null;
  if (/youtube\.com\//i.test(s)) {
    try {
      return fyIdFromPath(new URL(/^https?:/i.test(s) ? s : "https://" + s).pathname);
    } catch {
      return null;
    }
  }
  const id = s.replace(/^@/, "").trim();
  return /^[^\s/]+$/.test(id) ? id : null;
}

function fyChannelUrl(id) {
  const isId = /^UC[\w-]{22}$/.test(id);
  return "https://www.youtube.com/" + (isId ? "channel/" + id : "@" + encodeURIComponent(id)) + "/streams";
}

function fyIsAllowed(channels, id) {
  if (!id) return false;
  const k = id.toLowerCase();
  return channels.some((c) => c.toLowerCase() === k);
}
