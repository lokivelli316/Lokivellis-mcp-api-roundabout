# ROUNDABOUT PACKET CONTRACT v1

## Purpose

Roundabout exists to route traffic where traffic has not been able to get routed yet.

The packet is the traffic envelope. The transport is replaceable.

## Invariants

1. The packet's payload and constraints are not rewritten merely because a route failed.
2. The source and destination seat identities survive rerouting.
3. Route selection follows `NATIVE → BYPASS → WORKAROUND → FALLBACK`.
4. A route marked BLOCKED or DISABLED is not dispatched.
5. MANUAL_SHUTTLE is used only when the packet explicitly permits it.
6. Every dispatch requires a receipt contract.
7. No successful state is inferred from dispatch alone.
8. `SUCCESS_VERIFIED` requires evidence from the selected route.
9. Missing route evidence produces `UNKNOWN` or `HOLD_OPERATOR`, never invented success.
10. Credential fields carry identifiers, not secrets.

## Packet vs receipt

The packet says what must cross and where it must go.

The receipt says what actually happened.

Roundabout must not use the packet itself as proof that execution occurred.

## Reroute rule

A failed route can change:

- transport
- adapter
- execution environment
- carrier

It cannot silently change:

- task intent
- payload semantics
- constraints
- logical destination
- required output
- evidence requirements

**Change the route, not the traffic.**
