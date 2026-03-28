import { sha256, stringToBytes } from "viem";

export function hashRequestBody(body: string) {
  return sha256(stringToBytes(body)).slice(2);
}

export function buildAuthMessage({
  method,
  path,
  address,
  timestamp,
  body
}: {
  method: string;
  path: string;
  address: string;
  timestamp: string;
  body: string;
}) {
  return [
    "Agora Authentication",
    `address:${address.toLowerCase()}`,
    `method:${method.toUpperCase()}`,
    `path:${path}`,
    `timestamp:${timestamp}`,
    `body:${hashRequestBody(body)}`
  ].join("\n");
}
