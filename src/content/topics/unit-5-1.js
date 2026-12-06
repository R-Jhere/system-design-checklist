const unit51 = {
  id: "unit-5-1",
  unitId: "unit-5",
  title: "Ride Sharing System",
  difficulty: "Advanced",
  estimatedMinutes: 45,
  keywords: ["ride sharing", "uber", "ola", "quadtree", "geospatial", "location matching", "surge pricing", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: Ride Sharing (Uber / Ola)",
    "Geospatial indexing (Quadtree / Geohash / H3) & real-time trip matching"
  ],

  sections: {
    introduction: {
      summary:
        "How does **Uber** or **Ola** ingest **millions of live cab GPS pings every few seconds**, display moving cars seamlessly around you, calculate transparent **ETA + Dynamic Surge Prices**, and match you reliably to a **single driver** within 3 seconds—with zero risk of two riders booking the exact same cab?!\n\nDesigning a **Ride Sharing System** highlights spatial indexing (**Quadtree / H3 / Geohash**), ultra-fast RAM location ingestion, atomic driver locking, and stateful **Trip State Machines**.",
      learningObjectives: [
        "Compare **Geohash**, **Quadtree**, and **Hexagonal H3** grids for dense city vs sparse highway driver lookup.",
        "Scale **Driver Location Ingestion** (`250k+ GPS pings/sec` illustrative peak) using Sharded RAM Spatial Nodes + WebSockets cleanly.",
        "Solve **Concurrent Match Locking** (`two nearby riders requesting 1 cab`) and **Dynamic Hex Surge Pricing** cleanly."
      ]
    },

    prerequisites: [
      {
        topic: "Food Delivery System & Load Balancing Algorithms (unit-5-0, unit-3-5)",
        reason: "Ride Sharing pushes hyper-local GPS density, immediate matching lock contention, and WebSocket real-time state updates further."
      }
    ],

    whyNeeded: {
      problem:
        "Three critical constraints collide in ride-hailing: (1) naive lat/lng DB queries melt under 250k writes/sec + range scans, (2) rectangular **Geohash boundaries** fail if a driver is 50 meters away just across an adjacent grid box unless you inspect all 8 neighbors, and (3) if Rider A and Rider B tap *Confirm Ride* simultaneously, two phones cannot both win Cab #77!",
      solution:
        "Partition cities into spatial cells (**H3 Hexagons / Dynamic Quadtree / Geohash + 8 neighbors**) inside horizontally sharded in-memory location workers (`Consistent Hashing`), use **atomic lease locks** when offering rides sequentially, and record finalized trips inside **ACID SQL + Kafka**!"
    },

    analogy: {
      title: "Honeycomb Bees & Airport Taxi Stand Queue With Buzzers",
      story:
        "- **Quadtree / H3 Hexagons:** Look at a crowded downtown market vs an empty desert highway. A **Quadtree** automatically splits busy downtown blocks into tiny 100m squares while leaving empty suburbs in giant 10 km squares so no square gets overcrowded! Meanwhile **H3 Hexagons** avoid jagged corner distances across boxes!\n- **Sequential Driver Offer Lock:** Instead of letting 2 passengers grab the same taxi keys, Dispatcher holds the taxi's `LOCKED_10s` badge while buzzing Driver #1—if Driver #1 ignores it, the lock expires and buzzes Driver #2 cleanly!",
      mapping:
        "**Adaptive crowded-zone splitting** = Quadtree / H3 Spatial Grid. **10s exclusive cab dispatch badge** = Atomic Driver Lock (`Redis SET NX`)."
    },

    simpleExplanation:
      "Master these 4 signature pillars of Ride Sharing HLD:\n\n1. **Spatial Indexing: Quadtree vs Geohash vs Uber H3:**\n- **Geohash / Redis Geo:** Turns `(lat, lng)` into a base32 string (`tdr1w`). Shared prefix = nearby! Fast, simple, *must always query target cell + 8 surrounding cells* to cross boundaries cleanly.\n- **Quadtree (Dynamic Density Split):** Recursively splits any box holding `> 500 drivers` into 4 quadrants—adapts automatically from sparse highways to crowded airports! Slightly trickier to update live every 4s without batch buffering.\n- **H3 Hexagonal Grid (Modern Best-in-Class):** Uniform neighbor distance across all 6 adjacent hexagons—great for both **Driver Search** AND smooth **Hexagon Surge Pricing** (`demand / supply` per hex cell!).\n\n2. **High-Throughput Location Pipeline:**\nDrivers hold persistent WebSockets/HTTP pings -> Location Service updates sharded **In-Memory Spatial Grid + Redis (`TTL 15s`)** and streams coordinates async via **Kafka** for ETA ML & fraud/route logs.\n\n3. **Atomic Matching Flow (No Double Cab Assignment!):**\n`Dispatch Service` takes top `K` nearest candidates (sorted by **road-network routing ETA**, NOT straight-line bird-flight distance over a river!), acquires atomic driver lock (`BUSY_OFFER` for 10s), and sends push offer -> Accepted -> locks trip `DRIVER_ASSIGNED` in ACID DB!\n\n4. **Surge Pricing Engine:**\nAggregates `ride_requests` vs `idle_drivers` per **H3 / Geohash zone** every 1 minute in a streaming aggregator -> caches multiplier (`1.4x`, `1.8x`) locked briefly onto the user's quoted `fare_quote_id` (`TTL 3m`) so price doesn't spike mid-click!",

    formalDefinition:
      "A **Ride Sharing System HLD** is a low-latency spatial matching platform integrating **high-frequency GPS location ingestion** into partitioned spatial indexes (**Quadtree / Geohash / H3**), **road-graph ETA routing**, **atomic exclusive driver dispatch locks**, and **transactional trip state + fare settlement**.",

    howItWorks: [
      {
        step: "Step 1 — Driver Telemetry Keeps RAM Spatial Index Fresh",
        detail: "Online cabs stream `(lat, lng, status)` every 3–4 seconds via WebSocket/UDP gateway into city-partitioned in-memory spatial clusters."
      },
      {
        step: "Step 2 — Fare Quote Locks Surge Window (`fare_id` TTL 3 min)",
        detail: "Rider enters pickup & drop -> Pricing queries road route distance + local hex Surge multiplier and issues signed/cached `fare_quote_id`."
      },
      {
        step: "Step 3 — Road-ETA Match + Atomic Sequential Driver Lock",
        detail: "Dispatch fetches nearby `AVAILABLE` drivers inside target cell + neighbors, filters by road ETA (via routing engine/OSRM), locks top driver via `SET NX EX 10`, and offers ride cleanly."
      },
      {
        step: "Step 4 — Trip Lifecycle State Transitions (`ACID DB + WS Push`)",
        detail: "`REQUESTED -> DRIVER_ASSIGNED -> ARRIVING -> IN_PROGRESS (OTP verified) -> COMPLETED -> PAID`, emitting Kafka events for safety monitoring & driver payout ledgers."
      }
    ],

    diagrams: [
      {
        title: "Ride Sharing HLD — Telemetry, Spatial Index & Dispatch Flow",
        caption: "Real-time Driver pings feed Spatial Location Clusters (RAM), completely decoupling high-throughput GPS writes from ACID Trip DB.",
        walkthrough: "Look at the separation: WebSocket Gateways handle continuous bidirectional Rider/Driver sync while Spatial Workers power sub-10ms nearby cab lookup and Dispatch manages sequential driver locks.",
        chart: `flowchart TD
    subgraph APPS["Real-Time Mobile Gateways"]
      direction LR
      RA["Rider App\n(WSS)"]
      DA["Driver App\n(WSS + 4s GPS)"]
    end

    subgraph ENGINE["Core Matching & Spatial Platform"]
      direction LR
      LOC["Location & Spatial Index\n(H3 / Quadtree RAM Grid)"]
      DISP["Dispatch + Pricing\n(OSRM ETA + Surge + Lock)"]
      TRIP["Trip & Ledger Service\n(ACID SQL + Kafka)"]
    end

    DA --> LOC
    RA --> DISP
    DISP --> LOC
    DISP --> TRIP
    TRIP --> RA
    TRIP --> DA

    classDef a fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef l fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef d fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef t fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class RA,DA a;
    class LOC l;
    class DISP d;
    class TRIP t;`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "Show live nearby available cabs on rider map smoothly in real time.",
        "Compute upfront fare estimate + dynamic surge + accurate road ETA for pickup & drop.",
        "Match rider cleanly to 1 available driver (`sequential atomic offer`), track pickup -> OTP start -> drop-off, and settle trip billing."
      ],
      nonFunctionalRequirements: [
        "**Dispatch Matching Latency:** Match and assign a cab within `1–3 seconds` once requested.",
        "**Massive Location Write Scale:** Handle hundreds of thousands of concurrent driver pings/sec with sub-50ms spatial visibility.",
        "**Strict Mutual Exclusion:** Never assign 1 driver simultaneously to 2 active rides."
      ],
      assumptionsAndScope: [
        "*Illustrative design scale assumption (not live company metrics):* `20M Daily Active Riders`, `1M Daily Active Drivers`, `10M daily rides (~115 rides/sec avg, ~600 rides/sec rush peak)`."
      ],
      capacityEstimation: [
        "**Driver GPS Ingestion Rate (Illustrative Estimate):** `1,000,000 active drivers` pinging every `4s` -> **`250,000 location writes/sec`**!",
        "**RAM Spatial Storage Footprint:** Each active driver state (`driver_id` + `lat` + `lng` + `geohash` + `timestamp` + `status` ≈ `64 bytes`): `1,000,000 × 64 B ≈ 64 MB` globally! Fits completely in a few sharded RAM nodes!",
        "**Trip Storage:** `10M trips/day × ~1.5 KB` ≈ `15 GB/day` (~5.5 TB/year, cleanly partitioned by `city_id + month`)."
      ],
      apiDesign: [
        { method: "POST", endpoint: "/v1/trips/estimate", purpose: "Return road ETA + Surge-locked `fare_quote_id` (`TTL 180s`)." },
        { method: "POST", endpoint: "/v1/trips/request", purpose: "Create ride request with `Idempotency-Key` + `fare_quote_id` -> starts driver dispatch." },
        { method: "WS", endpoint: "/ws/driver/telemetry", purpose: "Persistent driver WebSocket sending 4s GPS & receiving dispatch offers." },
        { method: "WS", endpoint: "/ws/rider/trip/{tripId}", purpose: "Stream matched driver details, live ETA, and moving map polyline to Rider." }
      ],
      databaseSchema: [
        { entity: "trips (PostgreSQL / CockroachDB)", fields: "trip_id PK, rider_id, driver_id, city_id, fare_paise, surge_mult, status, otp, started_at, ended_at", notes: "Sharded by `city_id`; guarantees single-driver assignment ACID state." },
        { entity: "spatial_driver_grid (RAM / Redis)", fields: "cell_id -> Set<driver_id>, driver_id -> {lat, lng, status, ttl=15s}", notes: "Stores ephemeral coordinates only; dead connections vanish in 15s." },
        { entity: "gps_breadcrumbs (Cassandra / S3)", fields: "PRIMARY KEY ((trip_id), ping_ts)", notes: "Wide-column append log enabling post-trip fare recalculation & safety audits." }
      ],
      components: [
        { name: "Location Ingestion & Spatial Index", responsibility: "Sharded RAM Quadtree/H3/Geohash nodes handling 250k+ GPS updates/sec cleanly." },
        { name: "Road-Network ETA Engine", responsibility: "Uses precomputed contraction hierarchies / OSRM road graph for real driving ETA across bridges/one-ways." },
        { name: "Dispatch Matcher & Lock Manager", responsibility: "Runs atomic Redis/etcd driver lock (`SET NX EX 10`) sequentially down ranked ETA list." },
        { name: "Trip Orchestrator & Billing", responsibility: "Manages trip state transitions and publishes completion to async Payment/Receipt pipelines." }
      ],
      requestFlows: [
        {
          flowName: "Ride Request & Exclusive Cab Matching Flow",
          steps: [
            "1. Rider calls `/estimate` -> Road Graph ETA + Hex Surge caches `fare_quote_id` for 3 mins.",
            "2. Rider taps Confirm Ride (`/request` + `Idempotency-Key`) -> Dispatch queries Location Service for cabs inside local cell + surrounding ring.",
            "3. ETA Engine ranks top 5 nearby cabs by real road driving time; Dispatch acquires atomic 10s lock on Cab #1 and sends WebSocket offer.",
            "4. Cab #1 taps Accept -> Trip transitions `DRIVER_ASSIGNED` in DB, Redis status marks `ON_TRIP`, and both Rider & Driver stream via WebSocket."
          ]
        }
      ],
      scalingStrategy: [
        "Shard all Location Grids, Dispatch Workers, and Trips strictly by **City / Geo-Region (`city_id`)**.",
        "Use **Consistent Hashing** across Location shard servers if one megacity (e.g., Delhi-NCR / NYC) needs multi-node splitting."
      ],
      cachingStrategy: [
        "Entire active driver coordinate map (`~64 MB` for 1M drivers!) stays permanently **in RAM** across Location shards (`15s TTL`).",
        "Cache Surge multipliers per `h3_cell` (`TTL 60s`) for blazing `/estimate` throughput."
      ],
      failureHandling: [
        "**Driver Crashes / Battery Dies Mid-Ride:** WebSocket heartbeat misses -> after 15s, driver disappears from `AVAILABLE` pool; active trips alert Rider Support/Safety and calculate fare up to last verified GPS breadcrumb.",
        "**No Drivers Respond:** Offer timeout expires cleanly in 10s -> Dispatch falls back to Cab #2/#3 or expands radius / suggests temporary higher pickup priority."
      ],
      bottlenecks: [
        "**Stadium / Concert Dismissal Stampede:** 20,000 riders open app simultaneously -> Surge hex caching + Rate Limiting + Load Shedding idle nearby-map broadcasts protect Dispatch!",
        "**Quadtree Read/Write Lock Contention:** Don't mutate live Quadtree pointer structure on every single 4s GPS move—keep flat `driver_id -> cell_id` HashMap updates and only move nodes between buckets if the driver actually crosses into a new cell!"
      ],
      securityAndReliability: [
        "Verify Rider-to-Driver physical handoff with a **4-digit Trip Start OTP**.",
        "Mask personal phone numbers via proxy VoIP call routing and enforce HTTPS/WSS TLS 1.3 everywhere."
      ],
      futureImprovements: [
        "Add **Ride Pooling / Carpooling** detour-bounds optimizer and automated predictive driver repositioning heatmaps before rush hours."
      ]
    },

    practicalExample: {
      scenario:
        "Optimizing a **Cell-Partitioned Driver Grid Index** so frequent 4-second GPS updates remain **O(1)** whenever a driver stays within the same cell.",
      walkthrough:
        "Notice why tracking `driver_cell[driver_id]` avoids scanning whole spatial lists on 90% of GPS updates (`same cell -> O(1) coordinate overwrite`).",
      codeExamples: [
        {
          title: "spatial_cell_index.py — O(1) Incremental Driver Location Updates",
          language: "python",
          caption: "Only updates cell membership sets when a driver actually crosses cell boundaries.",
          code: `from collections import defaultdict


class SpatialGridIndex:
    def __init__(self, cell_deg: float = 0.01):  # ~1.1 km grid cell
        self.cell_deg = cell_deg
        self.cells: dict[tuple[int, int], set[str]] = defaultdict(set)
        self.drivers: dict[str, tuple[float, float, tuple[int, int]]] = {}

    def _cell_id(self, lat: float, lng: float) -> tuple[int, int]:
        return (int(lat // self.cell_deg), int(lng // self.cell_deg))

    def update_driver(self, driver_id: str, lat: float, lng: float) -> None:
        new_cell = self._cell_id(lat, lng)
        if driver_id in self.drivers:
            old_cell = self.drivers[driver_id][2]
            if old_cell != new_cell:
                self.cells[old_cell].discard(driver_id)
                self.cells[new_cell].add(driver_id)
        else:
            self.cells[new_cell].add(driver_id)
        self.drivers[driver_id] = (lat, lng, new_cell)

    def query_nearby(self, lat: float, lng: float) -> list[str]:
        cx, cy = self._cell_id(lat, lng)
        # Always check center + all 8 neighboring grid boxes!
        return [
            d for dx in (-1, 0, 1) for dy in (-1, 0, 1)
            for d in self.cells.get((cx + dx, cy + dy), ())
        ]`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Bird-Flight Distance Matching vs Road-Network ETA Matching",
        problem: "Matching a driver 400m straight across a wide river or divider highway—when the nearest U-turn/bridge requires a 12-minute 6km detour—gives terrible user ETA and high cancellations!",
        languageNote: "Use Geohash/H3 ONLY as a fast coarse spatial filter (`candidate ~20 drivers`), then rank top candidates via actual **Road-Graph ETA**!",
        languages: {
          python: {
            badTitle: "Dispatched Purely by Euclidean Bird-Flight Distance",
            badCode: `# Matches cab across a river with NO bridge nearby -> 18 min wait instead of 2 min!
nearest = min(cabs, key=lambda c: haversine_km(rider_lat, rider_lng, c.lat, c.lng))`,
            whyBad: "Ignores rivers, one-way streets, highways, and real traffic delays.",
            goodTitle: "Coarse Spatial Filter + Road-Graph ETA Ranker",
            goodCode: `candidates = grid.query_nearby(rider_lat, rider_lng)[:20]
best_cab = min(candidates, key=lambda c: road_eta_engine.seconds(c, pickup))`,
            whyGood: "Coarse grid stays fast (`< 2 ms`) while road-graph routing guarantees accurate pickup times.",
            keyLines: [
              "Always pair Spatial Grid candidates with actual Road-Network ETA ranking."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Uber H3 Spatial Architecture & Ring/Dispatch Engine",
        description: "Uber famously open-sourced **H3** (hierarchical hexagonal grid) so surge pricing cells, ETA traffic tiles, and nearby driver lookups avoid rectangular edge corner distortions cleanly across cities."
      }
    ],

    advantages: [
      "Global active fleet locations fit in tiny RAM footprints (`~64 MB` per million drivers!) yielding sub-ms spatial reads.",
      "City isolation contains surge spikes cleanly."
    ],

    limitations: [
      "Precomputed road graphs require rapid continuous edge-weight telemetry updates during traffic jams or road closures."
    ],

    tradeOffs: [
      "**Quadtree vs Geohash/H3:** Quadtree adapts gracefully to huge density disparities (airports vs rural roads) *yet* requires periodic rebalance across writes; Geohash/H3 hashes coordinates in `O(1)` statelessly and solves crowded cities simply via finer resolution suffixes!"
    ],

    comparisons: [
      {
        title: "Geospatial Indexing Options for Ride Sharing",
        headers: ["Index", "Shape & Split Rule", "Update Speed", "Weakness / Catch"],
        rows: [
          ["**Geohash / Redis Geo**", "Fixed rectangular grid (`prefix string`)", "**`O(1)` stateless hash**", "Boundary splits force querying `cell + 8 neighbors`"],
          ["**Quadtree**", "Adaptive 4-way split on point density", "Requires tree traversal/rebalance", "More complex concurrent lock/resharding under 250k/s moves"],
          ["**Uber H3 Hexagon**", "Uniform hexagonal hierarchy", "**`O(1)` resolution index**", "Uniform equidistant 6 neighbors — best for Surge + Dispatch!"]
        ]
      }
    ],

    commonMistakes: [
      "Forgetting to inspect **all 8 surrounding neighbor cells** when searching a Geohash box (missing a cab 10 meters across a grid border!).",
      "Matching strictly on straight-line **Haversine distance** over rivers/highways instead of a 2-stage `Spatial Candidates -> Road-Network ETA` pipeline.",
      "Dispatching offers to 5 drivers simultaneously and hoping *only 1 accepts* (hurts driver UX when 4 angry drivers tap Accept and see 'Already Taken')—always use sequential or strictly locked single offers!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Spatial Indexing",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why must a Geohash proximity search inspect both the rider's grid cell AND its 8 surrounding neighbor cells?",
        hint: "A cab physically 20 meters away can fall across a grid boundary line into an adjacent Geohash prefix; querying center + 8 neighbors guarantees borderless proximity search."
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a Ride Sharing System (Uber/Ola): capacity estimation (`250k+` GPS pings/sec), Quadtree vs Geohash vs H3 comparison, road-ETA dispatch locking, surge pricing, and scaling bottlenecks.",
        hint: "Include RAM footprint math, Sharded Spatial RAM Location workers, OSRM Road ETA ranking, Redis `SET NX EX 10` sequential driver lock, H3 surge zones, and ACID Trip ledger."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Compare Quadtree and Geohash for Ride Sharing location indexing.",
          answer:
            "**Geohash** maps `(lat, lng)` in `O(1)` to fixed grid cells (requiring neighbor checks), whereas a **Quadtree** dynamically splits crowded areas into smaller sub-quadrants so dense cities and sparse highways keep balanced bucket sizes."
        }
      ],
      fiveMark: `**Ride Sharing Core HLD:**
1. **Location Ingestion (\`250k+ writes/sec\`):** Drivers stream GPS over persistent WebSockets into city-sharded **In-Memory Spatial Nodes** (H3/Geohash/Quadtree, ~64 MB/1M cabs!), NOT SQL!
2. **2-Stage Matching:** Spatial cell (+8 neighbors) grabs ~20 nearby idle candidates -> Road-Graph Engine (OSRM) picks fastest **driving ETA** (avoiding river/highway traps!).
3. **Exclusive Dispatch & Trip State:** Atomic Redis lock (\`SET NX EX 10\`) sends exclusive offer to 1 driver cleanly; accepted trips persist in city-sharded ACID SQL + Kafka.`,
      tenMark: `**1. Core Requirements & Scale Challenge:**
Real-time ride-hailing requires low-latency cab matching (\`< 3s\`), zero double cab assignment, surge calculation, and handling \`~250,000+ GPS pings/sec\` under illustrative 1M-driver scale.

**2. Spatial Indexing & RAM Location Plane:**
- Compare **Geohash (+8 neighbors)** vs **Adaptive Quadtree** vs **H3 Hexagons**.
- Active location map (~64 MB in RAM!) updates incrementally via \`driver_id -> cell_id\` in sharded memory/Redis clusters partitioned by \`city_id\`.

**3. End-to-End Matching, Surge & Locking:**
\`/estimate\` locks Surge quote \`fare_quote_id\` per hex cell -> \`/request\` gathers coarse Spatial candidates -> ranks by **Road-Graph ETA** -> acquires exclusive 10s lock per driver sequentially -> commits \`DRIVER_ASSIGNED\` in ACID Trip DB and streams bidirectional tracking via WebSockets.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Ride Sharing HLD: 250k/s driver GPS hits city-sharded RAM Spatial Nodes (H3/Geohash+8 neighbors/Quadtree, ~64 MB/1M cabs!), NOT SQL. Filter candidates spatially -> rank by Road-Network ETA -> exclusive 10s lock per driver -> ACID Trip DB + WSS!",
      keyDefinitions: [
        { term: "Quadtree", definition: "Dynamic spatial tree splitting dense geographic zones into 4 sub-quadrants automatically." },
        { term: "H3 Grid", definition: "Uniform hexagonal spatial hierarchy eliminating rectangular corner-neighbor distance skew." }
      ],
      keyPoints: [
        "Query Geohash center + 8 surrounding cells to eliminate grid-border blind spots.",
        "Use Spatial index for coarse filter (`20` candidates) and Road-Graph ETA for exact pickup ranking."
      ],
      keyDifferences: [
        "Ride Sharing (immediate driver lock + road-ETA + dynamic hex surge) vs Food Delivery (kitchen prep delay + Just-In-Time courier arrival)."
      ]
    },

    references: [
      {
        title: "Uber Engineering Blog: H3 Spatial Index & Marketplace Matching",
        publisher: "Uber Technologies Engineering",
        note: "Public engineering articles covering H3 hexagonal cells, surge zones, and real-time dispatch architecture."
      }
    ]
  },

  relatedTopics: ["unit-5-0", "unit-3-5", "unit-3-10", "unit-5-7"]
};

export default unit51;
