import { isIP } from "node:net";
import { HttpError } from "./httpError.js";

const RESERVED_ALIASES = new Set([
  "api",
  "analytics",
  "auth",
  "dashboard",
  "health",
  "login",
  "logout",
  "register",
  "robots-txt",
  "shorten",
  "urls"
]);

export function validateDestinationUrl(value) {
  if (typeof value !== "string" || value.trim().length === 0 || value.length > 2048) {
    throw new HttpError(400, "longUrl must be a non-empty URL no longer than 2048 characters.");
  }

  let candidate = value.trim();
  if (/[\u0000-\u001f\u007f]/.test(candidate)) {
    throw new HttpError(400, "longUrl contains invalid control characters.");
  }

  if (/^\/\//.test(candidate)) {
    candidate = `https:${candidate}`;
  } else if (!/^https?:\/\//i.test(candidate)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(candidate) && !/^localhost:\d+(?:[/?#]|$)/i.test(candidate) && !/^(?:\[[^\]]+\]|\d{1,3}(?:\.\d{1,3}){3}):\d+(?:[/?#]|$)/.test(candidate)) {
      throw new HttpError(400, "longUrl must use HTTP or HTTPS.");
    }
    candidate = `https://${candidate}`;
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new HttpError(400, "longUrl must be a valid absolute HTTP or HTTPS URL.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new HttpError(400, "longUrl must use HTTP or HTTPS.");
  }
  if (!parsed.hostname || parsed.username || parsed.password) {
    throw new HttpError(400, "longUrl must include a hostname and must not contain credentials.");
  }

  return parsed.toString();
}

export function validateCustomAlias(value) {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new HttpError(400, "customAlias must be a string.");
  }

  const alias = value.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(alias)) {
    throw new HttpError(400, "customAlias must be 3-30 characters using letters, numbers, and internal hyphens.");
  }
  if (RESERVED_ALIASES.has(alias)) {
    throw new HttpError(400, "That customAlias is reserved for an application route.");
  }

  return alias;
}

export function isPublicIpAddress(address) {
  return Boolean(isIP(address));
}

export async function validateSafeDestinationUrl(value) {
  return validateDestinationUrl(value);
}
