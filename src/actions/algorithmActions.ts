"use server";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const base32 = "0123456789bcdefghjkmnpqrstuvwxyz";

export async function geohash(
  latitude: number,
  longitude: number,
  precision = 9
): Promise<string> {
  if (latitude < -90 || latitude > 90) {
    throw new Error("Invalid latitude. Must be between -90 and 90");
  }
  if (longitude < -180 || longitude > 180) {
    throw new Error("Invalid longitude. Must be between -180 and 180");
  }

  let latRange = [-90, 90];
  let lonRange = [-180, 180];
  let hash = "";
  let isEven = true;
  let bit = 0;
  let ch = 0;

  while (hash.length < precision) {
    const mid = isEven
      ? (lonRange[0] + lonRange[1]) / 2
      : (latRange[0] + latRange[1]) / 2;

    if (isEven) {
      if (longitude > mid) {
        ch |= 1 << (4 - bit);
        lonRange[0] = mid;
      } else {
        lonRange[1] = mid;
      }
    } else {
      if (latitude > mid) {
        ch |= 1 << (4 - bit);
        latRange[0] = mid;
      } else {
        latRange[1] = mid;
      }
    }

    isEven = !isEven;
    if (bit < 4) {
      bit++;
    } else {
      hash += base32[ch];
      bit = 0;
      ch = 0;
    }
  }

  return hash;
}

export async function haversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const toRadians = (angle: number) => (Math.PI / 180) * angle;

  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const rLat1 = toRadians(lat1);
  const rLat2 = toRadians(lat2);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = R * c;
  return distance;
}
const NEIGHBORS = {
  north: {
    even: "p0r21436x8zb9dcf5h7kjnmqesgutwvy",
    odd: "bc01fg45238967deuvhjyznpkmstqrwx",
  },
  south: {
    even: "14365h7k9dcfesgujnmqp0r2twvyx8zb",
    odd: "238967debc01fg45kmstqrwxuvhjyznp",
  },
  east: {
    even: "bc01fg45238967deuvhjyznpkmstqrwx",
    odd: "p0r21436x8zb9dcf5h7kjnmqesgutwvy",
  },
  west: {
    even: "238967debc01fg45kmstqrwxuvhjyznp",
    odd: "14365h7k9dcfesgujnmqp0r2twvyx8zb",
  },
};

const BORDERS = {
  north: {
    even: "prxz",
    odd: "bcfguvyz",
  },
  south: {
    even: "028b",
    odd: "0145hjnp",
  },
  east: {
    even: "bcfguvyz",
    odd: "prxz",
  },
  west: {
    even: "0145hjnp",
    odd: "028b",
  },
};

function adjacent(hash: string, direction: Directions): string {
  if (!hash) return "";

  hash = hash.toLowerCase();
  const lastChar = hash.charAt(hash.length - 1);
  const type = hash.length % 2 === 0 ? "even" : "odd";
  const base = hash.substring(0, hash.length - 1);

  // Check if we're on edge
  if (BORDERS[direction][type].indexOf(lastChar) !== -1) {
    const parent = adjacent(base, direction);
    if (parent) {
      return parent + base32[NEIGHBORS[direction][type].indexOf(lastChar)];
    }
  }

  return base + base32[NEIGHBORS[direction][type].indexOf(lastChar)];
}

export async function getNeighbors(hash: string): Promise<string[]> {
  if (!hash) {
    return [];
  }

  const n = adjacent(hash, "north");
  const s = adjacent(hash, "south");
  const e = adjacent(hash, "east");
  const w = adjacent(hash, "west");

  return [
    n,
    s,
    e,
    w,
    adjacent(n, "east"),
    adjacent(n, "west"),
    adjacent(s, "east"),
    adjacent(s, "west"),
  ];
}

const ALGORITHM = "aes-256-cbc";
const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY || "this-is-a-32-char-key-for-aes256cbc";
const KEY = Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32));

export async function encryptMessage(text: string): Promise<string> {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, "utf8", "base64");
  encrypted += cipher.final("base64");
  return `${iv.toString("hex")}:${encrypted}`;
}

export async function decryptMessage(encryptedText: string): Promise<string> {
  try {
    const [ivHex, encrypted] = encryptedText.split(":");
    if (!ivHex || !encrypted) return "[Corrupted message]";
    const iv = Buffer.from(ivHex, "hex");
    const decipher = createDecipheriv(ALGORITHM, KEY, iv);
    let decrypted = decipher.update(encrypted, "base64", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (error) {
    console.error("Decryption failed:", error);
    return "[Encrypted message]";
  }
}
