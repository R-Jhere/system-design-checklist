const unit31 = {
  id: "unit-3-1",
  unitId: "unit-3",
  title: "Vertical vs Horizontal Scaling",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["vertical scaling", "horizontal scaling", "scale up", "scale out", "stateless", "sticky session"],
  syllabusAlignment: [
    "Scalability fundamentals",
    "Vertical (scale up) vs Horizontal (scale out) scaling"
  ],

  sections: {
    introduction: {
      summary:
        "Your web app works great for 100 users on a single laptop-sized cloud server. Then a viral marketing campaign brings **100,000 concurrent users**—CPU pins at 100% and requests start timing out.\n\nYou have two fundamental ways to expand capacity: **Vertical Scaling (Scale Up)**—buying a bigger, faster machine—or **Horizontal Scaling (Scale Out)**—adding many standard machines working together behind a Load Balancer.",
      learningObjectives: [
        "Distinguish **Vertical Scaling (Scale Up)** from **Horizontal Scaling (Scale Out)** across cost, hardware ceilings, downtime, and fault tolerance.",
        "Understand why **stateless application servers** (externalizing user sessions to Redis rather than local RAM) are mandatory for Horizontal Scaling.",
        "Recognize why relational databases initially scale vertically easily while stateless web servers scale horizontally cleanly."
      ]
    },

    prerequisites: [
      {
        topic: "Monolithic vs N-tier Architecture (unit-3-0)",
        reason: "Separating stateless App Servers (Tier 2) from Stateful DBs (Tier 3) unlocks horizontal scaling."
      }
    ],

    whyNeeded: {
      problem:
        "Every single server eventually hits hardware physics walls (maximum CPU cores, RAM sticks, or NIC bandwidth). Furthermore, if all users depend on ONE giant server, a single motherboard failure or OS reboot takes down 100% of your product!",
      solution:
        "Use **Vertical Scaling** early for simple single-node bottlenecks (especially DBs), and build Tier-2 services **stateless** so **Horizontal Scaling** can add/remove dozens of commodity servers automatically behind a Load Balancer with zero single point of failure."
    },

    analogy: {
      title: "Upgrading a Delivery Scooter Into a Monster Truck vs Hiring 10 Standard Vans",
      story:
        "- **Vertical Scaling (Scale Up):** You keep **one** delivery vehicle and upgrade from a scooter -> pickup truck -> 18-wheeler rig. Navigation stays super simple (one driver, one invoice, zero coordination!), *but* a bridge height limit eventually caps vehicle size, and a flat tire stops ALL deliveries!\n- **Horizontal Scaling (Scale Out):** You hire **10 identical delivery vans** routed by a central dispatcher (**Load Balancer**). You can add 5 more vans during Diwali peak and drop back afterward, and if one van breaks down, the other 9 deliver smoothly—*provided* every van carries identical maps and does not lock customers to one specific van's trunk (**Statelessness**!).",
      mapping:
        "**One bigger truck** = Scale Up (more vCPU/RAM on 1 box). **Fleet of coordinated vans** = Scale Out (more instances behind a Load Balancer)."
    },

    simpleExplanation:
      "Compare the mechanics carefully:\n\n1. **Vertical Scaling (Scale Up):**\n- **How:** Upgrade existing single server from `4 vCPU / 8 GB RAM` -> `64 vCPU / 256 GB RAM / NVMe SSD`.\n- **Pros:** Zero code changes! All calls stay in-memory (`0` network hops), single ACID database requires no sharding or eventual consistency.\n- **Cons:** **Hard hardware ceiling**, non-linear ultra-expensive pricing at high tiers, **downtime** often needed to resize VM hardware, and **Single Point of Failure (SPOF)**.\n\n2. **Horizontal Scaling (Scale Out):**\n- **How:** Run `N` identical copies (`App-1`, `App-2`, ..., `App-N`) behind a Load Balancer.\n- **The Hidden Requirement — Statelessness:** If `App-1` saves user login sessions inside its local RAM dictionary, and the Load Balancer routes the user's *next* request to `App-2`, the user appears logged out! **Solution:** Store sessions/files externally inside shared **Redis** (Tier 3) or signed **JWTs** so *any* server can handle *any* request.\n- **Pros:** Practically infinite capacity, graceful **Zero-Downtime Rolling Deploys**, **High Availability** (1 dead node out of 10 only drops 10% capacity), and **Auto-Scaling** during spikes.\n- **Cons:** Requires Load Balancers, shared Redis/S3 state, and careful DB scaling once writes saturate a single primary database!",

    formalDefinition:
      "**Vertical Scaling (Scaling Up)** increases system capacity by adding hardware resources (CPU, RAM, disk IOPS, NIC) to an existing single node. **Horizontal Scaling (Scaling Out)** increases capacity by adding more independent nodes into a distributed pool coordinated by load balancing and externalized state.",

    howItWorks: [
      {
        step: "Step 1 — Scale Stateless Servers Horizontally Behind a Load Balancer",
        detail: "Deploy N identical app replicas across availability zones; health checks automatically remove dead nodes."
      },
      {
        step: "Step 2 — Externalize Local Server State (Critical Prerequisite!)",
        detail: "Move in-memory user sessions into Redis and uploaded user images into S3/Object Storage so no node owns unique state."
      },
      {
        step: "Step 3 — Scale Reads vs Writes on the Database Layer",
        detail: "Initially scale DB vertically, then add Read Replicas (horizontal read scaling) and Sharding (horizontal write scaling) when single-primary writes saturate."
      }
    ],

    diagrams: [
      {
        title: "Vertical Scaling (1 Giant Node) vs Horizontal Scaling (Stateless Pool + Shared Redis)",
        caption: "Scaling Up boosts one machine's CPU/RAM (hits hardware limit & SPOF); Scaling Out spreads load across stateless nodes sharing external Redis/DB.",
        walkthrough: "Notice why Horizontal Scaling includes `Shared Redis Session`: if Server 1 crashes, Server 2 still reads your session seamlessly with zero data loss!",
        chart: `flowchart TD
    subgraph VERT["Vertical Scaling (Scale Up)"]
      direction LR
      V1["Small Box\n4 vCPU · 8 GB"] -->|Upgrade Hardware| V2["Monster Box\n64 vCPU · 256 GB\n(Single Point of Failure)"]
    end

    subgraph HORZ["Horizontal Scaling (Scale Out)"]
      direction LR
      LB["Load Balancer"] --> S1["App Node 1\n(Stateless)"]
      LB --> S2["App Node 2\n(Stateless)"]
      LB --> S3["App Node 3\n(Stateless)"]
      S1 & S2 & S3 --> RD["Shared Redis Sessions\n+ Primary DB"]
    end

    classDef v fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    classDef l fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef s fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef d fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class V1,V2 v;
    class LB l;
    class S1,S2,S3 s;
    class RD d;`
      }
    ],

    practicalExample: {
      scenario:
        "Fixing a broken **Stateful In-Memory Session App** that logs users out whenever horizontally scaled behind a Load Balancer.",
      walkthrough:
        "Notice why storing sessions in an in-process dictionary fails once 2+ instances run, and how injecting a shared external `SessionStore` (Redis) makes every instance cleanly stateless.",
      multiLangExamples: [
        {
          title: "Making Servers Stateless for Horizontal Scaling (C++ / Python)",
          description: "Shows transforming stateful local-RAM session tracking into stateless shared Redis-style store.",
          languageNote:
            "Every cloud auto-scaler requires stateless servers so instances can spin up or terminate cleanly anytime.",
          languages: {
            cpp: {
              title: "stateless_session.cpp — Externalized Session Interface",
              code: `#include <string>
#include <unordered_map>

// Shared external store interface (e.g., Redis Cluster across all app nodes)
class SharedSessionStore {
public:
  virtual ~SharedSessionStore() = default;
  virtual void set(const std::string& sid, const std::string& user) = 0;
  virtual std::string get(const std::string& sid) const = 0;
};

// Stateless API Handler: ANY node in horizontal fleet serves ANY user seamlessly!
class ProfileHandler {
  SharedSessionStore& redis;
public:
  explicit ProfileHandler(SharedSessionStore& store) : redis(store) {}
  std::string handleProfile(const std::string& sessionCookie) const {
    std::string user = redis.get(sessionCookie);
    return user.empty() ? "401 Unauthorized" : "200 Profile for " + user;
  }
};`,
              explanation: "Because `ProfileHandler` stores zero per-user data inside local RAM, the Load Balancer can route Request 1 to Node A and Request 2 to Node B freely.",
              keyLines: [
                "`SharedSessionStore& redis` moves mutable session state out of local server memory."
              ]
            },
            python: {
              title: "stateless_session.py — Stateless App Fleet With Shared Store",
              code: `class SharedRedisStore:
    def __init__(self, shared_dict: dict):
        self._store = shared_dict  # Simulates central Redis server

    def get_user(self, session_id: str) -> str | None:
        return self._store.get(session_id)


def handle_profile(session_id: str, shared_redis: SharedRedisStore) -> str:
    # Node 1 and Node 2 hold ZERO local user state!
    user = shared_redis.get_user(session_id)
    return f"200 Profile: {user}" if user else "401 Login Required"`,
              explanation: "All server replicas share `SharedRedisStore`, allowing auto-scaling from 2 -> 20 servers transparently.",
              keyLines: [
                "Zero local session memory means shutting down a server node never drops active logins."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Stateful Local RAM vs Externalized Session State",
        problem: "Storing login sessions or uploaded temp files in `localSessions[sid]` forces Sticky Sessions on the Load Balancer—causing uneven load and losing sessions whenever a server restarts!",
        languageNote: "Always keep horizontal app tiers stateless by storing shared state in Redis/DB/S3.",
        languages: {
          cpp: {
            badTitle: "Local Server RAM Sessions (Breaks Horizontal Scaling)",
            badCode: `// Inside Node 1 local memory: Node 2 cannot see these sessions!
static std::unordered_map<std::string, std::string> localSessions;`,
            whyBad: "Load-balancing round robin logs users out on alternating requests; rolling restarts wipe active users.",
            goodTitle: "External Redis Store + Stateless Nodes",
            goodCode: `// Shared Redis reachable by Node 1, Node 2, ..., Node N
redisClient.setEx("sess:" + token, 3600, userJson);`,
            whyGood: "Any healthy server handles any user seamlessly with zero affinity lock-in.",
            keyLines: [
              "Enables true auto-scaling and zero-downtime blue/green deploys."
            ]
          },
          python: {
            badTitle: "In-Memory Dictionary Per Process",
            badCode: `LOCAL_SESSIONS = {}  # Invisible to other Gunicorn workers or VMs!`,
            whyBad: "Fails even across multiple worker processes on the same machine unless shared.",
            goodTitle: "Central Redis / Signed JWT",
            goodCode: `user = redis_client.get(f"sess:{session_id}")`,
            whyGood: "True horizontal scale-out with seamless node replacement.",
            keyLines: [
              "Works identically across multi-worker containers and multi-region VMs."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Cloud Auto-Scaling Groups & Hybrid Strategy",
        description: "Production systems **combine both**: horizontally scale dozens of stateless App/API containers on Kubernetes (`Scale Out`), while vertically beefing up the primary transactional PostgreSQL database until read replicas & sharding become needed (`Scale Up first, then Out`)."
      }
    ],

    advantages: [
      "**Vertical Scaling:** Zero code complexity, keeps single ACID transactions intact, lower network overhead.",
      "**Horizontal Scaling:** Eliminates single point of failure, scales practically infinitely with commodity hardware, supports dynamic auto-scaling."
    ],

    limitations: [
      "**Vertical Scaling:** Hardware physical cap, downtime during upgrades, single point of failure, soaring cost at top tiers.",
      "**Horizontal Scaling:** Demands Load Balancers, stateless services, distributed caching, and complex DB synchronization once databases also scale out."
    ],

    tradeOffs: [
      "**Hybrid Pragmatism:** Vertical scale databases early (simpler & bug-free up to millions of rows on modern NVMe machines); horizontally scale stateless API tiers immediately for HA."
    ],

    comparisons: [
      {
        title: "Vertical Scaling vs Horizontal Scaling Matrix",
        headers: ["Dimension", "Vertical Scaling (Scale Up)", "Horizontal Scaling (Scale Out)"],
        rows: [
          ["Core Action", "Upgrade CPU/RAM/Disk of **1 existing machine**", "Add **more machines** into a cluster pool"],
          ["Hardware Ceiling", "Strict physical motherboard/VM max limit", "Virtually unlimited across racks/zones"],
          ["Single Point of Failure", "**Yes** — 1 machine down = 100% outage", "**No** — remaining nodes absorb traffic seamlessly"],
          ["App Code Changes", "Almost none (works with stateful code)", "Requires **stateless app**, Load Balancer, shared Redis/DB"],
          ["Data Consistency", "Simple single-DB ACID transactions", "Cross-node state needs replication, queues, or sharding"],
          ["Cost Curve", "Exponential cost for mega-machines", "Linear commodity hardware + pay-per-use autoscaling"],
          ["Best Fit For", "Early startups, primary ACID DBs (up to medium scale)", "Stateless web/API tiers, CDNs, read replicas, microservices"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking adding 4 servers behind a Load Balancer automatically works while storing user sessions/cart items inside local server RAM or local disk uploads!",
      "Relying blindly on **Sticky Sessions**—sticky sessions create hot-spot servers (one power user pins traffic to Node 3) and break failover when Node 3 crashes.",
      "Thinking you must choose *either* Vertical *or* Horizontal forever—most systems scale API tiers horizontally cleanly while vertically scaling their primary DB first."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why must application servers be 'stateless' to scale horizontally cleanly?",
        hint: "If user session/cart data lives in local RAM, a subsequent request routed to another server fails unless externalized into Redis/DB/JWT."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Vertical Scaling and Horizontal Scaling across hardware limits, fault tolerance, cost, and code requirements.",
        hint: "Cover SPOF, hardware cap, sticky sessions vs Redis external state, and DB vs API server scaling."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Give one key advantage and one key limitation each of Vertical and Horizontal Scaling.",
          answer:
            "**Vertical** needs zero code changes/distributed coordination, *but* hits a hardware cap and creates a Single Point of Failure. **Horizontal** provides high availability and near-infinite capacity, *but* requires load balancing and stateless services."
        }
      ],
      fiveMark: `**Vertical vs Horizontal Scaling:**
- **Vertical Scaling (Scale Up):** Increases capacity of *one* server (more CPU, RAM, faster NVMe SSD).
  - *Pros:* Simple, no distributed complexity, single ACID DB.
  - *Cons:* Hard physical ceiling, costly mega-VMs, downtime on resize, Single Point of Failure.
- **Horizontal Scaling (Scale Out):** Adds *more machines* behind a Load Balancer.
  - *Pros:* Fault-tolerant (no SPOF), elastic auto-scaling, near-infinite growth.
  - *Cons:* Demands stateless services (sessions moved to Redis, media moved to S3) and distributed DB replication/sharding.`,
      tenMark: `**1. Definitions:**
**Vertical Scaling (Scale Up)** strengthens a single node; **Horizontal Scaling (Scale Out)** expands a fleet of independent nodes behind a Load Balancer.

**2. Deep Comparison & Engineering Implications:**
- **Availability:** 1 vertical node crashing brings down 100% of users; 1 of 10 horizontal nodes failing merely degrades 10% briefly until health checks reroute traffic.
- **Statelessness Requirement:** Horizontal scaling fails if session tokens or uploaded files remain on local node memory/disk. Externalize state to Redis, JWT, and Object Storage (S3), avoiding fragile Sticky Sessions.
- **Database Strategy:** Start databases scaled vertically (simpler ACID joins), then add Read Replicas (horizontal reads) and Partitioning/Sharding (horizontal writes) once vertical limits approach.

**3. Summary Rule:**
Deploy stateless web servers horizontally for availability; scale databases vertically first until real throughput forces distributed complexity.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Vertical = bigger single machine (simple, zero code change, SPOF & hard limit). Horizontal = more machines behind LB (elastic & fault-tolerant, requires statelessness via Redis/DB/S3).",
      keyDefinitions: [
        { term: "Vertical Scaling", definition: "Upgrading CPU/RAM/Storage on an existing single node (Scale Up)." },
        { term: "Horizontal Scaling", definition: "Adding multiple server nodes behind a Load Balancer (Scale Out)." },
        { term: "Stateless Server", definition: "Server keeping zero client session state in local RAM so any node can handle any request." }
      ],
      keyPoints: [
        "Externalize sessions into Redis / JWTs instead of relying on Sticky Sessions.",
        "Horizontal scaling removes single point of failure (SPOF)."
      ],
      keyDifferences: [
        "Bigger Box (Scale Up) vs More Boxes (Scale Out)."
      ]
    },

    references: [
      {
        title: "Designing Data-Intensive Applications",
        publisher: "Martin Kleppmann (O'Reilly)",
        note: "Chapter 1 & 6: Shared-nothing horizontal scaling vs shared-memory vertical hardware limits."
      }
    ]
  },

  relatedTopics: ["unit-3-0", "unit-3-4", "unit-3-5", "unit-3-10"]
};

export default unit31;
