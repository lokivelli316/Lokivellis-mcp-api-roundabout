# Lokivelli's MCP/API Roundabout

Roundabout routes traffic where traffic has not been able to get routed yet.

The packet keeps its identity, payload, constraints, destination, and receipt contract while the route underneath it changes.

```text
SOURCE
  │
  ▼
ROUNDABOUT PACKET
  │
  ├── NATIVE
  ├── BYPASS
  ├── WORKAROUND
  └── FALLBACK
  │
  ▼
DESTINATION
  │
  ▼
RECEIPT
```

## Governing rule

**Change the route, not the traffic.**

A blocked native path does not authorize Roundabout to rewrite the task, flatten the payload, remove constraints, swap the destination, or claim success without evidence.

## Packet v1

Canonical packet schema:

`schemas/roundabout.packet.v1.schema.json`

The packet carries:

- stable packet / correlation identity
- source and destination seat identities
- exact route intent
- payload
- constraints
- ordered route candidates
- return contract
- receipt contract
- locked execution state vocabulary

## Locked execution states

`REQUESTED`
`FAILED_PREFLIGHT`
`DISPATCHED`
`SUCCESS_VERIFIED`
`FAILED_CONFIRMED`
`UNKNOWN`
`HOLD_OPERATOR`

## Route classes

`NATIVE` → direct supported route.

`BYPASS` → another authorized route that removes the blocked path from execution.

`WORKAROUND` → alternate carrier that accepts the limitation and routes around it.

`FALLBACK` → last available supported route, including attended/manual shuttle when explicitly allowed.

No route class is evidence by itself. Evidence belongs in receipts.

## Current scope

This first commit establishes the packet layer only. It does not claim a dispatcher, transport, adapter, or destination is LIVE yet.
