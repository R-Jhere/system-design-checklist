const unit35 = {
  id: "unit-3-5",
  unitId: "unit-3",
  title: "Load Balancing Algorithms",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["round robin", "least connections", "consistent hashing", "virtual nodes", "load balancer"],
  syllabusAlignment: [
    "Load balancing algorithms",
    "Round Robin, Least Connections & Consistent Hashing"
  ],

  sections: {
    introduction: {
      summary:
        "A Load Balancer sits in front of `N` healthy backend servers—now comes the critical algorithmic question: **when the next request arrives, WHICH exact backend server should receive it?**\n\nSimple **Round Robin** works smoothly for identical fast requests, **Least Connections** saves long-running uploads/streams, and **Consistent Hashing (with Virtual Nodes)** saves distributed caches from catastrophic cache misses when a server joins or crashes!",
      learningObjectives: [
        "Understand how **Round Robin** and **Weighted Round Robin** distribute stateless requests.",
        "Explain why **Least Connections** outperforms Round Robin when request durations vary widely.",
        "Master **Consistent Hashing** cleanly—why `hash(key) % N` fails horribly on node resize (`~90%` key remapping!) and how a **Hash Ring + Virtual Nodes** drops remapping to `~1/N`!",
        "Implement a working **Consistent Hashing Ring with Virtual Nodes** in C, C++, and Python."
      ]
    },

    prerequisites: [
      {
        topic: "L4 vs L7 Load Balancing & Horizontal Scaling (unit-3-4, unit-3-1)",
        reason: "Routing algorithms decide which server in a load-balanced horizontal fleet receives traffic."
      }
    ],

    whyNeeded: {
      problem:
        "Two real failures destroy naive load balancing: (1) Round Robin sending 2-minute video uploads onto Server 1 while Server 2 only got 2 ms health checks leaves Server 1 pinned at 100% CPU (**Least Connections needed!**), and (2) sharding a 10-node Redis cluster with `hash(userId) % 10` means adding node #11 (`% 11`) changes the bucket of almost **91% of all cached keys**, triggering a massive database thundering herd (**Consistent Hashing needed!**).",
      solution:
        "Pick the algorithm matching workload shape: **Round Robin / Weighted** for uniform stateless HTTP, **Least Connections** for variable-length sessions/websockets, and **Consistent Hashing (+ Virtual Nodes)** for stateful caches & partitioned data!"
    },

    analogy: {
      title: "Three Checkout Counter Queue Rules at a Supermarket",
      story:
        "- **Round Robin:** Door greeter alternates shoppers strictly `Lane 1 -> Lane 2 -> Lane 3 -> Lane 1...`. Fair *if* every customer holds 5 items! Breaks down if Lane 1's shopper brought 200 items while Lane 2 finished in 10 seconds.\n- **Least Connections:** Greeter sends each newcomer to whichever lane currently has the **shortest active queue** (or fastest weighted staff!). Long-running shoppers naturally balance smoothly.\n- **Consistent Hashing Ring = Lockers Numbered Around a 360° Clock Face:** Instead of `locker = badge % count` (which reshuffles *everyone* when 1 locker gets removed!), guests walk **clockwise** from their badge hash to the next active staff booth on the circle. Removing 1 booth only shifts *that booth's* clockwise neighbors (`~1/N`), leaving 90% of guests untouched!",
      mapping:
        "**Strict turn rotation** = Round Robin. **Shortest active line** = Least Connections. **360° Clockwise Ring** = Consistent Hashing."
    },

    simpleExplanation:
      "Master all three syllabus algorithms clearly:\n\n1. **Round Robin (and Weighted Round Robin):**\n- **Static RR:** Cycles `0 -> 1 -> 2 -> 0 -> 1...` sequentially (`O(1)`).\n- **Weighted RR:** Assigns higher weights to bigger hardware (e.g., 16-core node weight `4`, 4-core weight `1`), sending `4x` more requests to the stronger box.\n\n2. **Least Connections (Dynamic Load-Aware):**\n- Tracks active open connections per backend server and routes incoming request to `min(activeConns)` (or `activeConns / weight`).\n- Ideal for WebSockets, file downloads, AI streaming, or heavy DB queries where one request takes `50x` longer than another.\n\n3. **Consistent Hashing + Virtual Nodes (Stateful Cache / Sharding King!):**\n- **Why `hash(key) % N` breaks:** Changing `N` from `4 -> 5` alters modulo remainders for ~80% of keys!\n- **How the Ring works:** Map both **servers** (e.g., `hash(\"Cache-A\")`) AND **keys** (e.g., `hash(\"user_42\")`) onto a circular `[0, 2^32 - 1]` ring. Walk **clockwise** from `hash(key)` to find the first server >= that hash.\n- **Why Add Virtual Nodes (Vnodes):** Placing 1 physical server at just 1 point on the circle creates lopsided uneven segments (one server gets 60% of the ring!). Giving each physical server `100–200` **Virtual Nodes** (`Cache-A#0 ... Cache-A#150`) spreads keys uniformly across the ring AND spreads crash recovery evenly across all survivors!",

    formalDefinition:
      "**Load Balancing Algorithms** determine target backend selection for incoming requests: **Round Robin** cycles deterministically across nodes, **Least Connections** selects the server holding the fewest active concurrent connections, and **Consistent Hashing** maps nodes and keys onto a modular ring so adding or removing a node remaps only `K / N` keys on average.",

    howItWorks: [
      {
        step: "Step 1 — Hash Each Physical Server Vnode Times Onto Ring",
        detail: "Compute `h(nodeName + '#' + v)` for `v = 0..149` and store sorted `(hashPos -> physicalNode)` inside an ordered TreeMap / sorted array."
      },
      {
        step: "Step 2 — Route Any Key With `O(log(V * N))` Binary Search",
        detail: "Hash incoming `key -> pos`, binary search (`lower_bound` / `bisect_left`) for the first ring point `>= pos`, wrapping to index `0` past the largest server point."
      },
      {
        step: "Step 3 — Survive Node Additions/Crashes Smoothly",
        detail: "When a node is added or removed, ONLY keys falling between its hash points and their immediate counter-clockwise predecessors relocate (`~1/N` fraction)."
      }
    ],

    diagrams: [
      {
        title: "Why Naive Modulo Hashing Fails vs Consistent Hash Ring",
        caption: "Adding 1 node to modulo hashing reshuffles almost every key; Consistent Hashing only moves the clockwise slice owned by the new node.",
        walkthrough: "Top branch shows `hash(k) % 3` -> `% 4` scrambling 75–80% of keys into cache misses. Bottom shows Ring clockwise lookup isolating redistribution cleanly.",
        chart: `flowchart TD
    subgraph BAD["Modulo Hashing: hash(key) % N -> Adding 4th Node"]
      direction LR
      M1["hash('u1') % 3 = 1 -> Node B"] --> M2["Resize to % 4 = 2 -> Node C!\n(~75% KEYS MISS CACHE!)"]
    end

    subgraph RING["Consistent Hash Ring (0 to 2^32 - 1, Clockwise)"]
      direction LR
      R1["Node A (+Vnodes)\nOwns arc 0..110"] --> R2["Node B (+Vnodes)\nOwns arc 111..240"] --> R3["Node C (+Vnodes)\nOwns arc 241..359"]
    end

    BAD ~~~ RING

    classDef b fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    classDef r fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class M1,M2 b;
    class R1,R2,R3 r;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing a complete **Consistent Hashing Ring with Virtual Nodes** alongside **Round Robin** cleanly in **C, C++, and Python**.",
      walkthrough:
        "Notice how `std::map::lower_bound` (C++), `bisect.bisect_left` (Python), and `bsearch`/sorted array binary search (C) all implement clockwise ring lookup in `O(log(N * vnodes))`!",
      multiLangExamples: [
        {
          title: "Consistent Hashing Ring With Virtual Nodes (C / C++ / Python)",
          description: "Shows exact clockwise wrap-around lookup and virtual node distribution.",
          languageNote:
            "Production rings use MurmurHash3 / FNV-1a / xxHash for uniform avalanche hash distribution (never weak sums!).",
          languages: {
            c: {
              title: "consistent_hash.c — Sorted Binary Search Ring + Wrap-Around",
              code: `#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct { uint32_t hash; const char* node; } VNode;

// FNV-1a 32-bit uniform hash
static uint32_t fnv1a(const char* s) {
  uint32_t h = 2166136261u;
  while (*s) { h ^= (unsigned char)*s++; h *= 16777619u; }
  return h;
}

static int cmp_vnode(const void* a, const void* b) {
  uint32_t ha = ((const VNode*)a)->hash, hb = ((const VNode*)b)->hash;
  return (ha > hb) - (ha < hb);
}

// O(log K) clockwise binary search on sorted ring with wrap-around to index 0
const char* ring_get_node(const VNode* ring, int count, const char* key) {
  uint32_t target = fnv1a(key);
  int lo = 0, hi = count - 1, ans = 0; // Wrap around to ring[0] if target > max!
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (ring[mid].hash >= target) { ans = mid; hi = mid - 1; }
    else lo = mid + 1;
  }
  return ring[ans].node;
}`,
              explanation: "Sorted `VNode` array + binary search (`ans = 0` wrap-around default) implements deterministic clockwise ring routing in pure C.",
              keyLines: [
                "`ans = 0` naturally handles wrap-around when `target` exceeds the largest hash on the ring.",
                "`fnv1a` spreads nearby strings (`Node-1`, `Node-2`) evenly across `uint32_t`."
              ]
            },
            cpp: {
              title: "consistent_hash.cpp — std::map + lower_bound Ring",
              code: `#include <cstdint>
#include <map>
#include <string>

class ConsistentHashRing {
  int vnodes;
  std::map<uint32_t, std::string> ring;

  static uint32_t fnv1a(const std::string& s) {
    uint32_t h = 2166136261u;
    for (unsigned char c : s) { h ^= c; h *= 16777619u; }
    return h;
  }

public:
  explicit ConsistentHashRing(int virtualCount = 100) : vnodes(virtualCount) {}

  void addNode(const std::string& node) {
    for (int i = 0; i < vnodes; ++i) {
      ring[fnv1a(node + "#" + std::to_string(i))] = node;
    }
  }

  void removeNode(const std::string& node) {
    for (int i = 0; i < vnodes; ++i) {
      ring.erase(fnv1a(node + "#" + std::to_string(i)));
    }
  }

  std::string getNode(const std::string& key) const {
    if (ring.empty()) return "";
    auto it = ring.lower_bound(fnv1a(key));
    return (it == ring.end()) ? ring.begin()->second : it->second;
  }
};`,
              explanation: "`std::map::lower_bound(hash)` finds the next clockwise virtual node in `O(log(N * vnodes))`, falling back cleanly to `ring.begin()` when wrapping past `2^32 - 1`.",
              keyLines: [
                "Adding `vnodes = 100` eliminates skewed hot arcs even with 3 servers."
              ]
            },
            python: {
              title: "consistent_hash.py — Hash Ring With Virtual Nodes",
              code: `import bisect
import hashlib


class ConsistentHashRing:
    def __init__(self, vnodes: int = 100):
        self.vnodes = vnodes
        self.ring: dict[int, str] = {}
        self.sorted_keys: list[int] = []

    @staticmethod
    def _hash(val: str) -> int:
        return int(hashlib.md5(val.encode()).hexdigest()[:8], 16)

    def add_node(self, node: str) -> None:
        for i in range(self.vnodes):
            h = self._hash(f"{node}#{i}")
            self.ring[h] = node
            bisect.insort(self.sorted_keys, h)

    def get_node(self, key: str) -> str:
        if not self.sorted_keys:
            raise ValueError("Ring is empty")
        idx = bisect.bisect_left(self.sorted_keys, self._hash(key))
        if idx == len(self.sorted_keys):  # Wrap cleanly past end of circle
            idx = 0
        return self.ring[self.sorted_keys[idx]]`,
              explanation: "Notice `idx == len(self.sorted_keys): idx = 0` wrapping back to the smallest clockwise ring point seamlessly.",
              keyLines: [
                "`bisect_left` matches `std::map::lower_bound` in `O(log K)` time."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Consistent Hashing Without Virtual Nodes vs With Virtual Nodes",
        problem: "Placing 3 physical cache nodes at ONLY 1 hash point each can easily cluster 2 nodes closely by luck, forcing 1 server to absorb 70% of cache traffic and crashing under load!",
        languageNote: "Always place 100–200 virtual replicas per physical node across the ring.",
        languages: {
          python: {
            badTitle: "1 Point Per Physical Server (Severe Skew)",
            badCode: `ring.add_single_point("cache-A")  # Happens to land at 10°
ring.add_single_point("cache-B")  # Lands at 15° -> B only serves tiny 5°!
ring.add_single_point("cache-C")  # Lands at 180° -> A gets overloaded 190° arc!`,
            whyBad: "Tiny server counts lead to extreme load imbalance AND dump 100% of a dead node's load onto a single unlucky neighbor!",
            goodTitle: "150 Virtual Nodes Per Server",
            goodCode: `for i in range(150):
    ring[hash(f"{node}#{i}")] = node  # Uniform arcs + smooth failover`,
            whyGood: "Even with 3 nodes, variance drops below ~5%, and a single node crash distributes its traffic smoothly across ALL remaining nodes.",
            keyLines: [
              "Smooth uniform distribution + balanced failover recovery."
            ]
          },
          cpp: {
            badTitle: "Zero Vnodes (Skewed Ring)",
            badCode: `ring[fnv1a("cache-1")] = "cache-1"; // 1 point only -> lopsided shards!`,
            whyBad: "One unlucky hash gap overloads one cache node continuously.",
            goodTitle: "Consistent Hash Ring With 150 Vnodes",
            goodCode: `ConsistentHashRing ring(150); // Smooth key distribution across ring`,
            whyGood: "Even weighted servers scale linearly by assigning proportional vnode counts (e.g., 200 vnodes vs 100 vnodes!).",
            keyLines: [
              "Weighted capacity works naturally by varying `vnodes` count per server!"
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Nginx / HAProxy / DynamoDB / Cassandra / Memcached Clusters",
        description: "Nginx defaults to **Round Robin** or **Least Connections** for stateless web pools, while **Amazon Dynamo**, **Apache Cassandra**, **Discord chat**, and **Memcached client routers** rely on **Consistent Hashing with Virtual Nodes** to partition keys gracefully!"
      }
    ],

    advantages: [
      "**Round Robin:** `O(1)`, zero per-connection state tracking overhead.",
      "**Least Connections:** Naturally handles varying request durations without overloading busy nodes.",
      "**Consistent Hashing:** Minimizes key remapping during scaling (`~1/N`) while keeping sticky key affinity without centralized lookup tables."
    ],

    limitations: [
      "**Round Robin:** Blind to uneven request costs or slow degraded nodes.",
      "**Least Connections:** Slightly higher tracking overhead; a fast failing node closing connections instantly ('2 ms HTTP 500 errors') can trick Least Connections into dumping *more* traffic onto the broken node unless paired with health checks!",
      "**Consistent Hashing:** Hot single keys (e.g., Cristiano Ronaldo's profile) still hit 1 owner node unless mitigated via key salting or local cache."
    ],

    tradeOffs: [
      "**Weighted Vnodes:** Heterogeneous servers integrate trivially into Consistent Hashing by assigning `300` virtual nodes to a 3x stronger box and `100` to smaller boxes."
    ],

    comparisons: [
      {
        title: "Round Robin vs Least Connections vs Consistent Hashing",
        headers: ["Algorithm", "Routing Basis", "State Needed", "Node Resize Impact", "Ideal Workload"],
        rows: [
          ["Round Robin / Weighted RR", "Sequential turn index (+ weights)", "`O(1)` atomic counter", "Safe for stateless HTTP", "Uniform fast stateless API calls"],
          ["Least Connections", "Lowest `activeConnections` count", "Live connection table per backend", "Zero affinity needed", "Long/variable requests (WebSockets, uploads, DB queries)"],
          ["Consistent Hashing (+ Vnodes)", "Clockwise lookup on `0..2^32` hash ring", "Sorted vnode map (`O(N × V)`)", "Remaps only **`~1/N`** keys!", "Distributed Caches (Redis/Memcached), Sharded DBs, Stateful Sticky Routing"]
        ]
      }
    ],

    commonMistakes: [
      "Using `hash(key) % N` in answers for distributed caches—always explain *why* modulo fails on resize (~80-90% remapping) and how Consistent Hashing drops it to `~1/N`!",
      "Forgetting **Virtual Nodes** when explaining Consistent Hashing—leaving uneven ring shards and uneven failover.",
      "Thinking Least Connections avoids the need for health checks—without health checks, a crashing server returning instant errors drops active connections to 0 and attracts *all* traffic!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why are Virtual Nodes added to a Consistent Hashing Ring?",
        hint: "Virtual nodes prevent skewed unbalanced key ranges with few physical servers AND distribute load evenly across all survivors if one node fails."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Round Robin, Least Connections, and Consistent Hashing, specifying the exact workload where each excels.",
        hint: "Fast stateless HTTP -> Round Robin; variable-duration/WebSocket -> Least Connections; stateful caches/sharding -> Consistent Hashing."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Deep Dive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain Consistent Hashing thoroughly: why `hash(key) % N` fails when scaling, how clockwise ring lookup + virtual nodes work, and how Load Balancing Algorithms compare overall.",
        hint: "Show modulo failure math (`% 3` vs `% 4`), draw ring + vnodes, walk through `getNode(key)` binary search, and compare against Round Robin and Least Connections."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "When does Least Connections beat Round Robin?",
          answer:
            "**Least Connections** outperforms Round Robin whenever request durations vary widely (such as WebSockets, video streaming, or heavy database reports), preventing slow requests from piling up on one overloaded server."
        }
      ],
      fiveMark: `**Load Balancing Algorithms Compared:**
1. **Round Robin / Weighted RR:** Cycles sequentially across servers (respecting capacity weights). Fast \`O(1)\`, ideal for uniform stateless HTTP requests.
2. **Least Connections:** Sends next request to the server with fewest active connections. Ideal for long-lived or uneven-duration connections (must pair with health checks!).
3. **Consistent Hashing (+ Virtual Nodes):** Maps servers and keys onto a circular \`[0, 2^32 - 1]\` hash ring; keys walk clockwise to the first server node. Minimizes cache misses when nodes enter/leave (remaps only \`~1/N\` keys instead of modulo's \`~90%\`), and virtual nodes eliminate skew.`,
      tenMark: `**1. Need for Algorithmic Selection:**
Distributing traffic blindly breaks down under uneven request durations or stateful distributed caching.

**2. Stateless Balancing:**
- **Round Robin / Weighted RR:** Simple \`O(1)\` counter alternating traffic cleanly across identical or weighted tiers.
- **Least Connections:** Routes dynamically to the node with fewest open sockets, smoothing long-running WebSockets or expensive analytical queries.

**3. Stateful Routing — Consistent Hashing Deep Dive:**
- **Modulo Failure:** \`hash(key) % N\` breaks when \`N\` changes (\`% 4 -> % 5\`), invalidating ~80% of cache entries simultaneously (**Thundering Herd**).
- **Consistent Ring:** Servers and keys hash onto a 32-bit ring; keys walk **clockwise** via \`O(log(N*V))\` binary search. Adding or losing 1 server moves only \`~1/N\` of keys.
- **Virtual Nodes:** Assigning \`100–200\` ring positions per physical node guarantees even balance and spreads crash failover across the whole cluster.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Round Robin = uniform stateless turn cycling; Least Connections = dynamic fewest active connections for variable-length streams; Consistent Hashing + Virtual Nodes = clockwise hash ring shrinking resize remapping to `~1/N`.",
      keyDefinitions: [
        { term: "Round Robin", definition: "Cyclic deterministic distribution across servers (optionally weighted by capacity)." },
        { term: "Least Connections", definition: "Routes to server currently holding fewest active open connections." },
        { term: "Consistent Hashing", definition: "Circular hash-ring mapping where node resizing relocates only `~1/N` keys." },
        { term: "Virtual Nodes", definition: "Multiple hash points per physical server eliminating ring skew and single-neighbor crash spikes." }
      ],
      keyPoints: [
        "Always mention health checks alongside Least Connections (fast-failing servers otherwise drop to 0 connections!).",
        "Always mention Virtual Nodes alongside Consistent Hashing."
      ],
      keyDifferences: [
        "Modulo `hash(k) % N` (~80%+ remapping on resize) vs Consistent Hashing Ring (`~1/N` remapping)."
      ]
    },

    references: [
      {
        title: "Consistent Hashing and Random Trees",
        publisher: "Karger et al. (MIT / STOC '97)",
        note: "Foundational paper introducing Consistent Hashing rings for distributed web caches."
      }
    ]
  },

  relatedTopics: ["unit-3-4", "unit-3-6", "unit-3-10", "unit-3-1"]
};

export default unit35;
