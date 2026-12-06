const unit50 = {
  id: "unit-5-0",
  unitId: "unit-5",
  title: "Food Delivery System",
  difficulty: "Advanced",
  estimatedMinutes: 45,
  keywords: ["food delivery", "swiggy", "zomato", "geohash", "dispatch", "eta", "tracking", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: Food Delivery System",
    "Geospatial search, order workflow & live courier tracking"
  ],

  sections: {
    introduction: {
      summary:
        "Designing a hyper-local **Food Delivery Platform** (like Swiggy or Zomato) brings together three distinct real-world distributed problems under tight real-time deadlines: **fast geospatial discovery** (*'Which restaurants within 5 km deliver biryani in 30 mins?'*), **transactional checkout + restaurant prep acceptance** (*never lose or double-charge an order*), and **live rider GPS tracking at scale** (*tens of thousands of couriers pinging coordinates every 4 seconds*).",
      learningObjectives: [
        "Decompose Food Delivery HLD into Restaurant Discovery, Cart/Order Checkout, Dispatch Matcher, and Live Location Tracking pipelines.",
        "Apply **Geohash / Redis Geo** indexing cleanly for hyper-local rider & restaurant matching.",
        "Prevent duplicate payments and dropped restaurant events using **Idempotency Keys + Transactional Outbox + Kafka**.",
        "Stream real-time courier locations cleanly over **WebSockets / SSE** without saturating SQL databases."
      ]
    },

    prerequisites: [
      {
        topic: "Caching Strategies, Kafka, Replication/Sharding & WebSockets (unit-3-6, unit-4-2, unit-3-10, unit-3-3)",
        reason: "Food Delivery combines Redis Geo caching, Kafka order event choreography, ACID SQL ledgers, and WebSocket push."
      }
    ],

    whyNeeded: {
      problem:
        "Running `SELECT * FROM drivers WHERE sqrt((lat-x)^2 + (lng-y)^2) < 5` across 200,000 SQL rider rows every 4 seconds destroys database CPU! Worse, if a checkout fails midway between Payment Service and Restaurant Notification, either money vanishes without food reaching the kitchen, or the kitchen cooks food nobody paid for!",
      solution:
        "Index rider coordinates in fast **Redis Geo / Geohash memory**, keep Order + Outbox writes inside **ACID PostgreSQL** guarded by Idempotency Keys, dispatch notifications reliably via **Kafka**, and push live courier map dots over **WebSockets**!"
    },

    analogy: {
      title: "A Smart Dispatch Tower Coordinating Neighborhood Kitchens & Couriers",
      story:
        "Imagine dividing a city into a chessboard grid (**Geohash cells**). Instead of radioing every scooter across the whole city, the tower looks strictly at cells around Koramangala Restaurant `#42` (**Redis Geo**), assigns the nearest idle rider cleanly (**Atomic Lock**), prints a permanent kitchen receipt (**ACID Order + Outbox**), and beams the rider's 4-second GPS breadcrumb straight onto your phone map (**WebSockets**) without bothering the central accounting vault!",
      mapping:
        "**City grid boxes** = Geohash / S2 Cells. **Central ticket vault** = ACID PostgreSQL Orders. **Live scooter radio beacon** = Redis Geo + WebSocket stream."
    },

    simpleExplanation:
      "Think of a Food Delivery architecture as **four cooperating pipelines**:\n\n1. **Browse & Menu Discovery (Read-Heavy):**\nCustomer location (`lat, lng`) maps to city Geohash prefix -> **Elasticsearch + Redis** returns matching open restaurants sorted by ETA & rating in `< 50 ms`; static food photos load directly from Edge **CDN**.\n\n2. **Cart & Order Checkout (Strict Consistency):**\nCart lives quickly in **Redis**; hitting *Place Order* sends an **Idempotency Key** -> `Order Service` starts an **ACID DB Transaction** storing `Order (PENDING_PAYMENT)` + `Outbox` row -> **Payment Service** captures UPI/Card safely -> transitions to `CONFIRMED` and alerts Restaurant Tablet.\n\n3. **Courier Matching & Dispatch (Geo + State Machine):**\nDrivers ping GPS `(driverId, lat, lng)` every `4 sec` via Gateway -> updates ephemeral **Redis Geo (`GEOADD`)** (NO heavy SQL `UPDATE` every 4s! Only archival Kafka trips write historical route logs!). Dispatch queries `GEOSEARCH` within 3 km and locks candidate rider (`OFFERED -> ACCEPTED -> PICKED_UP -> DELIVERED`).\n\n4. **Live Customer Tracking (Real-Time Push):**\nAccepted rider pings route via **Kafka / Redis Pub-Sub -> WebSocket Gateway** pushing smooth map coordinates straight to the customer's tracking screen.",

    formalDefinition:
      "A **Food Delivery System HLD** is a geo-distributed three-sided marketplace (**Customers, Restaurants, Couriers**) combining **Geohash spatial indexing (Redis Geo/Elasticsearch)**, **ACID order/payment ledgers with Outbox choreography (Kafka)**, and **high-frequency ephemeral WebSocket telemetry pipelines**.",

    howItWorks: [
      {
        step: "Step 1 — Hyper-Local Restaurant Discovery (`< 50 ms`)",
        detail: "Client sends `(lat, lng, query)` -> API checks Redis cell cache -> Elasticsearch filters restaurants inside delivery radius & prep ETA, serving menu JSON + CDN images."
      },
      {
        step: "Step 2 — Idempotent Order + Payment + Outbox Commit",
        detail: "Checkout attaches client `idempotency_key` -> Order commits to PostgreSQL + Outbox -> Payment settles -> Restaurant POS receives push notification & confirms prep time."
      },
      {
        step: "Step 3 — Geo-Dispatch Near Restaurant (`Redis GEOSEARCH`)",
        detail: "At optimal prep offset (e.g., 8 min before food ready), Dispatch queries nearby `IDLE` riders via `GEOSEARCH`, scores ETA + batchability, and sends time-bounded offer (`15s` accept lock)."
      },
      {
        step: "Step 4 — 4-Second GPS Ingestion -> Customer Map WebSocket",
        detail: "Courier pings update `GEOADD` in Redis (TTL 30s auto-evicts offline phones) and publish to active `orderId` Pub/Sub channel streaming smoothly to Customer WebSocket."
      }
    ],

    diagrams: [
      {
        title: "Food Delivery System — High-Level Architecture",
        caption: "Separates hot Read/Menu discovery (Redis/Elastic/CDN), ACID Order/Payment ledger, and high-frequency Geo/WebSocket courier telemetry.",
        walkthrough: "Look closely at why courier GPS pings update **Redis Geo + WebSockets** rather than primary Order SQL: high-frequency writes stay fast in RAM while SQL stays clean for money and order transitions!",
        chart: `flowchart TD
    subgraph CLIENTS["Three Marketplace Apps"]
      direction LR
      CA["Customer App\n(HTTPS + WebSocket)"]
      RA["Restaurant Tablet\n(Order POS)"]
      DA["Courier App\n(4s GPS Ping)"]
    end

    subgraph CORE["API Gateway & Core Services"]
      direction LR
      DISC["Discovery & Search\nElasticsearch + Redis + CDN"]
      ORD["Order & Dispatch\nACID SQL + Outbox + Kafka"]
      LOC["Location & Live Track\nRedis Geo + WS Gateway"]
    end

    CA --> DISC
    CA --> ORD
    RA --> ORD
    DA --> LOC
    ORD --> LOC

    classDef c fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef d fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef o fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    classDef l fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class CA,RA,DA c;
    class DISC d;
    class ORD o;
    class LOC l;`
      },
      {
        title: "Order Lifecycle & Rider Dispatch Sequence",
        caption: "Idempotent checkout triggers Payment -> Restaurant confirmation -> Redis Geo rider assignment -> live WebSocket delivery tracking.",
        walkthrough: "Only once Restaurant confirms prep does Dispatch lock a nearby rider; stale/unresponsive offers roll forward cleanly to the next candidate.",
        chart: `sequenceDiagram
    participant U as Customer
    participant O as Order Service (SQL+Kafka)
    participant R as Restaurant POS
    participant D as Dispatch & Redis Geo
    participant C as Courier

    U->>O: POST /orders (idempotency_key)
    O->>R: Push New Order Alert
    R-->>O: Accepted (Prep 15 mins)
    O->>D: Find Nearest Idle Rider (GEOSEARCH 3km)
    D->>C: Send 15s Offer -> Rider Accepts
    C->>U: Live GPS -> Delivered!`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "**Customer:** Search/filter nearby restaurants by cuisine & ETA, manage cart, pay securely (UPI/Card), and track live courier location & order status.",
        "**Restaurant Partner:** Manage menu availability/stock, accept/reject incoming orders with prep ETA, mark `READY_FOR_PICKUP`.",
        "**Delivery Courier:** Toggle `ONLINE/OFFLINE`, send GPS every 4 seconds, accept/decline dispatch offers, confirm pickup & delivery OTP."
      ],
      nonFunctionalRequirements: [
        "**Search Latency:** `p95 < 150 ms` for nearby restaurants feed.",
        "**Checkout Reliability:** Strictly zero duplicate charges or orphaned orders (**ACID + Idempotency**).",
        "**High Ingestion & Availability:** Handle hundreds of thousands of concurrent courier GPS updates smoothly with `99.95%+` uptime across peak lunch/dinner surges (`1–2 PM`, `8–10 PM`)."
      ],
      assumptionsAndScope: [
        "*Illustrative design scale assumption (not live company telemetry):* ~10M total users, ~2M daily orders concentrated ~3x during lunch/dinner rush, ~300k active online riders pinging GPS every `4s`.",
        "Out of scope: complex tax invoicing jurisdiction edge cases and ML recommendation model training."
      ],
      capacityEstimation: [
        "**Order Write Rate (Illustrative Estimate):** `2,000,000 orders / 86,400s ≈ 23 orders/sec average`; `~5x` dinner peak ≈ `~115–150 orders/sec` (easily handled by single/sharded PostgreSQL!).",
        "**Courier GPS Ingestion Rate (True Write Bottleneck!):** `300,000 active riders / 4 sec = 75,000 GPS pings/sec` peak -> why pings write to **Redis Geo** (in RAM) + Kafka historical stream, NOT primary SQL!",
        "**Storage:** `2M orders/day × ~2 KB metadata ≈ 4 GB/day` (~1.5 TB/year cleanly partitionable by month/city); CDN absorbs heavy restaurant dish images."
      ],
      apiDesign: [
        { method: "GET", endpoint: "/v1/restaurants?lat=12.9&lng=77.6&cuisine=biryani", purpose: "Search open restaurants ranked by distance + prep ETA (Elasticsearch + Redis)." },
        { method: "POST", endpoint: "/v1/orders", purpose: "Convert Cart -> ACID Order (`Idempotency-Key` header prevents double orders)." },
        { method: "POST", endpoint: "/v1/couriers/location", purpose: "High-frequency 4s GPS ping ingestion (`lat`, `lng`, `heading`)." },
        { method: "WS", endpoint: "/ws/orders/{orderId}/track", purpose: "Stream live courier coordinates and state updates (`CONFIRMED -> PICKED_UP -> DELIVERED`)." }
      ],
      databaseSchema: [
        { entity: "orders (PostgreSQL)", fields: "order_id PK, user_id, restaurant_id, driver_id, total_paise, status, idempotency_key UK, created_at", notes: "ACID primary source of truth; sharded by `city_id` or `order_id`." },
        { entity: "outbox_events (PostgreSQL)", fields: "event_id PK, aggregate_id, event_type, payload_json, published_at", notes: "Committed atomically alongside `orders` before Kafka publish." },
        { entity: "menus (MongoDB / Document DB)", fields: "_id (restaurant_id), categories[], items[{sku, price, customizable_addons, in_stock}]", notes: "Nested polymorphic food options fit Document DB cleanly." },
        { entity: "courier_live_geo (Redis Geo + Hashes)", fields: "GEOSET city:{id}:idle_drivers (member=driver_id, lon, lat), HASH driver:{id}:meta (ttl=30s)", notes: "In-memory `O(log N)` geospatial lookup with automatic expiry on lost signal." }
      ],
      components: [
        { name: "Restaurant Discovery & ETA Service", responsibility: "Combines Elasticsearch geo-filter + Redis availability flags + light ML prep/drive time ETA." },
        { name: "Order State Machine & Outbox", responsibility: "Orchestrates `CREATED -> PAID -> ACCEPTED -> PICKED_UP -> DELIVERED` idempotently." },
        { name: "Geo Dispatch Engine", responsibility: "Queries Redis Geo for nearby idle couriers and acquires short TTL offer lock so two orders don't ping the same rider." },
        { name: "Location Ingest & WS Push", responsibility: "Absorbs 75k/s GPS pings into Redis + Kafka and fans active trip points to customer WebSockets." }
      ],
      requestFlows: [
        {
          flowName: "Happy Path — Order Placement to Live Tracking",
          steps: [
            "1. User searches nearby open restaurants -> hits Redis geo-cell cache & Elasticsearch.",
            "2. User clicks Checkout with `Idempotency-Key` -> Order commits `PENDING` + Outbox -> Payment captures funds -> status flips `PAID` -> Restaurant POS chimes.",
            "3. Restaurant taps Accept (`15m prep`) -> Dispatch runs `GEOSEARCH` near restaurant -> locks nearest rider via Redis TTL key -> Courier accepts -> WebSocket streams GPS cleanly to Customer!"
          ]
        }
      ],
      scalingStrategy: [
        "Partition geo indexes, WebSockets, Kafka topics, and Order DB shards naturally **by City / Region** (`city_id`) since hyper-local deliveries never cross from Mumbai to Delhi!",
        "Autoscale stateless Discovery, Cart, and WS Gateways horizontally before 1 PM and 8 PM dinner rushes."
      ],
      cachingStrategy: [
        "Cache Restaurant Menus in Redis (`Cache-Aside`, invalidate on Restaurant POS menu edit) and dish photos at Edge **CDN**.",
        "Keep live Rider locations exclusively in **Redis Geo** (30s TTL) + recent historical GPS compressed in S3/Cassandra."
      ],
      failureHandling: [
        "**Courier Drops Offline / Rejects Offer:** Offer lock TTL (15s) expires automatically cleanly, triggering fallback dispatch with expanded radius (`3 km -> 5 km`).",
        "**Restaurant Unresponsive:** Auto-cancel + instant automatic payment refund after 3–5 minute acknowledgement timeout.",
        "**Payment Timeout / Retry:** `Idempotency-Key` guarantees double taps charge strictly once."
      ],
      bottlenecks: [
        "**75,000+ GPS Writes/sec:** Writing 4s GPS pings to PostgreSQL would crush disk IOPS—solved cleanly via **Redis Geo** + Kafka batch ingestion.",
        "**Dinner-Peak Hotspot Restaurants:** Popular biryani chains trigger hot DB rows -> cache restaurant open/menu read traffic in Redis."
      ],
      securityAndReliability: [
        "Encrypt all client/POS/courier links over **HTTPS / WSS (TLS 1.3)** with **OAuth2/OIDC** short-lived JWTs.",
        "Authorize every `/orders/{id}` and `/ws/orders/{id}` subscription strictly (`owner_id == auth_user.id` or `assigned_driver_id == auth_user.id`) to prevent IDOR order snooping."
      ],
      futureImprovements: [
        "Batch/stack two nearby customer orders along the exact same direction onto 1 courier (Order Batching).",
        "Predict prep readiness ML model so riders arrive *right as* food finishes packing (minimizing wait time)."
      ]
    },

    practicalExample: {
      scenario:
        "Simulating **Geohash Grid Proximity Filter & Atomic Rider Offer Lock** cleanly in Python.",
      walkthrough:
        "Notice how `assign_nearest_driver()` scores distance via Haversine and uses an atomic lock set (`locked_drivers`) so two simultaneous restaurant orders never race to dispatch the exact same courier!",
      codeExamples: [
        {
          title: "geo_dispatch_helper.py — Nearest Available Rider With Offer Lock",
          language: "python",
          caption: "Scores candidate riders by distance and atomically locks the chosen courier for an offer window.",
          code: `import math


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    dlat, dlon = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2)
    return 2 * r * math.asin(math.sqrt(a))


def lock_nearest_rider(rest_lat: float, rest_lon: float,
                       idle_riders: dict[str, tuple[float, float]],
                       locked_offers: set[str], radius_km: float = 4.0) -> str | None:
    candidates = []
    for rid, (rlat, rlon) in idle_riders.items():
        if rid in locked_offers:
            continue
        dist = haversine_km(rest_lat, rest_lon, rlat, rlon)
        if dist <= radius_km:
            candidates.append((dist, rid))
    if not candidates:
        return None
    candidates.sort()
    chosen_id = candidates[0][1]
    locked_offers.add(chosen_id)  # In prod: Redis SET offer:driver:{id} NX EX 15
    return chosen_id`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Persist Every 4-Second Courier GPS Ping Directly to Primary SQL",
        problem: "Issuing `UPDATE drivers SET lat=?, lng=?` to PostgreSQL 75,000 times/second destroys primary write throughput and saturates Checkout DB transactions!",
        languageNote: "Route ephemeral GPS updates into Redis Geo in RAM; persist only state transitions + batched route trails to disk.",
        languages: {
          python: {
            badTitle: "Writing 75k GPS Updates/sec Straight Into Order SQL DB",
            badCode: `def on_gps_ping(driver_id, lat, lng):
    # Locks primary SQL rows 75,000 times/sec — kills customer Checkout!
    postgres.execute("UPDATE drivers SET lat=%s, lng=%s WHERE id=%s", (lat, lng, driver_id))`,
            whyBad: "High-churn volatile GPS overwrites saturate SQL WAL logs and lock contention.",
            goodTitle: "Ephemeral Redis Geo + Async Batched Trail",
            goodCode: `def on_gps_ping(city, driver_id, lat, lng):
    redis.geoadd(f"city:{city}:drivers", (lng, lat, driver_id))
    redis.expire(f"driver:{driver_id}:alive", 30)`,
            whyGood: "Sub-ms RAM geo-indexing keeps PostgreSQL strictly dedicated to orders and payments.",
            keyLines: [
              "Always separate volatile ephemeral telemetry from durable financial/order SQL tables."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Swiggy, Zomato, DoorDash & Uber Eats",
        description: "All scale regionally by city (`city_id` isolation), index menus via Search + Redis, guard payments via Idempotent Outbox, and ingest high-frequency rider coordinates via memory/spatial clusters + WebSockets."
      }
    ],

    advantages: [
      "City-based sharding naturally isolates outages (an issue in Delhi never stops orders in Bengaluru).",
      "Redis Geo handles tens of thousands of GPS updates/sec effortlessly."
    ],

    limitations: [
      "ETA predictions remain sensitive to unpredictable city traffic & restaurant prep delays, needing real-time feedback adjustment."
    ],

    tradeOffs: [
      "**Dispatch Delay Timing:** Assigning a rider *too early* leaves them waiting idle at the kitchen; assigning *too late* lets cooked food get cold! Production systems dispatch dynamically using predicted kitchen prep time minus rider travel time (**Just-In-Time Dispatch**)."
    ],

    comparisons: [
      {
        title: "Storage Choices Across Food Delivery Workloads",
        headers: ["Data Type", "Chosen Storage Engine", "Why It Fits Best"],
        rows: [
          ["Orders & Payments", "PostgreSQL / MySQL (**ACID**)", "Zero lost orders, double-charge idempotency, crisp transactional state"],
          ["Restaurant Menus & Add-Ons", "MongoDB (**Document**) + Redis Cache", "Nested customizations (`cheese burst`, `size`) fit JSON documents naturally"],
          ["Live Driver Coordinates", "**Redis Geo** (`GEOADD`/`GEOSEARCH`)", "`O(log N)` proximity lookups @ `75k+` pings/sec cleanly in RAM"],
          ["Search by Dish / Cuisine", "**Elasticsearch**", "Full-text typo-tolerant search + geo-distance scoring"],
          ["Dish Photos & Receipts", "**Object Storage (S3) + CDN**", "Offloads static megabytes away from API servers"]
        ]
      }
    ],

    commonMistakes: [
      "Storing live 4-second driver GPS coordinates inside the primary SQL `orders` DB!",
      "Dispatching 2 nearby orders to the exact same idle driver simultaneously without an atomic lock (`Redis SET NX EX 15`).",
      "Forgetting **City Partitioning**—deliveries are strictly hyper-local, giving clean natural geographic sharding!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Architecture",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why should a Food Delivery System store live courier GPS coordinates in Redis Geo rather than primary PostgreSQL?",
        hint: "Hundreds of thousands of couriers pinging every 4s creates ~75k+ writes/sec that would choke SQL WAL logs and lock Checkout tables, whereas Redis Geo handles spatial writes & proximity searches in sub-ms RAM."
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a Food Delivery System (Swiggy/Zomato): include requirements, capacity estimates, APIs, database choices, architecture diagram, courier dispatch flow, and scaling/failure strategies.",
        hint: "Cover Discovery (Elastic+CDN+Redis), ACID Checkout + Outbox, Redis Geo Just-In-Time dispatch with TTL offer locks, WebSocket live tracking, and city-based partitioning."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How do you avoid sending two simultaneous food orders to the exact same delivery rider?",
          answer:
            "Acquire an atomic short-lived offer lock (e.g., Redis `SET offer:rider:{id} orderId NX EX 15`) when selecting a courier via `GEOSEARCH`; if they decline or time out after 15s, release the lock and fall back to the next nearest courier."
        }
      ],
      fiveMark: `**Food Delivery System — Core Design:**
1. **Discovery Path:** User location hits Edge CDN + Redis cache + Elasticsearch geo-index returning nearby open restaurants in \`<150 ms\`.
2. **Checkout Path:** \`Idempotency-Key\` guards payment capture; PostgreSQL commits \`Order + Outbox\` atomically before Kafka alerts the Restaurant tablet.
3. **Geo-Dispatch & Live Tracking:** Active riders send 4s GPS pings into **Redis Geo** (keeping SQL free!). Just-In-Time Dispatch locks nearest candidate rider cleanly and streams coordinates via Kafka/Pub-Sub -> **WebSockets** straight to the customer map.`,
      tenMark: `**1. Requirements & Bottlenecks:**
Three actors (Customer, Restaurant, Courier) with fast geo-search, strict payment/order reliability, and high-frequency GPS ingestion (\`~75,000 pings/sec\` under illustrative ~300k rider scale).

**2. High-Level Architecture & Storage Selection:**
- **Discovery:** Elasticsearch + Redis Cache + CDN for menus & dish images.
- **Orders & Payments:** City-sharded ACID PostgreSQL (\`orders\`, \`outbox_events\`) + Idempotency Keys.
- **Menus:** Document Store (\`MongoDB\`) for nested food customizations.
- **Live Courier Tracking:** **Redis Geo** + WebSockets (never SQL for 4s pings!).

**3. End-to-End Request Flow:**
Search -> Cart -> Idempotent Checkout + Outbox -> Restaurant accepts & starts prep -> Just-In-Time Dispatch locks nearest idle rider via \`GEOSEARCH\` -> Rider accepts & streams GPS over WebSockets until delivery OTP confirmation.

**4. Scaling & Failure Resilience:**
Shard natively by \`city_id\`, expire silent rider offer locks in 15s for automatic re-dispatch, auto-refund unresponsive restaurants, and shed heavy analytics off critical checkout paths.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Food Delivery HLD: City-sharded! Discovery = Elasticsearch + Redis + CDN; Checkout = ACID SQL + Idempotency + Outbox + Kafka; Live GPS = Redis Geo (`GEOSEARCH` + 15s NX lock) -> WebSockets.",
      keyDefinitions: [
        { term: "Geohash / Redis Geo", definition: "Spatial grid indexing enabling fast proximity queries in RAM (`GEOSEARCH`)." },
        { term: "Just-In-Time Dispatch", definition: "Assigning courier based on predicted kitchen prep minus rider travel time." }
      ],
      keyPoints: [
        "Shard naturally by `city_id` (deliveries are strictly hyper-local).",
        "Never hammer transactional PostgreSQL with 4s ephemeral GPS pings."
      ],
      keyDifferences: [
        "Food Delivery (must wait ~15–20m for Kitchen Prep before pickup) vs Ride Sharing (immediate Driver pickup!)."
      ]
    },

    references: [
      {
        title: "Designing Geo-Distributed Real-Time Marketplaces",
        publisher: "System Design Reference Architecture",
        note: "Industry patterns for Geohash/H3 indexing, Outbox order choreography, and WebSocket tracking."
      }
    ]
  },

  relatedTopics: ["unit-5-1", "unit-5-2", "unit-4-2", "unit-3-6"]
};

export default unit50;
