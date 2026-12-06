import test from "node:test";
import assert from "node:assert/strict";
import { assertPacket, cloneForReroute } from "../src/packet-core.js";
import { routingDecision } from "../src/route-policy.js";

const packet = {
  schema_version: "roundabout.packet.v1",
  packet_id: "pkt-test-001",
  correlation_id: "corr-test-001",
  parent_packet_id: null,
  created_at: "2026-12-06T03:35:00Z",
  source: { seat_id: "source-seat", environment: "CHAT" },
  destination: { seat_id: "meta-seat", environment: "META" },
  route_intent: {
    operation: "deliver packet",
    preserve_semantics: true,
    inspect_before_execute: true
  },
  payload: { exact: "traffic stays traffic" },
  constraints: ["do not rewrite payload"],
  routing: {
    policy: "NATIVE_BYPASS_WORKAROUND_FALLBACK",
    candidates: [
      {
        route_id: "native",
        class: "NATIVE",
        transport: "connector",
        adapter: "direct",
        state: "BLOCKED",
        credential_binding: "",
        evidence_class: "LIVE_ROUTE"
      },
      {
        route_id: "document",
        class: "WORKAROUND",
        transport: "document",
        adapter: "prisonbreaker-document",
        state: "AVAILABLE",
        credential_binding: "",
        evidence_class: "MANUAL_SHUTTLE"
      }
    ],
    allow_manual_shuttle: true,
    fail_closed: true
  },
  return_contract: {
    reply_to: "source-seat",
    artifact_mode: "BOTH",
    include_blockers: true
  },
  receipt_contract: {
    required: true,
    schema: "prisonbreaker.receipt.v1",
    production_evidence_requires_verified_live_route: true
  },
  status: "REQUESTED"
};

test("blocked native route falls through to available workaround", () => {
  assert.equal(assertPacket(packet), true);
  const decision = routingDecision(packet);
  assert.equal(decision.decision, "DISPATCH");
  assert.equal(decision.route.route_id, "document");
});

test("reroute preserves packet identity, payload, constraints and destination", () => {
  const rerouted = cloneForReroute(packet, "document");
  assert.equal(rerouted.packet_id, packet.packet_id);
  assert.equal(rerouted.correlation_id, packet.correlation_id);
  assert.deepEqual(rerouted.payload, packet.payload);
  assert.deepEqual(rerouted.constraints, packet.constraints);
  assert.deepEqual(rerouted.destination, packet.destination);
  assert.equal(rerouted.routing.selected_route_id, "document");
});

test("manual shuttle is held when packet does not permit it", () => {
  const noManual = structuredClone(packet);
  noManual.routing.allow_manual_shuttle = false;
  const decision = routingDecision(noManual);
  assert.equal(decision.decision, "HOLD_OPERATOR");
});

test("no available route fails closed", () => {
  const blocked = structuredClone(packet);
  for (const route of blocked.routing.candidates) route.state = "BLOCKED";
  const decision = routingDecision(blocked);
  assert.equal(decision.decision, "HOLD_OPERATOR");
  assert.equal(decision.reason, "NO_ROUTE_AVAILABLE_WITHIN_PACKET_POLICY");
});
