
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import * as ipaddr from "ipaddr.js";

function isPublicIPAddress(address: string): boolean {
  try {
    return ipaddr.process(address).range() === "unicast";
  } catch {
    return false;
  }
}

export async function validateProductUrl(value: string): Promise<boolean> {
  try {
    if (
      typeof value !== "string" ||
      value.length === 0 ||
      value.length > 2048
    ) {
      return false;
    }

    const url = new URL(value);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      (url.port && !["80", "443"].includes(url.port))
    ) {
      return false;
    }

    const hostname = url.hostname
      .toLowerCase()
      .replace(/^\[|\]$/g, "")
      .replace(/\.$/, "");

    if (
      !hostname ||
      !hostname.includes(".") ||
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal")
    ) {
      return false;
    }

    const ipVersion = isIP(hostname);

    if (ipVersion !== 0) {
      return isPublicIPAddress(hostname);
    }

    const addresses = await lookup(hostname, {
      all: true,
      verbatim: true,
    });

    if (addresses.length === 0) {
      return false;
    }

    return addresses.every(({ address }) =>
      isPublicIPAddress(address)
    );
  } catch {
    return false;
  }
}
