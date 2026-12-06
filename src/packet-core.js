export const ROUNDABOUT_PACKET_VERSION = "roundabout.packet.v1";

export const EXECUTION_STATUS = Object.freeze([
  "REQUESTED",
  "FAILED_PREFLIGHT",
  "DISPATCHED",
  "SUCCESS_VERIFIED",
  "FAILED_CONFIRMED",
  "UNKNOWN",
  "HOLD_OPERATOR",
]);

export const ROUTE_CLASS = Object.freeze([
  "NATIVE",
  "BYPASS",
  "WORKAROUND",
  "FALLBACK",
]);

export function assertPacket(packet) {
  if (!packet || typeof packet !== "object" || Array.isArray(packet)) throw new Error("Packet must be an object.");
  if (packet.schema_version !== ROUNDABOUT_PACKET_VERSION) throw new Error("Unsupported packet schema.");
  for (const key of [
    "packet_id","correlation_id","created_at","source","destination",
    "route_intent","routing","return_contract","receipt_contract","status"
  ]) {
    if (!(key in packet)) throw new Error(`Missing packet field: ${key}`);
  }
  if (!packet.route_intent?.preserve_semantics) throw new Error("preserve_semantics must remain true.");
  if (!packet.routing?.fail_closed) throw new Error("Roundabout routing must fail closed.");
  if (!Array.isArray(packet.routing?.candidates) || packet.routing.candidates.length === 0) {
    throw new Error("At least one route candidate is required.");
  }
  if (!EXECUTION_STATUS.includes(packet.status)) throw new Error("Invalid packet status.");
  for (const route of packet.routing.candidates) {
    if (!ROUTE_CLASS.includes(route.class)) throw new Error(`Invalid route class: ${route.class}`);
    if (/api[-_ ]?key|authorization|bearer|secret/i.test(JSON.stringify(route.credential_binding || ""))) {
      throw new Error("credential_binding must be a non-secret identifier.");
    }
  }
  return true;
}

export function cloneForReroute(packet, routeId) {
  assertPacket(packet);
  const route = packet.routing.candidates.find((candidate) => candidate.route_id === routeId);
  if (!route) throw new Error(`Unknown route_id: ${routeId}`);
  return {
    ...structuredClone(packet),
    status: "REQUESTED",
    routing: {
      ...structuredClone(packet.routing),
      selected_route_id: routeId
    }
  };
}
