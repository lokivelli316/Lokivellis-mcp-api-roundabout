const ORDER = Object.freeze({
  NATIVE: 0,
  BYPASS: 1,
  WORKAROUND: 2,
  FALLBACK: 3,
});

const STATE_SCORE = Object.freeze({
  AVAILABLE: 0,
  UNVERIFIED: 1,
  BLOCKED: 99,
  DISABLED: 100,
});

export function orderedCandidates(packet) {
  return [...packet.routing.candidates].sort((a, b) => {
    const classDelta = ORDER[a.class] - ORDER[b.class];
    if (classDelta !== 0) return classDelta;
    return STATE_SCORE[a.state] - STATE_SCORE[b.state];
  });
}

export function selectNextRoute(packet, attemptedRouteIds = []) {
  const attempted = new Set(attemptedRouteIds);
  for (const route of orderedCandidates(packet)) {
    if (attempted.has(route.route_id)) continue;
    if (route.state === "BLOCKED" || route.state === "DISABLED") continue;
    if (route.evidence_class === "MANUAL_SHUTTLE" && !packet.routing.allow_manual_shuttle) continue;
    return route;
  }
  return null;
}

export function routingDecision(packet, attemptedRouteIds = []) {
  const route = selectNextRoute(packet, attemptedRouteIds);
  if (route) return {decision:"DISPATCH", route};
  return {
    decision:"HOLD_OPERATOR",
    reason:"NO_ROUTE_AVAILABLE_WITHIN_PACKET_POLICY"
  };
}
