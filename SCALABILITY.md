# Scalability Notes

## Current Architecture
A monolithic Node.js/Express API with MongoDB, designed with scalability in mind from day one.

---

## Horizontal Scaling

### Stateless API Design
JWT authentication is stateless — no server-side session storage means any instance can handle any request. Run behind a **load balancer** (Nginx, AWS ALB) with zero config changes.

### Database Scaling
- **MongoDB Atlas** auto-shards data across replica sets
- Compound indexes on `(user, status)`, `(user, priority)`, and `(user, createdAt)` keep queries O(log n) as data grows
- Read replicas can offload heavy read traffic from the primary

---

## Microservices Migration Path

When traffic demands it, the codebase is structured to split cleanly:

| Service | Current module | Trigger to split |
|---|---|---|
| Auth Service | `src/controllers/auth.controller.js` | >50k auth requests/min |
| Task Service | `src/controllers/task.controller.js` | Independent scaling needs |
| Admin Service | `src/controllers/admin.controller.js` | Separate team/deployment cadence |
| Notification Service | (future) | Email/push at volume |

Inter-service communication: **gRPC** for sync calls, **RabbitMQ/Kafka** for async events (e.g., `task.created`).

---

## Caching Strategy (Redis)

```
GET /api/v1/tasks → Redis cache (TTL: 30s) → MongoDB fallback
POST/PUT/DELETE → invalidate cache key
```

- Cache key: `tasks:{userId}:{status}:{priority}:{page}`
- Admin stats cached for 60 seconds (expensive aggregation)
- Refresh token store in Redis instead of MongoDB for O(1) lookup at scale

---

## Rate Limiting at Scale
Current in-memory rate limiter works for a single node. At scale:
- Replace with **Redis-backed rate limiting** (`rate-limit-redis`)
- Consistent limits across all API instances

---

## Infrastructure

```
                    ┌─────────────────┐
                    │   CDN / WAF     │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  Load Balancer  │
                    │    (Nginx/ALB)  │
                    └──┬──────────┬──┘
                       │          │
              ┌────────▼─┐    ┌───▼─────┐
              │  API Pod │    │ API Pod │   (auto-scale)
              └────────┬─┘    └───┬─────┘
                       │          │
                    ┌──▼──────────▼──┐
                    │  Redis Cluster  │  ← Sessions, Cache, Rate limits
                    └─────────────────┘
                    ┌─────────────────┐
                    │  MongoDB Atlas  │  ← Replica Set / Sharding
                    └─────────────────┘
```

---

## Observability
- **Winston** structured logs → ship to Datadog/ELK
- `/health` endpoint for liveness/readiness probes in Kubernetes
- Add **OpenTelemetry** traces for distributed tracing across microservices
- Error tracking: **Sentry** integration (add `@sentry/node` middleware)

---

## Security at Scale
- Rotate `JWT_SECRET` with zero-downtime using dual-key verification window
- Refresh token rotation (already implemented) prevents replay attacks
- MongoDB `express-mongo-sanitize` prevents NoSQL injection at every instance
