const unit53 = {
  id: "unit-5-3",
  unitId: "unit-5",
  title: "URL Shortener",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["url shortener", "tiny url", "base62", "301", "302", "redirect", "kgs", "caching", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: URL Shortener (TinyURL / Bitly)",
    "Base62 encoding, Key Generation Service, 301 vs 302 & read-heavy caching"
  ],

  sections: {
    introduction: {
      summary:
        "A **URL Shortener** (TinyURL or Bitly) turns a messy 200-character link into `https://sho.rt/aZ9k2Q1`—and serves redirects for hundreds of millions of clicks with sub-10ms latency!\n\nBecause reads completely dwarf writes (**~100:1 read-heavy ratio**), URL Shortener HLD teaches three classic system-design superpowers: **Base62 Capacity Math (`62^7 ≈ 3.5 Trillion`)**, **Conflict-Free Key Generation Service (KGS) / Counter Sharding**, and **`HTTP 301 vs 302` CDN/Analytics Trade-Offs**!",
      learningObjectives: [
        "Design `7-char` Base62 short codes (`[0-9a-zA-Z]`) and verify why **`62^7 ≈ 3.52 trillion`** URLs gives over a century of unique keys.",
        "Compare **Hash + Collision Retry (MD5/SHA256 slice)** vs **Distributed Counter + Base62** vs **Pre-Generated Key Service (KGS)**.",
        "Contrast **`HTTP 301` (Permanent Redirect — Browser/CDN caches!)** vs **`HTTP 302` (Temporary Redirect — Hits backend every time for click analytics!)**.",
        "Scale read-heavy redirection (`100k+ RPS`) via **Redis `allkeys-lfu` Cache** + Edge CDN + Async Kafka analytics."
      ]
    },

    prerequisites: [
      {
        topic: "Five Caching Strategies, LRU vs LFU & Consistent Hashing (unit-3-6, unit-3-7, unit-3-5)",
        reason: "URL Shorteners achieve tiny p99 redirect latency cleanly via Zipfian LFU/LRU Redis caching."
      }
    ],

    whyNeeded: {
      problem:
        "Generating random 7-character strings naively forces slow `SELECT EXISTS` database collision checks on every write—OR if you hash `MD5(url)[:7]`, two users shortening the same URL collide unless salted, while `100,000 redirect clicks/sec` melt an uncached SQL database!",
      solution:
        "Assign collision-free sequential/segmented IDs encoded in **Base62** (via **Key Generation Service / Multi-Counter Shards**), keep hot `short_code -> long_url` links inside **Redis (`allkeys-lfu` Cache-Aside)**, choose `301` vs `302` deliberately, and push click telemetry asynchronously to **Kafka**!"
    },

    analogy: {
      title: "A Coat-Check Desk Handing Pre-Printed Alphanumeric Claims",
      story:
        "Instead of letting guests invent nicknames at the coat-check desk and arguing whether `'BlueCoat'` was already taken, the desk prints rolls of sequential **Base62 Tickets (`0000001`..`ZZZZZZZ`)** ahead of time! Each clerk grabs a pre-printed bundle (`ticket 1000–1999`), slaps the next unused ticket on the next coat with **zero collision arguments**, and pins the top 10% VIP celebrity coats on the front quick-reach hook (**Redis LFU** + **`301/302` Redirect**).",
      mapping:
        "**Pre-printed non-overlapping ticket rolls** = Key Generation Service (KGS) / Counter Ranges. **Front quick-reach hook** = Redis Cache-Aside."
    },

    simpleExplanation:
      "Master these **4 Core Concepts** crisp enough for any exam or interview:\n\n1. **Why 7-Char Base62 (`[0-9, a-z, A-Z]` = 62 symbols):**\n- `62^6 ≈ 56.8 Billion` (runs tight over 10+ years at massive scale).\n- **`62^7 = 3,521,614,606,208` (~3.52 Trillion unique URLs!)** -> At `100 Million new URLs/day` (`~1,160/sec`), `3.52T / (100M * 365)` lasts **~96 years** cleanly!\n\n2. **Generating Short Codes Without Collisions (3 Approaches):**\n- *Hash Slice (`SHA256[:7]`):* Needs collision check + retry if slot exists (`bad write latency`), plus two users get identical hash unless user-salted.\n- *Global Single Auto-Increment Counter -> Base62:* Zero collisions, *but* single counter bottle-necks and becomes predictable (`a`, `b`, `c` lets competitors scrape links!). Fix predictability with XOR bit-scramble or Feistel permutation!\n- **Key Generation Service (KGS) Pre-Generated Ranges (Clean Winner!):** Background service pre-generates randomized unused 7-char keys in `unused_keys` DB; each stateless Web Server grabs a **batch of 1,000 keys in RAM** at startup (`zero DB query per shorten request, zero collisions!`), logging a crash-safe range!\n\n3. **`HTTP 301` vs `HTTP 302` Redirects (Crucial Question!):**\n- **`301 Moved Permanently`:** Browser & ISP CDNs **cache the destination forever**—slashing backend load dramatically, *but your analytics miss repeat clicks!*\n- **`302 Found` (Temporary Redirect):** Browser checks your Redirect Service *every click*, preserving **100% accurate analytics & dynamic link expiration/routing**, at higher Redis/server RPS!\n\n4. **Scaling `100:1` Reads + Async Click Analytics:**\nHot 20% links get 80%+ of clicks (**Zipfian distribution**!) -> **Redis `allkeys-lfu`** serves redirects in `< 2 ms`, while emitting `ClickEvent` async via **Kafka** (never blocking the `302` redirect!).",

    formalDefinition:
      "A **URL Shortener HLD** is a read-heavy distributed key-value mapping platform converting arbitrary URIs into compact fixed-alphabet (**Base62**) aliases backed by **collision-free key allocation (KGS / range counters)**, **`allkeys-lfu` edge caching**, and **asynchronous click-stream aggregation**.",

    howItWorks: [
      {
        step: "Step 1 — Shorten (`POST /v1/urls`)",
        detail: "Validate URL safety (block phishing/SSRF targets + normalize), pop next unused randomized 7-char Base62 key from App Server's pre-fetched KGS RAM batch (or custom alias uniqueness check), persist in KV/SQL DB, and return `https://sho.rt/<code>`."
      },
      {
        step: "Step 2 — Redirect (`GET /{code}` -> `< 10 ms`)",
        detail: "Check Edge CDN (if `301`) or **Redis LFU Cache** -> on hit return `302/301 Location: long_url` immediately; on miss query DB, check expiry, warm Redis Cache-Aside (+ cache `__NULL__` short TTL for fake 404 codes to stop Penetration!)."
      },
      {
        step: "Step 3 — Fire-and-Forget Analytics",
        detail: "Emit `(code, country, device, timestamp)` to non-blocking Kafka queue *without slowing the redirect response* -> Flink/ClickHouse aggregates daily click dashboards."
      }
    ],

    diagrams: [
      {
        title: "URL Shortener Architecture — Pre-Generated KGS + Hot LFU Cache",
        caption: "Separates collision-free key pre-allocation (KGS) on the write path from blazing Redis LFU redirects + async Kafka analytics on reads.",
        walkthrough: "Look closely at the Read Path: `90%+` of clicks hit **Redis LFU** and fire a non-blocking Kafka analytics event, keeping the DB insulated.",
        chart: `flowchart TD
    subgraph WRITE["Write Path (Shorten URL -> ~1% Traffic)"]
      direction LR
      CW["Client POST /shorten"] --> APW["App Server\n(Holds 1000 KGS Keys in RAM)"] --> KDB["Used Keys DB\n(NoSQL / Sharded SQL)"]
      KGS["Key Gen Service (KGS)\nPre-Generates Unique Base62 Batches"] --> APW
    end

    subgraph READ["Read Path (Redirect GET /{code} -> ~99% Traffic!)"]
      direction LR
      CR["Click GET /{code}"] --> RED["Redis Cluster\n(allkeys-lfu Cache)"] --> R302["302/301 Redirect\nLocation: long_url"]
      RED -->|Miss| KDB
      RED -.->|Async Non-Blocking| KAF["Kafka -> ClickHouse\n(Analytics)"]
    end

    WRITE ~~~ READ

    classDef w fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef r fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef c fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    class CW,APW,KGS w;
    class CR,RED,R302 r;
    class KDB,KAF c;`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "Given any valid `long_url`, return a unique shorter URL (`https://sho.rt/abc123X`), optionally accepting custom vanity alias & expiry TTL.",
        "Redirect `GET /{short_code}` rapidly via HTTP `301` or `302` cleanly to original target.",
        "Track click counts, referrers, and geo breakdowns reliably without slowing redirects."
      ],
      nonFunctionalRequirements: [
        "**Sub-15 ms `p99` Redirect Latency** across global clicks.",
        "**High Read Availability (`99.99%`):** Broken redirects break every shared social link across the internet.",
        "**Collision-Free Unpredictability:** Zero key clashes AND difficult for attackers to enumerate sequentially (`a, b, c`)."
      ],
      assumptionsAndScope: [
        "*Illustrative design scale assumption:* `100:1 Read-to-Write ratio` — `100M new URLs/month (~40 writes/sec avg)` vs **`10 Billion redirects/month (~4,000 RPS avg, ~15,000+ RPS viral spikes)`**."
      ],
      capacityEstimation: [
        "**Base62 Key Space:** `62^7 ≈ 3.52 Trillion` unique strings (`62` characters: `0-9, a-z, A-Z`).",
        "**Write vs Read RPS (Illustrative):** `100M / 2.59M sec ≈ 39 writes/sec` vs `10B / 2.59M sec ≈ 3,860 reads/sec` (viral tweet spikes easily reach `50k+ RPS`).",
        "**Storage Over 5 Years:** `100M/mo × 60 months = 6 Billion URLs × ~500 bytes ≈ 3 TB` total—fits comfortably in partitioned KV/Document/Sharded SQL!",
        "**Hot Cache RAM (80/20 Rule):** Top 20% of daily active hot redirects: ~`20M URLs × 500 B ≈ 10 GB`—fits inside a single replicated **Redis Cluster** effortlessly!"
      ],
      apiDesign: [
        { method: "POST", endpoint: "/v1/urls", purpose: "Create short link (takes `long_url`, optional `custom_alias`, `ttl_days`; returns `201 Created`)." },
        { method: "GET", endpoint: "/{short_code}", purpose: "Resolve mapping -> `302 Found` (analytics) or `301 Moved Permanently` (CDN cache)." },
        { method: "GET", endpoint: "/v1/urls/{short_code}/stats", purpose: "Fetch time-series click analytics aggregated from ClickHouse." }
      ],
      databaseSchema: [
        { entity: "url_mappings (DynamoDB / Cassandra / Sharded Postgres)", fields: "short_code PK (VARCHAR 10), long_url TEXT, user_id, redirect_mode (301|302), expires_at, created_at", notes: "Partitioned/Hashed by `short_code` -> `O(1)` lookup on every miss!" },
        { entity: "kgs_unused_keys (PostgreSQL / Zookeeper Coord)", fields: "short_code PK (pre-shuffled Base62 batches), batch_claimed_by", notes: "Allocates disjoint 1,000-key batches atomically to stateless App instances." }
      ],
      components: [
        { name: "Key Generation Service (KGS)", responsibility: "Pre-generates & shuffles unused 7-char Base62 batches offline so shortening takes `0 ms` math & zero collision scans." },
        { name: "Redirect Cache Tier (Redis LFU)", responsibility: "Serves top hot short links cleanly from RAM (`~10 GB` hot working set) + `__NULL__` Penetration guard." },
        { name: "Async Analytics Collector", responsibility: "Non-blocking Kafka -> Flink/ClickHouse consumer aggregating click counts off the redirect critical path." }
      ],
      requestFlows: [
        {
          flowName: "Shorten -> Viral Redirect Flow",
          steps: [
            "1. `POST /v1/urls` pops pre-shuffled key `k9Px2Ma` from App Server's RAM KGS buffer, inserts into DB (`short_code` PK), and returns `https://sho.rt/k9Px2Ma`.",
            "2. First viral click `GET /k9Px2Ma` misses Redis -> queries DB -> sets Redis (`allkeys-lfu`) -> sends async `ClickEvent` to Kafka -> replies `HTTP 302 Location: https://...`.",
            "3. Next 1,000,000 clicks resolve strictly in **< 2 ms Redis RAM** with zero DB reads!"
          ]
        }
      ],
      scalingStrategy: [
        "Partition `url_mappings` cleanly by `short_code` hash across DynamoDB / Sharded SQL nodes (**consistent hashing**)."
      ],
      cachingStrategy: [
        "Use **Cache-Aside** with **Redis `allkeys-lfu`** (protects famous links from random cold-link crawl pollution!) and negative-cache unknown keys (`__NULL__`, 60s TTL) or a Bloom Filter against invalid-code **Cache Penetration**."
      ],
      failureHandling: [
        "**App Server Crash Drops Unused KGS Batch:** Losing an unused 1,000-key RAM batch wastes 1,000 keys out of `3.52 Trillion` (`0.00000003%`!) while strictly guaranteeing zero duplicate key reuse!",
        "**Kafka Analytics Lag:** Backpressure sheds/samples non-critical metrics before EVER blocking `GET /{code}` HTTP redirects!"
      ],
      bottlenecks: [
        "**Enumeration Attackers Scraping Brute-Force `404`s (Cache Penetration):** Defend via in-memory Bloom Filter (`exists?`) or negative Redis TTL caching (`__NULL__`)."
      ],
      securityAndReliability: [
        "Block `javascript:`, `file:`, and internal `169.254.169.254` **Open Redirect / SSRF** schemes on URL creation.",
        "Integrate Safe Browsing malware/phishing URL scanner asynchronously and enforce per-IP **Rate Limiting** on `POST /v1/urls`."
      ],
      futureImprovements: [
        "Add Geo-routing / Device-aware redirects (iOS opens App Store link, Android opens Play Store cleanly)."
      ]
    },

    practicalExample: {
      scenario:
        "Implementing **Base62 Bidirectional Encoder/Decoder** paired with **URL Safety Validation** cleanly in C++ and Python.",
      walkthrough:
        "Observe how `to_base62(num)` converts sequential integer counter values (e.g., `100000000001` scrambled with XOR/Feistel) into fixed `7-character` Base62 aliases cleanly!",
      multiLangExamples: [
        {
          title: "Base62 Encoder/Decoder & Scheme Guard (C++ / Python)",
          description: "Zero-dependency Base62 converter transforming 64-bit IDs into compact short links.",
          languageNote:
            "In real KGS deployments, shuffle or XOR-scramble counter bits with a secret prime mask BEFORE `to_base62()` so consecutive links look unpredictable (`8fK2pQ9` -> `2mX9rT4`).",
          languages: {
            cpp: {
              title: "base62_shortener.cpp — Reversible Base62 Codec",
              code: `#include <algorithm>
#include <cstdint>
#include <string>

static const std::string B62 =
    "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

std::string encodeBase62(uint64_t id) {
  if (id == 0) return "0";
  std::string out;
  while (id > 0) {
    out.push_back(B62[id % 62]);
    id /= 62;
  }
  std::reverse(out.begin(), out.end());
  return out;
}

bool isSafeTargetUrl(const std::string& url) {
  return url.rfind("https://", 0) == 0 || url.rfind("http://", 0) == 0;
}`,
              explanation: "Divides modulo 62 repeatedly, reverses digits, and strictly allows only `http://` / `https://` targets (preventing `javascript:` XSS redirects!).",
              keyLines: [
                "`B62` alphabet length = 62 -> `62^7 ≈ 3.52 trillion` combinations.",
                "`isSafeTargetUrl` blocks `javascript:` and `data:` malicious redirects."
              ]
            },
            python: {
              title: "base62_shortener.py — Base62 + Unpredictable Scramble",
              code: `ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
SCRAMBLE_MASK = 0x5A3C96F1A4B2  # Simple XOR obfuscation so IDs aren't sequential guesses


def to_base62(seq_id: int) -> str:
    n = seq_id ^ SCRAMBLE_MASK
    if n == 0:
        return ALPHABET[0]
    chars = []
    while n > 0:
        n, rem = divmod(n, 62)
        chars.append(ALPHABET[rem])
    return "".join(reversed(chars)).rjust(7, "0")


def is_safe_url(url: str) -> bool:
    return url.startswith(("https://", "http://")) and "169.254.169.254" not in url`,
              explanation: "Bijective `SCRAMBLE_MASK` keeps consecutive sequences collision-free while hiding link creation volume from competitors!",
              keyLines: [
                "Bijective XOR preserves 1-to-1 uniqueness cleanly with zero database collision checks."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Rely on Unsalted MD5 Truncation (`md5[:7]`) Without Collision Checks",
        problem: "Truncating 128-bit MD5 down to 42 bits (`62^7`) triggers **Birthday Paradox** collisions way earlier than expected—AND blocks custom expiration/analytics per user when 2 users shorten `https://google.com`!",
        languageNote: "Prefer unique KGS pre-generated batches or per-shard counters encoded cleanly into Base62.",
        languages: {
          python: {
            badTitle: "Naive MD5 Slice Collisions + Retry Loops",
            badCode: `code = hashlib.md5(long_url.encode()).hexdigest()[:7]
# If 'a1b2c3d' exists in DB, loop & append counter -> slow DB round trips!`,
            whyBad: "DB round-trips on writes + identical hash for distinct users wanting independent analytics.",
            goodTitle: "KGS Pre-Allocated Randomized Batch",
            goodCode: `code = local_kgs_batch.pop()  # Instant 0ms, mathematically zero collisions!`,
            whyGood: "Zero DB collision checks, unique per user, instant writes.",
            keyLines: [
              "Each shortened link keeps independent expiry TTL & click analytics cleanly."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Bitly, TinyURL & Firebase/QR Link Redirectors",
        description: "All scale read-heavy redirect paths via CDN/Redis LFU caching, pre-allocated KGS/Snowflake-Base62 ranges, and asynchronous click-analytics streams."
      }
    ],

    advantages: [
      "Pre-allocated KGS eliminates write collision retries completely.",
      "Redis `allkeys-lfu` handles skewed viral traffic smoothly at sub-5ms `p99`."
    ],

    limitations: [
      "`HTTP 301` trades analytics accuracy for zero-backend CDN speed; `HTTP 302` keeps full analytics at higher server/Redis RPS."
    ],

    tradeOffs: [
      "**`301 Permanent` vs `302 Temporary` Summary:** Choose **`301`** for pure infrastructure efficiency (link never changes, analytics unnecessary); choose **`302`** for Bitly-style click analytics, A/B link editing, or expiring links."
    ],

    comparisons: [
      {
        title: "`HTTP 301` vs `HTTP 302` & Key Generation Strategies",
        headers: ["Comparison Axis", "Option A", "Option B"],
        rows: [
          ["Redirect Code", "**`301 Moved Permanently`**: Browser/CDN caches target forever; minimal server cost; **loses repeat click analytics**", "**`302 Found` (Temporary)**: Hits backend/Redis every click; **100% click analytics & mutable links**"],
          ["Key Generation", "**MD5 Hash Slice**: Needs collision DB checks & fails multi-user analytics", "**KGS / Counter + Scramble Base62**: Zero collisions, `O(1)` memory pop, hides sequence"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking **`301`** still sends every user click to your server analytics—browsers cache `301` locally on disk and skip your server completely on repeat clicks!",
      "Forgetting to block `javascript:` / private internal IP redirects (**Open Redirect / XSS** vulnerabilities).",
      "Letting synchronous click-analytics SQL `UPDATE clicks = clicks + 1` run inside the `GET /{code}` redirect path (use async **Kafka** instead!)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Protocol",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why do analytics-focused URL shorteners prefer `HTTP 302` redirects over `HTTP 301`?",
        hint: "`301 Moved Permanently` lets browsers/CDNs cache redirects and bypass the backend on repeat visits, whereas `302` routes clicks through the server/Redis so every click is counted cleanly."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a URL Shortener (TinyURL/Bitly): calculate 7-char Base62 capacity, explain Key Generation Service (KGS) vs hashing, `301` vs `302`, Redis LFU caching, and async click analytics.",
        hint: "Show `62^7 ≈ 3.52T` math, `~10 GB` hot RAM cache, KGS 1,000-key batch pop, `301` vs `302` trade-off, Bloom Filter/negative TTL 404 defense, and Kafka click pipeline."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How many unique URLs can a 7-character Base62 code represent?",
          answer:
            "Base62 uses `62` symbols (`0-9`, `a-z`, `A-Z`), yielding **`62^7 = 3,521,614,606,208` (~3.52 Trillion)** unique short aliases—lasting nearly a century even at 100M new links/day."
        }
      ],
      fiveMark: `**URL Shortener Key Design Choices:**
1. **Base62 + KGS:** \`62^7 ≈ 3.52T\` unique aliases. A **Key Generation Service** pre-generates shuffled 1,000-key batches so servers shorten URLs in \`O(1)\` with zero DB collision checks.
2. **\`301\` vs \`302\`:** \`301\` enables aggressive browser/CDN caching at the cost of missed analytics; \`302\` preserves click tracking and mutable/expiring links.
3. **Read Scaling:** Keep top hot 20% links inside **Redis \`allkeys-lfu\`** (~10 GB RAM), guard missing keys via Bloom Filter / negative TTL, and push clicks async to Kafka.`,
      tenMark: `**1. Requirements & Estimations:**
\`100:1\` read-heavy system (\`~40 writes/s\` vs \`~4k–50k reads/s\` spikes). \`7-char Base62\` provides \`3.52 Trillion\` keys; \`20%\` hot cache takes only \`~10 GB\` RAM.

**2. Write Path — Key Generation Service (KGS):**
KGS pre-allocates unique non-overlapping Base62 batches cleanly to App Servers (discarding rare crash leftovers safely without collisions).

**3. Read Path — Fast Redirects & Caching:**
\`GET /{code}\` checks **Redis \`allkeys-lfu\`** (resistant to random brute-force crawls paired with Bloom filter / negative caching), returning \`302 Found\` (analytics) or \`301\` (CDN speed) while logging clicks asynchronously to Kafka -> ClickHouse.

**4. Security:**
Reject \`javascript:\` / SSRF URLs and rate-limit link creation cleanly.`
    },

    quickRevision: {
      oneMinuteSummary:
        "URL Shortener HLD: `100:1` read-heavy -> `62^7 ≈ 3.52T` Base62 aliases via KGS 1,000-key batches (zero collisions!). `301` = CDN cache/no analytics vs `302` = full click analytics. Serve hot reads from Redis `allkeys-lfu` + async Kafka analytics.",
      keyDefinitions: [
        { term: "Base62 Encoding", definition: "Compact URL-safe alphabet (`0-9, a-z, A-Z`) giving `62^7 ≈ 3.52T` aliases." },
        { term: "Key Generation Service (KGS)", definition: "Pre-generates collision-free randomized batches consumed in RAM by App Servers." },
        { term: "301 vs 302 Redirect", definition: "Permanent (browser-cached) vs Temporary (hits server for analytics & dynamic updates)." }
      ],
      keyPoints: [
        "Use `allkeys-lfu` + Bloom filter / negative TTL caching against enumeration scans.",
        "Emit click tracking asynchronously to Kafka so redirects finish in `< 10 ms`."
      ],
      keyDifferences: [
        "`HTTP 301` (max cache, zero repeat tracking) vs `HTTP 302` (max analytics, hits Redis/App)."
      ]
    },

    references: [
      {
        title: "Designing a URL Shortening Service (System Design Primer / Bitly)",
        publisher: "Distributed Systems Architecture Reference",
        note: "Base62 encoding math, KGS coordination, HTTP 301/302 behavior, and Zipfian caching."
      }
    ]
  },

  relatedTopics: ["unit-3-6", "unit-3-7", "unit-3-5", "unit-4-2"]
};

export default unit53;
