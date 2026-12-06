const unit36 = {
  id: "unit-3-6",
  unitId: "unit-3",
  title: "Five Caching Strategies",
  difficulty: "Intermediate",
  estimatedMinutes: 40,
  keywords: [
    "caching strategies", "cache aside", "read through", "write through",
    "write back", "write behind", "write around", "redis", "memcached"
  ],
  syllabusAlignment: [
    "Five core caching strategies",
    "Redis vs Memcached in production caching"
  ],

  sections: {
    introduction: {
      summary:
        "Fetching a row from PostgreSQL on disk takes milliseconds and melts under 50,000 requests/second. Reading that same hot user profile from RAM (**Redis** or **Memcached**) takes sub-millisecond time!\n\nYet putting a cache in front of your database immediately raises a crucial synchronization question: **Who loads missed reads, and when do database writes update the cache?** Mastering the **Five Caching Strategies**—alongside when to run **Redis vs Memcached**—is one of the highest-yield topics in System Design.",
      learningObjectives: [
        "Explain all five caching strategies clearly: **Cache-Aside**, **Read-Through**, **Write-Through**, **Write-Back (Write-Behind)**, and **Write-Around**.",
        "Know exact data flow, consistency risks (stale cache / lost writes on crash), and best workload fit for each strategy.",
        "Prevent catastrophic caching failures: **Cache Stampede (Thundering Herd)**, **Cache Penetration**, and **Cache Avalanche**.",
        "Compare **Redis vs Memcached** across threading, data types, persistence (AOF/RDB), clustering, and exact selection criteria."
      ]
    },

    prerequisites: [
      {
        topic: "Latency vs Throughput & Load Balancing Algorithms (unit-3-2, unit-3-5)",
        reason: "Caching cuts read latency dramatically while Consistent Hashing distributes keys cleanly across Redis/Memcached clusters."
      }
    ],

    whyNeeded: {
      problem:
        "If an API writes new prices to PostgreSQL without updating or invalidating Redis, users keep seeing stale old prices (**stale read bug**!). Conversely, buffering bank transactions only inside RAM cache before flushing to disk (**Write-Back**) risks losing real financial records if a cache server loses power!",
      solution:
        "Picking the deliberate read + write strategy (*Cache-Aside + TTL*, *Read/Write-Through*, *Write-Back* for non-critical high-throughput counters, or *Write-Around* for cold logs) keeps speed, durability, and freshness aligned with business requirements."
    },

    analogy: {
      title: "Five Notebook Habits Around a Slow Library Archive",
      story:
        "- **Cache-Aside (Lazy Loading):** You check your desk sticky-notes (**Cache**) first. Not there? *You* walk to the Basement Archive (**DB**), photocopy the book, and stick it on your desk for next time.\n- **Read-Through:** Instead of walking down yourself, you ask a Desk Assistant (**Cache Layer**): if missing, *the assistant* fetches from the archive, caches a copy, and hands it to you.\n- **Write-Through:** Every new memo goes simultaneously onto your desk sticky-note AND gets stamped inside the Archive ledger before moving on (ultra-safe, double work).\n- **Write-Back (Write-Behind):** You scribble notes super fast onto desk scratchpads all afternoon (**RAM only!**) and batch-file them into the Archive every 5 minutes (ultra-fast writes, risky if coffee spills before filing!).\n- **Write-Around:** Giant seasonal receipts you almost never re-read get dropped straight into the Archive, leaving desk space clean for hot items!",
      mapping:
        "**App coordinates DB + Cache** = Cache-Aside. **Cache owns DB sync** = Read-Through / Write-Through. **Async buffered flush** = Write-Back. **Skip cache on write** = Write-Around."
    },

    simpleExplanation:
      "Learn all five strategies clearly as **2 Read Paths** + **3 Write Paths**:\n\n### Read Paths\n1. **Cache-Aside (Lazy Loading — Most Popular With Redis/Memcached!):**\n- App reads Cache. Hit -> return immediately! Miss -> App queries DB, writes result into Cache with a TTL, and returns data.\n- *Resilience benefit:* If Redis goes temporarily down, App still queries DB (degraded slower path, zero total crash!).\n\n2. **Read-Through:**\n- App always reads ONLY from the Cache provider (`DynamoDB DAX`, ORM L2 cache). On cache miss, the *cache engine itself* fetches from DB, populates itself, and returns.\n\n### Write Paths\n3. **Write-Through:**\n- Write hits Cache -> Cache synchronously writes DB -> both succeed before returning `200 OK`.\n- **Zero stale cache**, high read safety, *higher write latency* (two synchronous writes). Often wastes RAM storing records nobody reads.\n\n4. **Write-Back (Write-Behind):**\n- App writes ONLY to Cache and receives instant `200 OK`. Background workers asynchronously flush dirty batches to DB seconds later (coalescing 10,000 view increments into 1 DB `UPDATE`!).\n- **Highest write throughput**, **risk of data loss** if cache crashes before async flush completes.\n\n5. **Write-Around:**\n- Writes bypass Cache completely and go straight to DB. Only keys later read enter Cache (on miss via Cache-Aside/Read-Through).\n- Prevents cold write-once logs/reports from evicting hot cached data!\n\n### Deep Dive: Redis vs Memcached\n- **Redis:** Single-threaded async event loop (with I/O threads), rich data structures (**Strings, Hashes, Lists, Sorted Sets `ZSET` for Leaderboards, HyperLogLog, Streams, Pub/Sub**), optional **persistence (`RDB` snapshots + `AOF` logs)**, built-in replication & Cluster sharding (`16,384` hash slots). Default winner for 95% of modern systems.\n- **Memcached:** Multi-threaded (scales CPU cores cleanly for huge plain KV payloads on a single mega-box), stores **pure String KV pairs** inside memory **Slab Classes**, **zero persistence/replication** (pure ephemeral volatile cache).",

    formalDefinition:
      "**Caching Strategies** define consistency and latency protocols between fast volatile memory caches (**Redis / Memcached**) and durable storage: **Cache-Aside** and **Read-Through** govern miss population, while **Write-Through**, **Write-Back**, and **Write-Around** govern write synchronization, durability, and eviction efficiency.",

    howItWorks: [
      {
        step: "Step 1 — Cache-Aside Miss + Invalidation Flow",
        detail: "Read checks `redis.get(k)` -> on miss, query DB, call `redis.setEx(k, ttlSeconds, json)`. On DB writes, **delete/invalidate** `redis.del(k)` rather than racing concurrent `set` values!"
      },
      {
        step: "Step 2 — Pick Write Policy by Durability vs Speed Need",
        detail: "Use **Write-Through** for strict read-after-write consistency; **Write-Back** for absorbable high-frequency counters (views/likes); **Write-Around** for write-heavy logs/uploads."
      },
      {
        step: "Step 3 — Defend Against Cache Stampede, Penetration & Avalanche",
        detail: "Use **TTL Jitter** (`ttl + random(0..60s)`) to prevent Avalanche; cache **null sentinel markers (`\"__NULL__\"`, short TTL)** to stop Penetration; use **single-flight / mutex lock** on miss so 10,000 threads don't stampede DB for 1 expired celebrity key!"
      }
    ],

    diagrams: [
      {
        title: "Five Caching Strategies — Sync, Lazy, Buffered & Bypass Paths",
        caption: "Comparing Cache-Aside/Read-Through read paths and Write-Through, Write-Back, and Write-Around write flows.",
        walkthrough: "Look closely at DB timing: Write-Through writes synchronously; Write-Back buffers in Cache and flushes async batches; Write-Around bypasses Cache entirely so cold writes don't pollute RAM.",
        chart: `flowchart TD
    subgraph READS["Read Paths (Cache-Aside vs Read-Through)"]
      direction LR
      A1["App Checks Redis"] -->|Hit| A2["Return Fast RAM Data"]
      A1 -->|Miss| A3["Load DB -> Set TTL Cache -> Return"]
    end

    subgraph WRITES["Write Paths Compared"]
      direction LR
      WT["Write-Through\nCache -> Sync DB"]
      WB["Write-Back\nCache First -> Async Batch DB"]
      WA["Write-Around\nWrite Direct to DB (Skip Cache)"]
    end

    classDef rd fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef wt fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef wb fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef wa fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class A1,A2,A3 rd;
    class WT wt;
    class WB wb;
    class WA wa;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing **Cache-Aside With Jitter + Stampede Mutex + Write-Through Invalidation** in C++ and Python.",
      walkthrough:
        "Notice two critical details: (1) adding random TTL jitter prevents synchronized expiration spikes, and (2) `updateProduct()` invalidates (`del`) cache rather than writing race-prone values.",
      multiLangExamples: [
        {
          title: "Resilient Cache-Aside With Stampede Guard & Invalidation (C++ / Python)",
          description: "Shows Cache-Aside read miss fill, random jitter TTL, and cache invalidation on writes.",
          languageNote:
            "Deleting the cache key on DB write avoids two concurrent writers overwriting Cache out-of-order (`Write A -> Write B` finishes `Cache B -> Cache A` stale!).",
          languages: {
            cpp: {
              title: "cache_aside_pattern.cpp — Safe Read Miss + Write Invalidate",
              code: `#include <mutex>
#include <optional>
#include <string>
#include <unordered_map>

class ProductRepository {
  std::unordered_map<std::string, std::string> redis; // Simulates Redis
  std::unordered_map<std::string, std::string> db;    // Simulates PostgreSQL
  std::mutex stampedeLock; // Production uses per-key singleflight lock

public:
  std::optional<std::string> getProduct(const std::string& id) {
    if (auto it = redis.find(id); it != redis.end()) {
      return it->second == "__NULL__" ? std::nullopt : std::optional(it->second);
    }
    // Single-flight guard: prevents 1,000 misses querying DB simultaneously!
    std::lock_guard<std::mutex> guard(stampedeLock);
    if (auto it = redis.find(id); it != redis.end()) return it->second;

    auto dbIt = db.find(id);
    if (dbIt == db.end()) {
      redis[id] = "__NULL__"; // Cache Penetration defense (short TTL)
      return std::nullopt;
    }
    redis[id] = dbIt->second;
    return dbIt->second;
  }

  void updateProduct(const std::string& id, const std::string& newData) {
    db[id] = newData;    // 1. Update durable DB first
    redis.erase(id);     // 2. Invalidate cache cleanly (Cache-Aside best practice)
  }
};`,
              explanation: "Double-checking Redis after acquiring `stampedeLock` ensures only the first missing thread queries DB while waiters hit the newly populated cache; invalidating on update prevents stale out-of-order overwrites.",
              keyLines: [
                "`__NULL__` marker prevents repeated missing-ID scans (**Cache Penetration**).",
                "`redis.erase(id)` after `db[id] = newData` cleanly triggers fresh reload on next read."
              ]
            },
            python: {
              title: "cache_aside_pattern.py — Cache-Aside + Jitter + Single-Flight",
              code: `import random
import threading


class SafeProductCache:
    def __init__(self, db: dict):
        self.db = db
        self.redis: dict[str, tuple[str, int]] = {}  # key -> (value, ttl_sec)
        self._miss_lock = threading.Lock()

    def get_product(self, pid: str) -> str | None:
        if pid in self.redis:
            val, _ = self.redis[pid]
            return None if val == "__NULL__" else val

        with self._miss_lock:  # Prevents Cache Stampede on hot expired keys
            if pid in self.redis:
                return self.redis[pid][0]

            row = self.db.get(pid)
            if row is None:
                self.redis[pid] = ("__NULL__", 30)  # Short negative TTL
                return None

            jitter_ttl = 300 + random.randint(0, 60)  # Prevents Cache Avalanche
            self.redis[pid] = (row, jitter_ttl)
            return row

    def update_product(self, pid: str, val: str) -> None:
        self.db[pid] = val
        self.redis.pop(pid, None)  # Invalidate instead of racy parallel overwrite`,
              explanation: "Combines negative-result caching (`__NULL__`), jittered TTLs (`300 + 0..60s`), and miss locking in ~25 lines.",
              keyLines: [
                "`jitter_ttl = 300 + random.randint(0, 60)` spreads mass expiry smoothly.",
                "`self.redis.pop(pid, None)` avoids stale overwrites."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Write-Back on Critical Financial State vs Write-Through / DB Commit",
        problem: "Buffering bank account balances or confirmed orders solely in Redis Write-Back RAM before syncing PostgreSQL means a power outage or OOM kill silently destroys committed payments!",
        languageNote: "Reserve Write-Back ONLY for regenerable or high-frequency approximate data (views, game ticks, telemetry).",
        languages: {
          python: {
            badTitle: "Dangerous Write-Back on Money Transfers",
            badCode: `# Returns 200 OK while balance lives ONLY in volatile RAM!
redis.set(f"bal:{uid}", new_balance)
async_queue.later_write_postgres(uid, new_balance)  # Crash = LOST MONEY!`,
            whyBad: "Volatile cache reboot drops committed customer balances.",
            goodTitle: "Durable Write to Primary DB First + Cache Invalidate",
            goodCode: `db.commit_balance(uid, new_balance)  # Durable ACID WAL commit
redis.delete(f"bal:{uid}")           # Safe invalidation`,
            whyGood: "Financial truth stays durable inside WAL-backed DB while hot reads still hit Redis cleanly.",
            keyLines: [
              "Never sacrifice ACID durability with Write-Back for money or inventory orders."
            ]
          },
          cpp: {
            badTitle: "Buffered Volatile Order Writes",
            badCode: `cache.put(orderId, order); // Returns success before DB ever sees it!`,
            whyBad: "Unflushed RAM loss permanently forgets paid orders.",
            goodTitle: "Sync DB Write + Cache Invalidate / Write-Through",
            goodCode: `db.insertOrder(order);
cache.invalidate(orderId);`,
            whyGood: "Zero lost transactions with clean read caching.",
            keyLines: [
              "Use Write-Back only for view counters, typing indicators, or telemetry."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Real Redis & Memcached Deployments",
        description: "**Instagram / Twitter / Swiggy** run **Redis Clusters** with Cache-Aside for feeds, geo-hashes (`GEOADD`), leaderboards (`ZSET`), distributed locks, and Pub/Sub; **Facebook** famously uses massive **Memcached** pools with lease tokens (Write-Around / Cache-Aside) for simple high-throughput page object caching!"
      }
    ],

    advantages: [
      "**Cache-Aside:** Only caches actually read data + degrades gracefully if cache fails.",
      "**Write-Through:** Strong cache-to-DB freshness consistency.",
      "**Write-Back:** Massive write throughput + coalesces repetitive writes into 1 DB batch.",
      "**Write-Around:** Keeps cold bulk writes out of valuable cache RAM."
    ],

    limitations: [
      "**Cache-Aside:** First miss incurs a DB round-trip; possible brief stale window until TTL or invalidation.",
      "**Write-Back:** Risk of data loss if cache node crashes before async flush completes.",
      "**Memcached vs Redis:** Memcached lacks data structures (`ZSET`, `HASH`), persistence, and native replication."
    ],

    tradeOffs: [
      "**Redis vs Memcached Decision Rule:** Pick **Redis** almost always (rich data structures, persistence AOF/RDB, Cluster sharding, replication, Pub/Sub). Pick **Memcached** specifically for massive single-node multi-core scaling of large flat immutable HTML/object blobs where persistence is unnecessary."
    ],

    comparisons: [
      {
        title: "All Five Caching Strategies Compared",
        headers: ["Strategy", "How Reads Work", "How Writes Work", "Consistency / Risk", "Best Use Case"],
        rows: [
          ["Cache-Aside (Lazy)", "App checks Cache; on miss reads DB + fills Cache", "Write DB directly + invalidate Cache", "Brief stale window until invalidation/TTL", "General web/API reads (Default choice!)"],
          ["Read-Through", "Cache engine itself queries DB on miss transparently", "Often paired with Write-Through/Around", "Cleaner app code; couples cache plugin to DB", "DynamoDB DAX, ORM L2 Cache"],
          ["Write-Through", "Reads hit clean synchronized Cache", "App -> Cache -> Sync DB together", "**High consistency**; slower write latency", "Config/pricing data needing instant accuracy"],
          ["Write-Back (Behind)", "Reads hit latest buffered Cache", "App -> Cache ONLY; async worker batches DB", "**Highest write speed**; risk of RAM data loss!", "View counters, likes, analytics, sensor ticks"],
          ["Write-Around", "Cache loads only on read misses", "App -> DB ONLY (bypasses Cache)", "Cache miss on recently written item", "Logs, audit uploads, write-once archives"]
        ]
      },
      {
        title: "Redis vs Memcached — Side-by-Side Comparison",
        headers: ["Feature", "Redis", "Memcached"],
        rows: [
          ["Data Structures", "Strings, Hashes, Lists, Sets, **Sorted Sets (`ZSET`)**, Bitmaps, Geo, Streams", "Strings / raw binary KV pairs **only**"],
          ["Threading Model", "Single-threaded event loop (fast `O(1)` C ops + threaded I/O)", "**Multi-threaded** shared memory across CPU cores"],
          ["Persistence", "**Yes — RDB snapshots + AOF append logs**", "**No** — pure volatile ephemeral RAM"],
          ["Replication & Clustering", "Built-in Primary-Replica + **Redis Cluster (16,384 slots)**", "No native replication; client handles Consistent Hashing"],
          ["Eviction Policies", "8 policies (`allkeys-lru`, `allkeys-lfu`, `volatile-lru`, etc.)", "Per-slab-class approximated LRU"],
          ["When To Choose", "Default for 95% apps (caches, rate limits, leaderboards, locks, sessions)", "Pure simple giant KV objects needing multi-core RAM throughput"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking **Write-Around** never caches anything—Write-Around only *writes* straight to DB; subsequent reads still populate Cache cleanly via Cache-Aside/Read-Through!",
      "Not knowing the 3 classic caching failure modes: **Cache Stampede** (one hot key expires -> 10k DB calls -> fix with mutex/singleflight), **Cache Penetration** (fake nonexistent IDs bypass cache forever -> fix with negative `__NULL__` TTL or Bloom Filter), and **Cache Avalanche** (all keys expire at 12:00 AM -> fix with random TTL jitter).",
      "Updating Redis directly in parallel concurrent writes instead of **invalidating (`DEL`)** after DB commit—leading to out-of-order stale cache values."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the difference between Cache Penetration and Cache Stampede.",
        hint: "Penetration = repeated queries for non-existent keys missing DB repeatedly (fix: cache NULL or Bloom filter); Stampede = many threads racing DB when one hot key expires simultaneously (fix: miss lock / singleflight)."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Redis and Memcached across data types, threading, persistence, replication, and ideal use cases.",
        hint: "Contrast Redis (rich structures ZSET/Hash, single-threaded event loop, AOF/RDB persistence, Cluster/PubSub) vs Memcached (multi-threaded plain KV slabs, zero persistence/replication)."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain all Five Caching Strategies (Cache-Aside, Read-Through, Write-Through, Write-Back, Write-Around) with read/write flows, trade-offs, and Redis/Memcached deployment guidance.",
        hint: "Cover all 5 strategies clearly + diagram + comparison table + Stampede/Penetration/Avalanche protections + Redis vs Memcached summary."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "When should Write-Back caching be avoided despite its speed?",
          answer:
            "**Write-Back** should be avoided for financial balances, orders, or critical audit data because committed updates temporarily sit only in volatile cache RAM before reaching disk—crashing loses data."
        },
        {
          question: "Why choose Redis over Memcached?",
          answer:
            "**Redis** provides rich structures (`Hash`, `Sorted Set`, `List`, `Stream`), optional persistence (`RDB`/`AOF`), native replication, Lua atomicity, and Pub/Sub, whereas **Memcached** supports only ephemeral plain KV strings."
        }
      ],
      fiveMark: `**Five Caching Strategies Summary:**
1. **Cache-Aside:** App checks Cache first; on miss reads DB, stores result in Cache with TTL, and invalidates Cache on DB writes.
2. **Read-Through:** Cache layer itself fetches from DB automatically on misses transparently to the app.
3. **Write-Through:** App writes go through Cache which synchronously commits to DB—zero stale reads, higher write latency.
4. **Write-Back (Write-Behind):** Writes commit only to Cache and flush asynchronously in batches—ultra-fast writes, crash data-loss risk.
5. **Write-Around:** Writes bypass Cache directly into DB so cold writes do not evict hot cached keys.`,
      tenMark: `**1. Role of Caching & All Five Strategies:**
Caching places sub-millisecond RAM stores (**Redis / Memcached**) in front of slower disk databases.
- **Cache-Aside:** App explicitly populates on miss and invalidates (\`DEL\`) on write. Best fault isolation.
- **Read-Through:** Cache library/service loads DB transparently on miss.
- **Write-Through:** Synchronous Cache + DB update guarantees fresh reads at write-latency cost.
- **Write-Back:** Async buffered flushing multiplies write throughput (ideal for likes/counters, unsafe for payments).
- **Write-Around:** Cold writes skip Cache to protect hot RAM until first read.

**2. Failure Defenses:**
Prevent **Avalanche** via TTL jitter, **Penetration** via negative null caching / Bloom filters, and **Stampede** via single-flight locking.

**3. Redis vs Memcached:**
**Redis** (default choice) adds rich data types (\`ZSET\`, \`HASH\`), \`RDB/AOF\` persistence, clustering, and Pub/Sub over a fast event loop; **Memcached** excels purely at multi-threaded large plain KV blobs without persistence.`
    },

    quickRevision: {
      oneMinuteSummary:
        "5 Strategies: Cache-Aside (app lazy load + del on write), Read-Through (cache auto-loads DB), Write-Through (sync cache+DB), Write-Back (fast cache, async DB flush, crash risk), Write-Around (writes skip cache). Use Redis for rich structures/persistence; Memcached for plain multi-core KV slabs.",
      keyDefinitions: [
        { term: "Cache-Aside", definition: "App-driven lazy population on read miss and invalidation on DB write." },
        { term: "Write-Back", definition: "Instant RAM cache write with deferred async DB batch flush." },
        { term: "Cache Stampede", definition: "Thundering herd of DB queries triggered when a popular key expires concurrently." }
      ],
      keyPoints: [
        "Always add random jitter to TTLs to prevent synchronized Cache Avalanche.",
        "Redis supports data types, AOF/RDB persistence & clustering; Memcached is multi-threaded ephemeral KV."
      ],
      keyDifferences: [
        "Write-Through (synchronous safety) vs Write-Back (async speed) vs Write-Around (bypass cache on write)."
      ]
    },

    references: [
      {
        title: "Redis Documentation & Memcached Architecture Guide",
        publisher: "Redis Ltd / Memcached Project",
        note: "Official references on persistence (RDB/AOF), clustering, slab allocation, and caching patterns."
      }
    ]
  },

  relatedTopics: ["unit-3-7", "unit-2-11", "unit-3-5", "unit-5-3"]
};

export default unit36;
