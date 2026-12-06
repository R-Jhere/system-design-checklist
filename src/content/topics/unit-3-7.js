const unit37 = {
  id: "unit-3-7",
  unitId: "unit-3",
  title: "LRU vs LFU",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["lru", "lfu", "eviction policy", "redis", "memcached", "o(1)", "cache pollution"],
  syllabusAlignment: [
    "Cache eviction policies: LRU vs LFU",
    "Redis & Memcached eviction mechanics"
  ],

  sections: {
    introduction: {
      summary:
        "When your **Redis** or **Memcached** instance reaches `maxmemory`, every new key inserted forces an eviction decision: **which existing item gets kicked out?**\n\nTwo classic policies dominate exams and real systems: **LRU (Least Recently Used)**—evicting what went untouched the longest—and **LFU (Least Frequently Used)**—evicting what had the lowest historical access count! Understanding both their `O(1)` implementations AND **how Redis and Memcached actually implement them in production** separates surface answers from deep engineering.",
      learningObjectives: [
        "Contrast **LRU** (recency-driven) vs **LFU** (frequency-driven) eviction decisions with step-by-step traces.",
        "Explain LFU's `O(1)` dual-HashMap + frequency-DLL design (`key -> Node` AND `freq -> DLL`) and why tie-breaking falls back to LRU.",
        "Diagnose each policy's Achilles' heel: **LRU sequential scan pollution** vs **LFU frequency lock-in (stale viral hits)** and frequency decay.",
        "Explain accurately how **Redis** (`allkeys-lru` sampled eviction & 8-bit **Morris probabilistic LFU counter**) and **Memcached** (slab-class LRU) work!"
      ]
    },

    prerequisites: [
      {
        topic: "LRU Cache Design & Five Caching Strategies (unit-2-11, unit-3-6)",
        reason: "Building LFU extends the HashMap + Doubly Linked List trick into frequency buckets while Redis/Memcached tune it for low RAM overhead."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose 1,000 homepage banners get requested 50,000 times/hour—then a nightly analytics script runs a 1-time sequential scan reading 10,000 cold archival items once. Under **pure LRU**, that 1-time scan flushes ALL 1,000 hot banners out of RAM (**Cache Pollution!**). Conversely, under **pure LFU**, a trending World Cup final video hits 1,000,000 views tonight and permanently blocks next month's fresh trending videos (**Stale Frequency Lock-In**!).",
      solution:
        "Match eviction policy to workload skew (**LRU** for temporal working sets vs **LFU with time-decay** for long-term popularity skew), and configure **Redis `allkeys-lfu` / `allkeys-lru`** appropriately."
    },

    analogy: {
      title: "A Café Menu Board vs A Museum Shelf",
      story:
        "- **LRU = Desk Inbox Tray:** Every paper you touch moves straight to the **top of your pile**. Anything untouched slides toward the bottom and gets thrown away first when the tray overflows—even if you checked it 500 times last Tuesday! (Watch out: one bulk archive scan buries your favorite folders.)\n- **LFU = Radio Top-40 Tally Board:** Tracks **total play counts** (`Item A: 420 plays`, `Item B: 2 plays`). A random one-hit scan item (`count = 1`) gets evicted immediately without touching the top classics (`count = 420`)! *Problem:* A summer song played 10,000 times in July clogs the chart into December unless old counts slowly **decay over time**!",
      mapping:
        "**Recency stack (`when` touched)** = LRU. **Popularity counter (`how often` touched)** = LFU (+ time decay)."
    },

    simpleExplanation:
      "Compare exact data structures, weaknesses, and real production engines:\n\n1. **LRU (`O(1)` Recency Tracking):**\n- **Structure:** `HashMap<Key, Node*> + 1 Doubly Linked List` (`head` = MRU, `tail` = LRU).\n- **Evicts:** Longest time since last access.\n- **Strength:** Zero frequency lock-in; adapts instantly to shifting trends.\n- **Weakness:** Sequential one-time bulk scans wipe out warm cache (**Cache Pollution**).\n\n2. **LFU (`O(1)` Frequency Tracking + LRU Tie-Breaker):**\n- **Structure:** `keyMap<Key, Node*>` + **`freqMap<FreqCount, DoublyLinkedList>`** + scalar `minFreq`!\n- **On Hit (`get`):** Move node from `freqMap[f]` out to the front of `freqMap[f + 1]`. If `freqMap[minFreq]` just emptied, increment `minFreq++` (`O(1)`!).\n- **On Evict:** Evict tail (`LRU` tie-break!) of `freqMap[minFreq]`; reset `minFreq = 1` whenever a brand-new key enters!\n- **Weakness:** Higher metadata cost + **Stale Frequency Lock-In** unless counts periodically halve/decay.\n\n3. **Production Reality — Redis vs Memcached Eviction:**\n- **Memcached:** Organizes memory into fixed **Slab Classes** (by item byte size) and runs **per-slab LRU** queues (using segmented HOT / WARM / COLD LRU since modern Memcached 1.5+ to avoid scan pollution!).\n- **Redis:** Storing full 2x 64-bit DLL pointers per key wastes ~16+ bytes RAM at scale. Instead, **Redis** stores a compact **24-bit `lru` field inside every object header**:\n  - **`allkeys-lru`:** Samples `N` random keys (default `maxmemory-samples 5`) and evicts the oldest idle timestamp among the sample—within ~1–2% of true LRU accuracy at zero pointer cost!\n  - **`allkeys-lfu` (Redis 4.0+):** Reuses those exact 24 bits as **16-bit minute timestamp (`ldt`) + 8-bit probabilistic Morris counter (`logc`, max 255)** that increments logarithmically AND **decays automatically over idle minutes**—solving stale lock-in cleanly!",

    formalDefinition:
      "**LRU (Least Recently Used)** evicts the item with the oldest last-access timestamp, whereas **LFU (Least Frequently Used)** evicts the item with the fewest total accesses (breaking frequency ties via LRU). In production, **Redis** implements low-overhead sampled LRU and logarithmic decaying **Morris-counter LFU**, while **Memcached** maintains segmented per-slab LRU lists.",

    howItWorks: [
      {
        step: "Step 1 — Compare Eviction Trace on `Capacity = 2`",
        detail: "Ops: `put(A,1)` -> `put(B,2)` -> `get(A)` -> `get(A)` -> `put(B,20)`? Even sharper: `put(A,1)` [f=1], `get(A)`×5 [f=6], `put(B,2)` [f=1], now `put(C,3)` arrives when `B` was touched *just before* `C`? No—if `get(A)` happened earlier and `put(B,2)` just ran: **LRU** evicts **A** (`B` was most recently touched!) while **LFU** evicts **B** (`f=1 < f=6`)!"
      },
      {
        step: "Step 2 — Run `O(1)` LFU `get()` & `put()` With `minFreq`",
        detail: "Always maintain `minFreq` pointing to the smallest non-empty frequency DLL; on cache hit incrementing `node.freq` out of the last `minFreq` element bumps `minFreq += 1` without scanning."
      },
      {
        step: "Step 3 — Tune Redis/Memcached Policy in Production",
        detail: "Choose Redis `allkeys-lfu` when hot-vs-cold access obeys a Zipfian power law (popular 1% of products/tweets get 80% of traffic); choose `allkeys-lru` for time-sliding sessions or ephemeral API caches."
      }
    ],

    diagrams: [
      {
        title: "O(1) LFU Internal Design — Frequency Bucket Lists + minFreq",
        caption: "Dual HashMaps (`keyMap` + `freqMap`) enable strict O(1) frequency bumps and O(1) LRU-tie-broken eviction.",
        walkthrough: "Look at `minFreq = 1`: evicting pulls `tail` of Bucket `freq=1` in O(1); hitting `Key X` promotes it from Bucket 1 -> front of Bucket 2 cleanly.",
        chart: `flowchart LR
    subgraph KM["Key Map (O(1))"]
      K1["Key X -> Node(freq=1)"]
      K2["Key Y -> Node(freq=5)"]
    end

    subgraph FM["Frequency Buckets (O(1) DLLs)"]
      F1["freq=1 (minFreq=1):\n[HEAD <-> Key X <-> TAIL]"]
      F5["freq=5:\n[HEAD <-> Key Y <-> TAIL]"]
    end

    K1 -.-> F1
    K2 -.-> F5
    F1 -->|On Miss When Full| EV["Evict Key X (Tail of minFreq=1)"]

    classDef k fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef f fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef e fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class K1,K2 k;
    class F1,F5 f;
    class EV e;`
      }
    ],

    practicalExample: {
      scenario:
        "Complete **O(1) LFU Cache (`get` + `put` with `minFreq` and LRU tie-breaking)** across **C++ and Python**, plus **C** helper structure demonstrating Redis-style 8-bit decaying LFU probability.",
      walkthrough:
        "Notice how `LFUCache` handles both frequency increment AND `minFreq` tracking cleanly in `O(1)` without scanning any bucket!",
      multiLangExamples: [
        {
          title: "O(1) LFU Cache Implementation & Probabilistic Counter (C / C++ / Python)",
          description: "Shows exact `O(1)` LFU bucket promotion in C++/Python and Redis-style logarithmic counter concept in C.",
          languageNote:
            "Full `O(1)` LFU takes dual HashMaps + doubly linked lists (`std::list` in C++, `OrderedDict` / DLL buckets in Python).",
          languages: {
            cpp: {
              title: "lfu_cache.cpp — O(1) Dual-Map Frequency Buckets",
              code: `#include <list>
#include <unordered_map>

class LFUCache {
  struct Node { int key, val, freq; };
  size_t cap;
  int minFreq = 0;
  std::unordered_map<int, std::list<Node>> freqMap; // freq -> MRU..LRU list
  std::unordered_map<int, std::list<Node>::iterator> keyMap;

  void touch(std::list<Node>::iterator it) {
    int k = it->key, v = it->val, f = it->freq;
    freqMap[f].erase(it);
    if (freqMap[f].empty()) {
      freqMap.erase(f);
      if (minFreq == f) minFreq++;
    }
    freqMap[f + 1].push_front({k, v, f + 1});
    keyMap[k] = freqMap[f + 1].begin();
  }

public:
  explicit LFUCache(size_t capacity) : cap(capacity) {}

  int get(int key) {
    auto it = keyMap.find(key);
    if (it == keyMap.end()) return -1;
    int val = it->second->val;
    touch(it->second);
    return val;
  }

  void put(int key, int val) {
    if (cap == 0) return;
    if (auto it = keyMap.find(key); it != keyMap.end()) {
      it->second->val = val;
      touch(it->second);
      return;
    }
    if (keyMap.size() == cap) {
      int evictKey = freqMap[minFreq].back().key; // LRU tie-break!
      freqMap[minFreq].pop_back();
      if (freqMap[minFreq].empty()) freqMap.erase(minFreq);
      keyMap.erase(evictKey);
    }
    minFreq = 1; // New entry always starts at freq = 1
    freqMap[1].push_front({key, val, 1});
    keyMap[key] = freqMap[1].begin();
  }
};`,
              explanation: "`freqMap` groups entries sharing identical `freq`, while `minFreq` lets eviction grab `freqMap[minFreq].back()` in pure `O(1)`!",
              keyLines: [
                "`if (minFreq == f)` increments `minFreq` cleanly only when the last key at `minFreq` advances.",
                "`freqMap[minFreq].back()` breaks equal-frequency ties by oldest recency (LRU)."
              ]
            },
            python: {
              title: "lfu_cache.py — O(1) LFU Using OrderedDict Buckets",
              code: `from collections import OrderedDict, defaultdict


class LFUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.key_to_val_freq: dict[int, list[int]] = {}  # key -> [val, freq]
        self.freq_buckets: dict[int, OrderedDict] = defaultdict(OrderedDict)
        self.min_freq = 0

    def _touch(self, key: int) -> None:
        val, freq = self.key_to_val_freq[key]
        del self.freq_buckets[freq][key]
        if not self.freq_buckets[freq] and freq == self.min_freq:
            self.min_freq += 1
        self.key_to_val_freq[key][1] = freq + 1
        self.freq_buckets[freq + 1][key] = None  # Placed at MRU end

    def get(self, key: int) -> int:
        if key not in self.key_to_val_freq:
            return -1
        self._touch(key)
        return self.key_to_val_freq[key][0]

    def put(self, key: int, value: int) -> None:
        if self.cap <= 0:
            return
        if key in self.key_to_val_freq:
            self.key_to_val_freq[key][0] = value
            self._touch(key)
            return
        if len(self.key_to_val_freq) == self.cap:
            evict_key, _ = self.freq_buckets[self.min_freq].popitem(last=False)
            del self.key_to_val_freq[evict_key]
        self.min_freq = 1
        self.key_to_val_freq[key] = [value, 1]
        self.freq_buckets[1][key] = None`,
              explanation: "`OrderedDict` gives O(1) deletion from middle AND O(1) FIFO/LRU eviction via `popitem(last=False)` inside each frequency bucket!",
              keyLines: [
                "`self.min_freq = 1` resets min frequency cleanly whenever inserting a fresh key."
              ]
            },
            c: {
              title: "redis_morris_lfu.c — How Redis Packs Frequency in 8 Bits With Decay",
              code: `#include <stdint.h>
#include <stdlib.h>

#define LFU_INIT_VAL 5
#define LFU_LOG_FACTOR 10

// Redis halves or decrements stale frequency counter based on elapsed minutes
uint8_t redis_lfu_decay(uint8_t counter, uint16_t elapsed_minutes, uint16_t decay_time) {
  if (decay_time == 0) return counter;
  uint16_t periods = elapsed_minutes / decay_time;
  return (periods >= counter) ? 0 : (uint8_t)(counter - periods);
}

// Logarithmic Morris increment fits millions of hits into 0..255!
uint8_t redis_lfu_increment(uint8_t counter) {
  if (counter == 255) return 255;
  double p = 1.0 / ((counter - LFU_INIT_VAL) * LFU_LOG_FACTOR + 1.0);
  double r = (double)rand() / RAND_MAX;
  return (r < p || counter < LFU_INIT_VAL) ? (counter + 1) : counter;
}`,
              explanation: "Instead of storing 64-bit integer counters and linked-list pointers, Redis fits access popularity up to millions of requests inside 1 single byte (`0..255`) using logarithmic probabilistic increments plus time decay!",
              keyLines: [
                "`LFU_INIT_VAL = 5` gives brand-new keys a grace window so they aren't evicted immediately on arrival.",
                "`redis_lfu_decay` stops yesterday's dead viral key from hogging RAM forever."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Pure LFU Without Decay vs Decaying LFU",
        problem: "If you store monotonic un-decaying counts (`hits += 1` forever), last month's ended Flash Sale banner (`hits = 9,000,000`) permanently blocks today's live product launches (`hits = 500`)!",
        languageNote: "Production LFU MUST pair hit counters with time-decay (like Redis `lfu-decay-time`) or sliding windows.",
        languages: {
          cpp: {
            badTitle: "Naive Monotonic Counter (Stale Viral Lock-In)",
            badCode: `// Last month's expired concert reached 5M hits; today's items stay stuck at 50!
entry.freq += 1; // Never decays over weeks`,
            whyBad: "Dead historical traffic hogs RAM indefinitely while fresh hot items thrash at the bottom.",
            goodTitle: "Time-Decayed Frequency + Grace Init (Redis Style)",
            goodCode: `entry.freq = decayByMinutes(entry.freq, nowMin - entry.lastMin);
entry.freq = logarithmicIncrement(entry.freq);`,
            whyGood: "Cold old superstars naturally fade down over idle hours, yielding cache space cleanly to new hot items.",
            keyLines: [
              "Solves LFU's biggest historical limitation."
            ]
          },
          python: {
            badTitle: "Eternal Frequency Counts",
            badCode: `freq[key] += 1  # Never shrinks when key goes idle for 3 days!`,
            whyBad: "Permanently freezes cache composition around past bursts.",
            goodTitle: "Periodic Decay + LFU",
            goodCode: `freq[key] = max(0, freq[key] - idle_minutes // decay_period) + 1`,
            whyGood: "Blends frequency popularity with recency freshness smoothly.",
            keyLines: [
              "Matches Redis `lfu-decay-time` production design."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Redis `allkeys-lru` vs `allkeys-lfu` & Memcached Slab LRU",
        description: "Redis exposes both `allkeys-lru` (great for temporal session/recent-view caches) and `allkeys-lfu` (ideal for Zipfian e-commerce catalogs/trending videos using `lfu-log-factor` + `lfu-decay-time`). Memcached uses segmented per-slab-class LRU lists (`HOT/WARM/COLD`) specifically hardened against scan pollution."
      }
    ],

    advantages: [
      "**LRU:** Fast adaptation when popularity shifts abruptly; simple single-DLL implementation.",
      "**LFU:** Immune to sequential scan cache pollution; captures true Zipfian hot-set distribution cleanly."
    ],

    limitations: [
      "**LRU:** One-time table scan wipes hot working set; ignores overall hit frequency.",
      "**LFU:** Extra frequency-bucket complexity; cold-start items die unless given initial grace (`LFU_INIT_VAL`); stale lock-in requires decay."
    ],

    tradeOffs: [
      "**LRU vs LFU Selection Rule:** Choose **LRU** when recent usage predicts near-future usage best (user sessions, cursor state, recent chats); choose **LFU** (with decay!) when long-term skewed item popularity dominates (top 1% products, trending posts, URL shortener hot redirects)."
    ],

    comparisons: [
      {
        title: "LRU vs LFU — Technical & Production Comparison",
        headers: ["Dimension", "LRU (Least Recently Used)", "LFU (Least Frequently Used)"],
        rows: [
          ["Eviction Metric", "Oldest **last access time** (Recency)", "Lowest **access count** (Frequency, LRU tie-break)"],
          ["Exact O(1) Data Structure", "`HashMap + 1 Doubly Linked List`", "`HashMap + Frequency->DLL Map + minFreq`"],
          ["Memory Metadata", "2 pointers per node (`prev`, `next`)", "Counters + 2 pointers + bucket headers (or 24-bit in Redis!)"],
          ["Sequential Scan Bug?", "**Vulnerable** (1 bulk scan wipes hot keys)", "**Immune** (`freq = 1` scans evict first!)"],
          ["Stale Popularity Bug?", "**Immune** (unused old items fade naturally)", "**Vulnerable** unless **time-decay** is applied!"],
          ["Redis Policy Support", "`allkeys-lru` / `volatile-lru` (sampled)", "`allkeys-lfu` / `volatile-lfu` (Morris counter + decay)"],
          ["Memcached Behavior", "Primary policy: **Segmented per-slab LRU**", "Not native (Memcached relies on HOT/WARM/COLD LRU)"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking LFU requires `O(log N)` priority queues—with **Dual HashMap (`keyMap + freqMap`) + `minFreq`**, both `get()` and `put()` execute in exact **`O(1)`**!",
      "Saying Redis stores a full Doubly Linked List inside memory for `allkeys-lru`—in reality Redis saves RAM via **random key sampling (`maxmemory-samples 5`)** and packs LFU into **8-bit Morris counters + 16-bit decay timestamps**!",
      "Forgetting to break equal-frequency ties in LFU using **LRU** (FIFO or LRU within the same frequency bucket)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Give one workload where LFU clearly beats LRU, and one flaw LFU suffers without decay.",
        hint: "LFU beats LRU during 1-time sequential scans over Zipfian catalogs (prevents cache pollution); without decay, LFU suffers stale frequency lock-in from past traffic spikes."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Production Internals",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare how Redis and Memcached implement cache eviction internally.",
        hint: "Explain Redis approximated sampled LRU + 8-bit decaying Morris LFU (`allkeys-lfu`) vs Memcached per-slab-class segmented LRU (`HOT/WARM/COLD`)."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare LRU vs LFU eviction algorithms across O(1) data structures, step-by-step eviction trace, edge-case flaws (scan pollution vs lock-in), and Redis/Memcached support.",
        hint: "Compare `HashMap+DLL` vs `keyMap+freqMap+minFreq`, walk a concrete trace where LRU & LFU evict different keys, cover decay + Morris counter, and end with selection table."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Differentiate LRU and LFU eviction rules briefly.",
          answer:
            "**LRU** evicts the entry unused for the longest time (recency), whereas **LFU** evicts the entry accessed the fewest times overall (frequency, breaking ties via LRU)."
        }
      ],
      fiveMark: `**Redis & Memcached Eviction Internals:**
- **Why Not Full Pointer DLLs Everywhere:** Maintaining two 64-bit DLL pointers per key adds heavy RAM overhead across millions of small cached values.
- **Redis Approximated LRU (\`allkeys-lru\`):** Stores a 24-bit idle clock in every object header; on eviction, samples \`maxmemory-samples\` random keys (default 5) and kicks out the stalest sample (~99% accurate!).
- **Redis Probabilistic LFU (\`allkeys-lfu\`):** Packs a 16-bit decrement minute timer + 8-bit logarithmic Morris counter (with grace init \`5\` and automatic time decay) to track skewed popularity without stale lock-in.
- **Memcached:** Allocates items into size-classed memory **slabs**, each running **segmented LRU (HOT/WARM/COLD)** to resist scan pollution cleanly.`,
      tenMark: `**1. Definitions & Contrasting Behavior:**
- **LRU:** Tracks *when* keys were last touched (\`HashMap + DLL\`). Great for temporal recency; vulnerable to **Cache Pollution** from bulk scans.
- **LFU:** Tracks *how often* keys are accessed (\`keyMap + freqMap<freq, DLL> + minFreq\`). Immune to 1-time scans; vulnerable to **Stale Lock-In** without time decay.

**2. Trace Example (Cap = 2):**
Insert \`A(1)\`, access \`A\` 5 times, insert \`B(2)\`, now insert \`C(3)\`:
- **LRU** notices \`B\` was touched more recently than \`A\`'s last read (if no read on \`A\` after \`B\`), OR even simpler: \`put(A)\`, \`get(A)×4\`, \`put(B)\` -> on \`put(C)\`, **LRU** evicts **A** (older timestamp), whereas **LFU** evicts **B** (freq \`1 < 5\`)!

**3. Production Engines (Redis & Memcached):**
Redis uses sampled LRU and 8-bit decaying Morris LFU counters (\`lfu-decay-time\`); Memcached uses segmented per-slab LRU. Choose LRU for temporal caches and decaying LFU for skewed popularity distributions.`
    },

    quickRevision: {
      oneMinuteSummary:
        "LRU = oldest access time (HashMap+DLL, suffers scan pollution). LFU = lowest access count (`keyMap + freqMap + minFreq`, suffers lock-in unless decayed). Redis uses sampled LRU & 8-bit decaying Morris LFU; Memcached uses per-slab segmented LRU.",
      keyDefinitions: [
        { term: "LRU", definition: "Evicts longest-untouched item (`recency`)." },
        { term: "LFU", definition: "Evicts fewest-hit item (`frequency` + time decay)." },
        { term: "Redis Morris Counter", definition: "8-bit logarithmic probabilistic counter + time decay enabling LFU inside tiny object headers." }
      ],
      keyPoints: [
        "Always add frequency decay in LFU so old spikes fade gracefully.",
        "Redis uses random sampling (`maxmemory-samples`) + Morris LFU; Memcached uses segmented slab LRU."
      ],
      keyDifferences: [
        "Recency (LRU) vs Frequency (LFU); Temporal sessions -> LRU vs Zipfian top hits -> Decaying LFU."
      ]
    },

    references: [
      {
        title: "Redis Memory Eviction & Morris LFU Internals",
        publisher: "Redis Documentation / Antirez",
        note: "Authoritative design notes on approximated LRU and 24-bit LFU counters."
      }
    ]
  },

  relatedTopics: ["unit-2-11", "unit-3-6", "unit-3-5", "unit-5-3"]
};

export default unit37;
