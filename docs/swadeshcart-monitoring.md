# SwadeshCart Monitoring Board

## Current Epics

### Epic 1: Customer Surface Completion

- Status: done
- Scope:
  - dedicated Curator page
  - dedicated Rewards page
  - product navigation cleanup

### Epic 2: Seller Operations Surface

- Status: done
- Scope:
  - seller queue endpoint
  - seller approval screen
  - seller approve/reject actions

### Epic 3: Documentation and Workflow Capture

- Status: done
- Scope:
  - workflow guide
  - monitoring board
  - implementation summary

## Active Risks

- Linear connector unavailable in this session, so tracking is stored locally for now
- Notion connector unavailable in this session, so documentation is staged in markdown for later sync
- Legacy `agents`, `tasks`, and `stats` route files still exist in backend but are not mounted in the live SwadeshCart API

## Next Recommended Tickets

1. Add end-to-end tests for browse -> add to cart -> checkout.
2. Create a seller detail API and detail page instead of queue-only operations.
3. Add analytics endpoints for Curator usage, conversion by state, and seller approval throughput.
4. Reconnect or remove legacy agent/task route files to reduce product ambiguity.
5. Sync docs and tracker into Notion and Linear once those connectors are available.

## Weekly Review Template

- What shipped this week?
- Which route or flow had the most regressions?
- Which product collection converted best?
- Which seller approvals are blocked and why?
- What is the single highest-leverage task for next week?
