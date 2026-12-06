const unit310 = {
  id: "unit-3-10",
  unitId: "unit-3",
  title: "Replication vs Sharding",
  difficulty: "Intermediate",
  estimatedMinutes: 40,
  keywords: [
    "replication", "sharding", "partitioning", "leader follower",
    "read replica", "quorum", "hotspot", "resharding"
  ],
  syllabusAlignment: [
    "Database scalability architectures",
    "Replication (HA & Read scaling) vs Sharding (Write & Storage scaling)"
  ],

  sections: {
    introduction: {
      summary:
        "Your application starts on one PostgreSQL database server. Two scaling crises hit at different stages of growth:\n\n1. **Read & Reliability Crisis:** 95% of traffic is reads (`SELECT`), overloading 1 CPU—or worse, a disk crash kills your entire app!\n2. **Write & Storage Crisis:** Writes exceed `10,000 inserts/sec` or your table hits `10 TB`—no single SSD/Primary node holds it anymore!\n\nEngineers solve Crisis #1 with **Replication** (multiple *copies* of the same data) and Crisis #2 with **Sharding** (splitting data horizontally across *partitions* of disjoint rows).",
      learningObjectives: [
        "Contrast **Replication** (cloning full data across servers for fault tolerance + read throughput) vs **Sharding** (splitting subsets of rows across servers for write + storage capacity).",
        "Understand **Primary-Replica (Sync vs Async)**, **Replication Lag** ('Read-Your-Own-Writes' bug!), **Multi-Leader**, and **Leaderless Quorum (`W + R > N`)**.",
        "Compare **Range Sharding** vs **Hash/Consistent-Hash Sharding** vs **Directory Sharding**.",
        "Solve real sharding pains: **Hotspot Keys (Celebrity problem)**, **Cross-Shard Joins**, and **Resharding**."
      ]
    },

    prerequisites: [
      {
        topic: "CAP Theorem, ACID vs BASE & Consistent Hashing (unit-3-9, unit-3-8, unit-3-5)",
        reason: "Replication trades sync latency for lag/durability, while Hash Sharding builds directly on Consistent Hashing."
      }
    ],

    whyNeeded: {
      problem:
        "Many beginners confuse Replication and Sharding—thinking adding 5 Read Replicas also increases Write throughput! **False!** Every replica still has to apply 100% of all writes! Only **Sharding** splits writes and disk storage across distinct machines—*at the cost of losing simple single-node SQL joins and ACID transactions!*",
      solution:
        "Combine both thoughtfully: start with **Replication** (1 Primary + Read Replicas for HA & read scaling), and add **Sharding** ONLY when primary write capacity or single-node disk capacity is truly exhausted!"
    },

    analogy: {
      title: "Photocopying a Phonebook vs Splitting It A–M and N–Z Into Two Binders",
      story:
        "- **Replication = 4 Identical Copies of the Complete Library Catalog:** Four students look up numbers simultaneously (**4x Read Scale!**), and if coffee spills on Copy 1, Copies 2–4 keep running (**High Availability!**). *Catch:* Every new phone number added still must be written into **ALL 4 copies** (zero write speedup!).\n- **Sharding = Splitting One Giant Encyclopedia Into Volumes `A–F`, `G–M`, `N–S`, `T–Z`:** Now clerk #1 writes new `A` names while clerk #4 writes new `Z` names concurrently (**4x Write + 4x Storage Scale!**). *Catch:* Finding all people across `A–Z` born in 1999 now means asking all 4 clerks (**Scatter-Gather / Cross-Shard Query**!).",
      mapping:
        "**Identical cloned copies** = Replication (Read & HA). **Disjoint horizontal data slices** = Sharding (Write & Storage)."
    },

    simpleExplanation:
      "Master both techniques cleanly:\n\n### 1. Database Replication (Same Data on N Servers)\n- **Primary-Replica (Master-Slave):** All writes go strictly to **Primary**; Primary streams WAL logs to Replicas, which serve read queries (`SELECT`).\n- **Sync vs Async Replication:** Sync guarantees zero data loss on Primary crash, *but* stalls writes if 1 replica lags; Async writes stay super fast, *but* risk losing recent un-synced commits on failover AND cause **Replication Lag** (User posts a comment -> hits lagging Replica -> doesn't see own comment! Fix: **Read-Your-Own-Writes** by routing user's reads for 5s after write back to Primary!).\n- **Quorum Replication (`W + R > N`, e.g., Dynamo/Cassandra):** Out of `N = 3` replicas, wait for `W = 2` write acks and read from `R = 2` replicas so read quorum and write quorum ALWAYS overlap on at least 1 up-to-date node!\n\n### 2. Database Sharding (Different Rows on M Servers)\nSplits tables horizontally by **Shard Key** (`user_id`, `tenant_id`, `tweet_id`):\n- **Range Sharding:** `user_id 1..1M -> Shard 1`, `1M..2M -> Shard 2`. Great for range scans (`BETWEEN`), risky for hotspots (everyone registers at newest ID -> Shard N melts!).\n- **Hash / Consistent-Hash Sharding:** `ring.getShard(hash(user_id))`. Smooth even write distribution! Weak on cross-shard range scans.\n- **Directory Sharding:** Dedicated lookup service maps `key -> shardId` (flexible, adds lookup hop/SPOF unless cached).\n\n### Hard Sharding Trade-Offs\n- **Cross-Shard Joins fail:** Cannot `JOIN` Shard 1 rows directly with Shard 4 rows cleanly—denormalize co-located entities by keeping `user_id` as the shared shard key.\n- **Celebrity Hotspots:** One mega-celebrity (`user_id = 1`) still hammers 1 shard -> fix by salting key (`1#0..1#9`) for writes or caching aggressively in Redis!",

    formalDefinition:
      "**Replication** maintains redundant copies of identical dataset partitions across multiple nodes for high availability and horizontal read throughput. **Sharding (Horizontal Partitioning)** divides a dataset into disjoint row subsets distributed across independent nodes to scale write throughput and storage beyond single-machine capacity.",

    howItWorks: [
      {
        step: "Step 1 — Scale Reads & Availability With Replication First",
        detail: "Deploy 1 Primary + `K` Async/Semi-Sync Read Replicas across availability zones; promote a replica via Raft/failover manager if Primary crashes."
      },
      {
        step: "Step 2 — Prevent Replication Lag Glitches",
        detail: "Route critical read-after-write flows (`profile edit`, `newly posted order`) to Primary for a short window while serving bulk browsing from Replicas."
      },
      {
        step: "Step 3 — Introduce Sharding Only When Writes / Storage Saturate",
        detail: "Choose a high-cardinality **Shard Key** (`user_id` or `order_id`—never low-cardinality `country`!), place **each shard itself as its own Replicated Pair (Shard + Replica)**, and keep co-queried tables sharing the same shard key!"
      }
    ],

    diagrams: [
      {
        title: "Replication (Cloned Copies) vs Sharding (Disjoint Row Partitions)",
        caption: "Replication clones the same dataset to scale reads and HA; Sharding partitions distinct key ranges/hashes to scale writes and storage.",
        walkthrough: "Look closely: Production platforms combine BOTH—each individual Shard (`A-M`, `N-Z`) has its own Replicas so losing a shard machine never loses data!",
        chart: `flowchart TD
    subgraph REP["Replication (Same Data Cloned -> Scales READS & HA)"]
      direction LR
      PR["Primary (Writes)"] -->|Async/Sync WAL| R1["Replica 1 (Reads)"]
      PR -->|Async/Sync WAL| R2["Replica 2 (Reads)"]
    end

    subgraph SH["Sharding (Split Rows by Shard Key -> Scales WRITES & STORAGE)"]
      direction LR
      RT["Shard Router\nhash(user_id)"] --> S1["Shard A (Users 0..49%)\n+ Own Replica"]
      RT --> S2["Shard B (Users 50..99%)\n+ Own Replica"]
    end

    classDef p fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef r fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef s fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class PR p;
    class R1,R2 r;
    class RT p;
    class S1,S2 s;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing a **Shard Router With Read-Your-Own-Writes Routing** cleanly in C++ and Python.",
      walkthrough:
        "Combines both concepts cleanly: `ShardRouter` picks the shard via `shardKey`, while recent writers stick briefly to Primary before reading Replicas!",
      multiLangExamples: [
        {
          title: "Shard Router + Read-Your-Own-Writes Replica Selector (C++ / Python)",
          description: "Shows routing writes to shard Primary vs routing normal reads to Replica while dodging replication lag for active writers.",
          languageNote:
            "Every sharded database router combines shard key hashing with primary-vs-replica read routing.",
          languages: {
            cpp: {
              title: "shard_and_replica_router.cpp — Safe Partition + Replica Routing",
              code: `#include <functional>
#include <string>
#include <vector>

struct ShardPair {
  std::string primaryHost;
  std::string replicaHost;
};

class DbClusterRouter {
  std::vector<ShardPair> shards; // Production uses Consistent Hashing Vnodes
public:
  explicit DbClusterRouter(std::vector<ShardPair> s) : shards(std::move(s)) {}

  size_t shardFor(const std::string& tenantKey) const {
    return std::hash<std::string>{}(tenantKey) % shards.size();
  }

  // Writes ALWAYS hit shard primary; reads go to primary briefly right after a write
  std::string pickHost(const std::string& tenantKey, bool isWrite, bool recentlyWroteSec) const {
    const auto& shard = shards[shardFor(tenantKey)];
    if (isWrite || recentlyWroteSec) return shard.primaryHost;
    return shard.replicaHost;
  }
};`,
              explanation: "Wait notice `recentlyWroteSec` ensures a user editing their profile immediately reads their own change from Primary instead of seeing stale Replica lag!",
              keyLines: [
                "Each Shard holds BOTH `primaryHost` and `replicaHost` cleanly.",
                "`isWrite || recentlyWroteSec` enforces **Read-Your-Own-Writes** consistency cleanly."
              ]
            },
            python: {
              title: "shard_and_replica_router.py — Shard + Lag-Safe Read Router",
              code: `import hashlib


class DbClusterRouter:
    def __init__(self, shards: list[dict]):
        # Production uses ConsistentHashRing to make resharding smooth
        self.shards = shards

    def shard_idx(self, shard_key: str) -> int:
        digest = int(hashlib.sha256(shard_key.encode()).hexdigest()[:8], 16)
        return digest % len(self.shards)

    def get_target_node(self, shard_key: str, is_write: bool, just_updated: bool) -> str:
        shard = self.shards[self.shard_idx(shard_key)]
        if is_write or just_updated:
            return shard["primary"]  # Avoids stale replica lag after write
        return shard["replica"]`,
              explanation: "Separating shard indexing from Primary/Replica selection models how real distributed database proxies (like Vitess/ProxySQL) route queries.",
              keyLines: [
                "Always combine Sharding WITH per-shard Replication—never run an un-replicated single-copy shard!"
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Bad Low-Cardinality Shard Key vs High-Cardinality Uniform Shard Key",
        problem: "Sharding a global app by `country_code` puts 60% of users onto the `IN` or `US` shard while 150 small country shards sit 99% empty (**Severe Hotspot Skew**!).",
        languageNote: "Pick high-cardinality uniformly distributed keys like `user_id` or `tenant_id` (`Consistent Hash`).",
        languages: {
          python: {
            badTitle: "Skewed Low-Cardinality Shard Key (country_code)",
            badCode: `# 10M India users hit Shard 0 while Shard 3 holds only 5,000 users!
shard = route_by_country(order.country_code)`,
            whyBad: "Leaves 90% of hardware idle while crashing the busiest country shard.",
            goodTitle: "Uniform High-Cardinality Shard Key (hash(user_id))",
            goodCode: `# Spreads writes evenly AND co-locates all orders of one user on the same shard!
shard = consistent_hash_ring.get_node(str(order.user_id))`,
            whyGood: "Even write/disk balance PLUS single-shard `SELECT * FROM orders WHERE user_id = ?` with zero scatter-gather!",
            keyLines: [
              "Good shard keys co-locate common user queries AND spread writes evenly."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Instagram, Shopify & Discord Database Topologies",
        description: "Instagram shards PostgreSQL by `user_id` across logical schema shards; Shopify uses **Vitess / MySQL Shards** grouped by `shop_id`; DynamoDB / Cassandra automatically apply **Consistent Hash Sharding + Quorum Replication (`W + R > N`)** out of the box!"
      }
    ],

    advantages: [
      "**Replication:** Boosts read QPS linearly, isolates analytics queries onto dedicated replicas, prevents total data loss on hardware crash.",
      "**Sharding:** Scales writes, connections, and disk TB horizontally beyond single-server limits; smaller per-shard B-tree indexes fit cleanly in RAM!"
    ],

    limitations: [
      "**Replication:** Does NOT increase write throughput; async replication suffers temporary lag.",
      "**Sharding:** Breaks cross-shard SQL `JOIN`s, `UNIQUE` global email constraints across shards, and simple distributed ACID transactions; resharding & hot shards require careful architecture."
    ],

    tradeOffs: [
      "**Quorum Formula (`W + R > N`):** Tuning `N=3, W=2, R=2` guarantees every read overlaps at least one updated replica (Strong consistency) while surviving 1 dead server. Setting `W=1, R=1` maximizes latency speed at eventual consistency risk."
    ],

    comparisons: [
      {
        title: "Replication vs Sharding — Side-by-Side Comparison",
        headers: ["Dimension", "Replication", "Sharding (Horizontal Partitioning)"],
        rows: [
          ["Data Stored Per Node", "**Full identical copy** of the dataset", "**Disjoint subset** of rows (`A–M` vs `N–Z`)"],
          ["Scales What?", "**Reads + High Availability**", "**Writes + Disk Storage TB + Index RAM**"],
          ["Fixes Single-Node Write Limit?", "**No** — every replica repeats 100% of writes", "**Yes** — writes spread across `M` independent primaries"],
          ["SQL Joins & ACID TXN", "Fully preserved cleanly on Primary", "**Broken across shards** (needs scatter-gather or app join)"],
          ["Key Hazards", "Replication lag, Read-Your-Own-Writes, Split Brain", "Bad shard key hotspots, resharding migration, cross-shard joins"],
          ["Production Relationship", "Step 1 for scaling any production DB", "Step 2 once vertical + read replicas are exhausted; ALWAYS replicate every shard!"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking Replication scales **Write throughput**—more replicas still apply every write, scaling ONLY **Reads** and **HA**!",
      "Deploying Sharding WITHOUT Replicating each shard—if Shard 3 has no replica and its disk dies, 25% of your users' data vanishes forever!",
      "Picking sequential timestamps or `country` as shard keys instead of high-cardinality uniformly hashed IDs (`user_id`)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why does adding Read Replicas fail to scale heavy database writes, and what solves it instead?",
        hint: "Every replica must still execute 100% of all writes to stay in sync; **Sharding** splits write rows across independent primary servers."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Architecture",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain Quorum Replication (`W + R > N`), Replication Lag ('Read-Your-Own-Writes'), and how Range vs Hash Sharding trade off queries vs hotspots.",
        hint: "Cover `N=3, W=2, R=2`, routing recent writers briefly to Primary, Range scans vs Hash balance + Consistent Hashing."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Database Replication and Database Sharding across purpose, architectures (Primary-Replica vs Hash/Range Sharding), pitfalls (lag, hotspots, cross-shard joins), and real scaling roadmap.",
        hint: "Give clear comparison table, show why production combines Sharding + per-shard Replication, and trace shard-key choice cleanly."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Differentiate Replication and Sharding concisely.",
          answer:
            "**Replication** copies the *same* data across multiple servers to scale **Reads** and provide **High Availability**, whereas **Sharding** splits *disjoint* subsets of rows across servers to scale **Writes** and **Storage capacity**."
        }
      ],
      fiveMark: `**Replication vs Sharding Key Mechanics:**
- **Replication (Copies):** Primary accepts all writes and replicates via WAL logs to Read Replicas. Sync guarantees zero data loss at latency cost; Async risks **Replication Lag** (mitigated by routing recent writers' reads to Primary). Quorum \`W + R > N\` guarantees strong read overlap.
- **Sharding (Partitions):** Splits rows across nodes using Range (good for scans, hotspot-prone) or Consistent Hash (uniform write balance). Breaks cross-shard joins and requires careful shard-key selection (\`user_id\`).`,
      tenMark: `**1. Distinct Problems Solved:**
When traffic scales: **Replication** solves read saturation and hardware fault tolerance by cloning data across servers; **Sharding** solves write bottlenecks and multi-terabyte storage ceilings by splitting disjoint rows across independent servers.

**2. Replication Models:**
- **Primary-Replica (Sync / Async):** Scales read QPS cleanly; \`Read-Your-Own-Writes\` avoids replica lag bugs.
- **Leaderless Quorum (\`W + R > N\`):** Ensures read nodes overlap write nodes cleanly.

**3. Sharding Strategies & Challenges:**
- **Range vs Hash / Consistent Hash vs Directory:** Pick high-cardinality keys (\`user_id\`) to avoid hotspot skew while keeping per-user queries single-shard.
- **Challenges:** Cross-shard JOINs fail (use denormalization), global uniqueness requires coordination, and resharding uses Consistent Hashing.

**4. Production Blueprint:**
Scale vertically -> add **Replication** (Primary + Read Replicas) -> add **Sharding** (where each individual shard also has its own Replica!).`
    },

    quickRevision: {
      oneMinuteSummary:
        "Replication = clones identical data (scales Reads + HA; watch Replication Lag & W+R>N quorums). Sharding = splits disjoint rows by Shard Key (scales Writes + TB Storage; breaks cross-shard SQL JOINs & needs high-cardinality keys).",
      keyDefinitions: [
        { term: "Replication", definition: "Maintaining identical redundant copies across servers for reads and fault tolerance." },
        { term: "Sharding", definition: "Horizontal partitioning of disjoint row subsets across separate database servers." },
        { term: "Quorum (W + R > N)", definition: "Guaranteeing write and read replica sets overlap on at least one fresh node." }
      ],
      keyPoints: [
        "Always replicate every individual shard—sharding alone does NOT give fault tolerance!",
        "Avoid low-cardinality shard keys like `country`; prefer `hash(user_id)` or `tenant_id`."
      ],
      keyDifferences: [
        "Copies for Reads & HA (Replication) vs Horizontal Slices for Writes & Storage (Sharding)."
      ]
    },

    references: [
      {
        title: "Designing Data-Intensive Applications",
        publisher: "Martin Kleppmann (O'Reilly)",
        note: "Chapter 5 (Replication & Quorums) and Chapter 6 (Partitioning / Sharding & Hotspots)."
      }
    ]
  },

  relatedTopics: ["unit-3-5", "unit-3-8", "unit-3-9", "unit-5-5"]
};

export default unit310;
