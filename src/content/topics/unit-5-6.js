const unit56 = {
  id: "unit-5-6",
  unitId: "unit-5",
  title: "Social Media System",
  difficulty: "Advanced",
  estimatedMinutes: 45,
  keywords: ["social media", "news feed", "fan out", "celebrity", "timeline", "instagram", "twitter", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: Social Media (Instagram / Twitter)",
    "News Feed Hybrid Fan-Out (Push vs Pull), Media CDN & Cursor Pagination"
  ],

  sections: {
    introduction: {
      summary:
        "How does **Twitter / Instagram** load your personalized Home Feed—combining posts from hundreds of accounts sorted newest-first—in **`< 150 milliseconds`** when opening the app, even when **Cristiano Ronaldo (500M followers!)** drops a photo at 8 PM?!\n\nDesigning a **Social Media System** centers on the famous **Hybrid Timeline Fan-Out (`Push` vs `Pull`)** problem—solving why pure Fan-Out-On-Write melts on Celebrities while pure Fan-Out-On-Read melts on normal feeds!",
      learningObjectives: [
        "Compare **Fan-out-on-Write (`Push`)** vs **Fan-out-on-Read (`Pull`)** and explain why a **Hybrid Approach** solves both normal users and Megastar Celebrities.",
        "Design precomputed **Redis Home Timeline Caches (`ZSET` sorted by `post_id / timestamp`)** holding compact IDs only (`zero duplicated image text blobs!`).",
        "Handle Media pipelines cleanly (**Presigned S3 Uploads -> Async Kafka Transcoding -> Global CDN**) and **Cursor-Based Pagination** (eliminating `OFFSET` duplicate-post bugs!)."
      ]
    },

    prerequisites: [
      {
        topic: "Caching Strategies, Kafka & Replication/Sharding (unit-3-6, unit-4-2, unit-3-10)",
        reason: "Home timelines combine Redis Sorted Sets, Kafka async fan-out workers, Graph/Follow tables, and global S3 CDNs."
      }
    ],

    whyNeeded: {
      problem:
        "Two extremes break social networks: (1) Querying SQL `WHERE author_id IN (SELECT followee_id FROM follows WHERE follower_id = me) ORDER BY created_at DESC LIMIT 20` on every feed refresh (**Pure Pull**) dies once 50M users refresh feeds (`100k+ expensive multi-join reads/sec`), while (2) pushing 1 post into **500 Million Redis timeline lists** whenever Ronaldo posts (**Pure Push**) stalls Kafka workers for minutes (**Celebrity Fan-out Problem**!).",
      solution:
        "Run **Hybrid Fan-Out**: for normal users (`< 100k followers`), **Push (Fan-out-on-Write)** post IDs asynchronously into followers' **Redis Timeline Lists (`ZSET`)** so reading feeds is 1 `O(1)` Redis read; for **Celebrities (`>= 100k followers`)**, skip pushing—merely **Pull & Merge** their recent posts cleanly into followed readers' feeds at read time!"
    },

    analogy: {
      title: "Morning Milk Delivery (Push) vs Picking Up Stadium Posters at the Gate (Pull)",
      story:
        "- **Normal Local Author (Fan-out-on-Write / Push):** A small neighborhood baker has 120 subscribers—the moment fresh bread bakes, the baker drops a receipt card into all 120 mailboxes overnight (**Redis Timeline Cache**). Waking up and opening your mailbox takes 1 second (**Fast Feed Read!**).\n- **Megastar Celebrity (Fan-out-on-Read / Pull):** If Virat Kohli sends 1 post, printing and stuffing **300 Million physical mailboxes** collapses every delivery truck in India! Instead, Virat hangs his new post ONCE on his **Official Stadium Board (`User Outbox Cache`)**—anyone following Virat glances at the Stadium Board during their morning feed check and merges his latest post cleanly alongside their pre-stuffed local mailbox!",
      mapping:
        "**Overnight mailbox drop (`< 100k`)** = Push Fan-Out (`Kafka -> Redis ZSET`). **Official Stadium Board merged on read (`>= 100k Celebrity`)** = Pull Merge."
    },

    simpleExplanation:
      "Break Social Media HLD cleanly into **4 Core Architecture Blocks**:\n\n1. **Post Creation & Media Upload (`S3 + CDN + Metadata DB`):**\nNever pipe 10 MB videos through API application pods! Browser uploads directly via a **Presigned S3 URL** -> async **Kafka Media Worker** encodes multi-resolution WebP/MP4 -> saves tiny post metadata (`post_id, author_id, media_cdn_url, caption, created_at`) inside Post DB & caches post objects in Redis (`Cache-Aside`).\n\n2. **The Follow Graph:**\nStore `(follower_id, followee_id)` cleanly (with `is_celebrity` flag/follower count threshold) partitioned/sharded cleanly in SQL/DynamoDB/Graph store + fast Redis Sets.\n\n3. **Hybrid Fan-Out Pipeline (`The Architecture Star!`):**\n- **Post by Normal User (`followers < Threshold`, e.g. `100,000`):** Post Service publishes `PostCreated` to **Kafka** -> **Fanout Workers** look up follower IDs and prepend `(post_id, timestamp)` into active users' **Redis Home Timeline Sorted Sets (`ZSET`, capped e.g. latest 800 IDs)**! Inactive sleeping users (unopened for 30 days) drop out of RAM cleanly via TTL!\n- **Post by Celebrity (`followers >= 100,000`):** Skip fan-out writes completely! Simply store inside the celebrity's cached **`User Timeline ZSET`**.\n- **User Opens Home Feed (`GET /feed`):** Fetch top 20 `post_id`s from user's precomputed **Redis Home Timeline** (`1 ms`!), fetch latest posts from the **few celebrities** that user follows (`2 ms`!), **k-way merge sorted by timestamp/rank**, and hydrate full Post JSON + Media CDN URLs cleanly!\n\n4. **Why Cursor Pagination Beats `OFFSET` Pagination:**\nIn real-time feeds, new posts push indices down! Using `OFFSET 20` causes users scrolling to Page 2 to see **duplicate posts** already shown on Page 1! **Always pass Cursor Pagination (`?cursor=<last_post_id_or_ts>`)** (`WHERE id < cursor LIMIT 20`).",

    formalDefinition:
      "A **Social Media System HLD** combines **direct-to-object-storage media pipelines (Presigned S3 + Edge CDN)** with a **Hybrid Timeline Architecture** pairing asynchronous **Fan-out-on-Write** (`Redis ZSET` precomputed feeds for typical authors) and read-time **Fan-out-on-Read** merging (for high-follower **Celebrity** accounts) alongside **Cursor-based pagination**.",

    howItWorks: [
      {
        step: "Step 1 — Upload Media Directly via Presigned URL + Save Metadata",
        detail: "App fetches S3 presigned URL, uploads video/photo straight to S3, creates Post metadata (`Snowflake 64-bit time-ordered ID`), and triggers async CDN media transcoding."
      },
      {
        step: "Step 2 — Route Through Hybrid Fan-Out Engine",
        detail: "Kafka worker checks `author.follower_count`: `< 100k` pushes `post_id` into active followers' Redis `timeline:{uid}` ZSETs; `>= 100k` Celebrity writes only to `author_posts:{celeb_id}`."
      },
      {
        step: "Step 3 — Merge + Hydrate Home Feed (`GET /v1/feed?cursor=...`)",
        detail: "Read 20 IDs `< cursor` from `timeline:{uid}` + recent IDs from followed Celebrities -> K-way merge -> batch hydrate Post JSON (`Redis MGET`) -> serve fast CDN media URLs!"
      }
    ],

    diagrams: [
      {
        title: "Social Media Hybrid Timeline Fan-Out (Push Normal + Pull Celebrity)",
        caption: "Avoids Celebrity write storms by Fan-out-on-Write for normal accounts (<100k) and Pull-on-Read merging for Celebrities (>=100k).",
        walkthrough: "Look closely at Fanout Decision: Ronaldo's post updates ONLY his own Author Outbox (`1` write!), while Priya's post (`300` followers) pushes straight into active followers' Redis Home Timelines for instant `< 50ms` reads!",
        chart: `flowchart TD
    PUB["New Post Created\n(Metadata + S3 CDN Media)"] --> KAF["Kafka PostCreated"] --> CHK{"Author Followers\n>= 100,000 Celebrity?"}
    CHK -->|"No (Normal User)"| PUSH["Fan-Out-On-Write (Push)\nAppend post_id to Followers' Redis ZSETs"]
    CHK -->|"Yes (Celebrity)"| OUT["Celebrity Outbox Only\n(Zero Million-Follower Write Storm!)"]

    RD["Follower Opens Feed\nGET /v1/feed?cursor=..."] --> MG["Merge Precomputed ZSET\n+ Followed Celebrity Posts"] --> HYD["Hydrate Post JSON (Redis MGET)\n+ Load Images From CDN"]
    PUSH -.-> MG
    OUT -.-> MG

    classDef p fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef c fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef o fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef w fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class PUB,KAF,CHK p;
    class PUSH,MG c;
    class OUT w;
    class RD,HYD o;`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "Publish text/photo/video posts (`S3 + CDN` pipeline), Follow/Unfollow creators cleanly.",
        "Load personalized Home Feed (`reverse chronological or ranked`) smoothly with infinite scroll.",
        "Support high-volume Likes/Comments counters safely (`eventual consistency OK`)."
      ],
      nonFunctionalRequirements: [
        "**Fast Feed Load (`p95 < 150 ms`):** Opening the app should render top 20 posts near-instantly.",
        "**Handle Celebrity Spike Cleanly:** Posting to 10M–500M followers must NOT delay normal users' feeds or crash Kafka/Redis.",
        "**High Availability (`AP` priority):** Showing a slightly 3-second delayed post beats throwing a blank error feed!"
      ],
      assumptionsAndScope: [
        "*Illustrative design scale assumption:* `100M DAU`, `50M new posts/day (~580 posts/sec avg, ~3,000 posts/sec peak)`, average user follows `200` accounts (read-heavy ~50:1 feed reads vs posts)."
      ],
      capacityEstimation: [
        "**Feed Read QPS (Illustrative):** `100M DAU × 10 feed loads/day ≈ 1B reads/day ≈ 11,500 RPS avg`, peaks `~50,000 RPS`.",
        "**Timeline Cache RAM (Compact IDs Only!):** Storing **only `post_id` (8 bytes) + `score` (8 bytes) = 16 bytes/entry** (NOT full JSON!) × `500` items × `50M` active daily cached timelines ≈ `400 GB` total across a sharded **Redis Cluster**!",
        "**Media Storage:** `50M posts/day × 50% photos/videos (~1 MB avg)` ≈ `50 TB/day` stored in cheap durable **S3 Object Storage** + served globally by **CDN**."
      ],
      apiDesign: [
        { method: "POST", endpoint: "/v1/media/presign", purpose: "Issue direct short-lived S3 upload URL bypassing API app pods." },
        { method: "POST", endpoint: "/v1/posts", purpose: "Create Post record referencing CDN media key -> triggers Kafka Hybrid Fan-Out." },
        { method: "GET", endpoint: "/v1/feed?cursor={last_ts}&limit=20", purpose: "Return merged Feed items using duplicate-safe Cursor Pagination." }
      ],
      databaseSchema: [
        { entity: "posts (Sharded SQL / Cassandra)", fields: "post_id BIGINT PK (Snowflake), author_id BIGINT, caption TEXT, media_url, like_count, created_at", notes: "Time-sortable 64-bit Snowflake ID gives built-in chronological order without extra join!" },
        { entity: "follows (Sharded KV / Graph)", fields: "follower_id, followee_id (indexed both directions)", notes: "Stores edge list plus fast `follower_count` flag for Celebrity threshold check." },
        { entity: "home_timeline (Redis ZSET Cluster)", fields: "KEY timeline:{user_id} -> ZSET(score=timestamp, member=post_id) [max 800 items, TTL 14d]", notes: "Ultra-compact `16 B/entry` precomputed ID cache; cold inactive users rebuild on login!" }
      ],
      components: [
        { name: "Presigned Media & Transcode Pipeline", responsibility: "Direct S3 upload + async WebP/HLS multi-bitrate generation -> Global CDN." },
        { name: "Hybrid Fan-Out Service (Kafka)", responsibility: "Routes `< 100k` author posts into active followers' Redis ZSETs while isolating Celebrities to Outbox-only." },
        { name: "Feed Merger & Hydrator", responsibility: "Merges user Redis ZSET + followed Celebrity ZSETs in `O(K log K)` -> hydrates Post JSON (`Redis MGET`) cleanly." },
        { name: "Sharded Counter / Engagement Pipeline", responsibility: "Aggregates massive Like/View spikes in Redis / Kafka batched increments (BASE)." }
      ],
      requestFlows: [
        {
          flowName: "Hybrid Timeline Read & Celebrity Merge Flow",
          steps: [
            "1. User opens feed -> API fetches top 20 IDs `< cursor` from `timeline:{user_id}` (`Redis ZREVRANGEBYSCORE`).",
            "2. Service checks list of Celebrities user follows (say 3 accounts), grabs their top recent IDs since `cursor`.",
            "3. App performs clean k-way timestamp merge -> grabs top 20 `post_id`s -> batch `Redis MGET` fetches Post JSON + CDN image URLs (`fallback DB on cache miss`)."
          ]
        }
      ],
      scalingStrategy: [
        "Partition `timeline:{user_id}` across Redis shards via **Consistent Hashing** on `user_id`.",
        "Only maintain live Redis timelines for **recently active users** (say active in last 14 days via TTL!)—lazy rebuild on login saves 70% RAM!"
      ],
      cachingStrategy: [
        "Store **ONLY compact `(post_id, ts)` tuples** inside home timelines (updating a post typo or deleting a post only modifies **1 central `post:{id}` cache entry**, NOT 500 timelines!).",
        "Serve 100% of photos and video segments directly via **Edge CDN**."
      ],
      failureHandling: [
        "**Celebrity Fan-Out Accident:** Automated follower-count promotion automatically switches an account to Pull-mode the moment it crosses `100k` followers!",
        "**User Clears Cache / Cold Inactive Return:** Rebuild timeline gracefully on demand by pulling top followed posts cleanly in `< 200 ms`."
      ],
      bottlenecks: [
        "**Mega Celebrity Like/Comment Row Contention (`1M Likes in 10s`):** Never run `UPDATE posts SET likes = likes + 1` in SQL directly per tap! Buffer clicks in **Redis `INCR` / Sharded Counters / Kafka batch** flushing to DB cleanly every few seconds (`BASE`)!"
      ],
      securityAndReliability: [
        "Always check **Follow Privacy (`Private Account AuthZ`)** during Feed Hydration so private posts from unapproved accounts never leak if cached post IDs forward!",
        "Enforce **Cursor Pagination** (`?cursor=<ts>`) instead of `OFFSET` so new incoming posts never shift rows into duplicate items."
      ],
      futureImprovements: [
        "Introduce ML Personalized Ranking Feed (`candidates ~500 -> light scorer -> top 20`) instead of strict chronological order."
      ]
    },

    practicalExample: {
      scenario:
        "Implementing the **Hybrid Push/Pull Merge + Cursor Pagination Helper** cleanly in Python.",
      walkthrough:
        "Trace `read_merged_feed()` combining precomputed `home_push_feed` (`<= 100k` normal creators) with dynamic `celeb_outboxes` (`>= 100k` celebrities) strictly older than `cursor_ts`, with zero duplicate posts!",
      codeExamples: [
        {
          title: "hybrid_feed_merger.py — Push + Celebrity Pull With Cursor Pagination",
          language: "python",
          caption: "Merges pushed timeline IDs with followed celebrity outboxes and slices cleanly by cursor timestamp.",
          code: `import heapq


def merge_hybrid_feed(
    precomputed_push_posts: list[tuple[int, str]],  # [(ts, post_id), ...] newest first
    followed_celeb_outboxes: list[list[tuple[int, str]]],
    cursor_ts: int,
    limit: int = 20,
) -> tuple[list[str], int | None]:
    # Filter each sorted source cleanly below cursor_ts (eliminates OFFSET duplicates!)
    sources = [precomputed_push_posts, *followed_celeb_outboxes]
    filtered = [[( -ts, pid) for ts, pid in src if ts < cursor_ts] for src in sources]

    merged = heapq.merge(*filtered)  # O(N log K) streaming merge using negated ts
    result_ids = []
    next_cursor = None
    seen = set()
    for neg_ts, pid in merged:
        if pid in seen:
            continue
        seen.add(pid)
        result_ids.append(pid)
        next_cursor = -neg_ts
        if len(result_ids) == limit:
            break
    return result_ids, next_cursor`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Duplicate-Prone `OFFSET` Pagination & Storing Full JSON Inside 1M Timelines",
        problem: "Saving full 2 KB post text + image URL inside every follower's timeline inflates Redis RAM 100x AND makes post edits/deletes impossible to reflect consistently, while `OFFSET 20` duplicates posts when new uploads arrive mid-scroll!",
        languageNote: "Always store compact `post_id`s in timelines + hydrate lazily + paginate with timestamp/ID cursors.",
        languages: {
          python: {
            badTitle: "OFFSET Pagination + Duplicated Heavy JSON Timelines",
            badCode: `# 1. Duplicates Page 1 items onto Page 2 whenever 3 new tweets arrive!
SELECT * FROM posts ORDER BY created_at DESC LIMIT 20 OFFSET 20;`,
            whyBad: "Index shifts dynamically under live writes and deep `OFFSET 100000` scans slowly.",
            goodTitle: "Compact ID Cache + Keyset Cursor Pagination",
            goodCode: `# Stable O(log N) keyset jump cleanly past last item seen!
WHERE post_id < :cursor_id ORDER BY post_id DESC LIMIT 20`,
            whyGood: "Zero duplicates during live feed inserts + `O(log N)` indexed jump even at page 500.",
            keyLines: [
              "Cursor Pagination is mandatory for all real-time timelines and chats."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Twitter / X Home Mixer, Instagram Feed & LinkedIn Feed",
        description: "Twitter/X's documented Home Timeline architecture relies on **Hybrid Fan-Out** (pushing normal user tweets to Redis memory timelines while skipping megastar accounts for read-time merge), **S3/CDN media tiers**, and **Cursor-paginated hydration**!"
      }
    ],

    advantages: [
      "Delivers `< 100 ms` home feed loads without crashing on 500M-follower celebrities."
    ],

    limitations: [
      "Following *500 active celebrities simultaneously* increases read-time merge fan-out slightly (capped via small per-celebrity slice windows + parallel async Redis `MGET`)."
    ],

    tradeOffs: [
      "**Celebrity Threshold Tuning (`10k` vs `100k` vs Dynamic Ratio):** Some platforms even track *follower-to-read activity*—zero push to followers who haven't opened the app in 14 days!"
    ],

    comparisons: [
      {
        title: "Feed Generation Models: Push vs Pull vs Hybrid",
        headers: ["Model", "On New Post (Write)", "On Open Feed (Read)", "Fatal Weakness Solved by Hybrid"],
        rows: [
          ["**Pure Push (Fan-out-on-Write)**", "Append to ALL followers' Redis timelines", "`O(1)` instant read from 1 list", "Crashes on Celebrities (`500M writes/post`!)"],
          ["**Pure Pull (Fan-out-on-Read)**", "`O(1)` single DB insert", "Queries & merges `200+` followed lists live", "Very slow/heavy on `50k+ RPS` feed refreshes"],
          ["**Hybrid (Push Normal + Pull Celeb)**", "Push ONLY `<100k` authors to **active** users", "Read 1 precomputed list + merge tiny Celebrity slice", "**Best of both:** Fast reads + safe Celebrity scale!"]
        ]
      }
    ],

    commonMistakes: [
      "Pushing full **Post JSON/text/image metadata** into follower Redis timelines instead of compact **`post_id` references only**!",
      "Using **`SQL OFFSET`** pagination on live feeds (causes duplicate items when scrolling!).",
      "Running raw `UPDATE posts SET likes = likes + 1` per tap inside PostgreSQL on viral celebrity posts instead of async **Redis/Kafka batch increments**."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Algorithms",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why does Social Media infinite scroll use Cursor Pagination instead of `SQL OFFSET`?",
        hint: "In a live feed where new posts constantly push items down, `OFFSET 20` causes repeated items across pages AND forces databases to count and discard thousands of skipped rows."
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a Social Media Platform (Instagram/Twitter): explain Hybrid Fan-Out (Celebrity problem), compact Redis ZSET timeline design, Direct S3 + CDN media upload, Cursor pagination, and Engagement counter scaling.",
        hint: "Walk through Push (`<100k` active followers) vs Pull (`>=100k` Celebrities), `16B/entry` Redis IDs hydrated cleanly via `MGET`, Presigned S3 uploads, and Redis/Kafka batched likes."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How does the Hybrid Fan-Out model handle the Celebrity problem cleanly?",
          answer:
            "Normal accounts (`< 100k` followers) use **Fan-out-on-Write (Push)** into active followers' Redis timelines, whereas **Celebrities (`>= 100k`)** skip write fan-out and are merged dynamically **on Read (Pull)** when a follower loads their feed."
        }
      ],
      fiveMark: `**Social Media Hybrid Timeline Architecture:**
1. **Fan-Out-On-Write (Push) for Normal Accounts:** Kafka writes compact \`(post_id, ts)\` tuples into active followers' capped Redis Sorted Sets—enabling sub-10ms feed reads.
2. **Fan-Out-On-Read (Pull) for Celebrities:** Accounts above \`100k\` followers skip millions of Redis writes cleanly; read APIs k-way merge the user's pushed feed + followed Celebrity outboxes dynamically!
3. **Hydration, Media & Pagination:** Hydrate full JSON via \`Redis MGET\`, serve photos/videos from Edge CDN (uploaded via Presigned S3 URLs), and paginate strictly with **Cursors** to prevent duplicate scroll items.`,
      tenMark: `**1. Scope & Primary Challenge:**
Read-heavy social feeds (\`50k+ RPS\`) must load in \`<150ms\` while surviving \`500M\`-follower Celebrity posts without collapsing workers.

**2. Hybrid Timeline Design:**
- Store **compact \`post_id\` + \`ts\` only** inside capped Redis \`ZSET\` timelines (\`~16 B/item\`), TTL-dropping inactive sleepers.
- **< 100k Authors:** Asynchronous Push via Kafka into active followers' Redis feeds.
- **>= 100k Celebrities:** Outbox-only storage merged cleanly during \`GET /feed?cursor=...\` using K-way heap merge + batch \`Redis MGET\` hydration.

**3. Media, Likes & Pagination:**
Presigned S3 URL uploads + CDN delivery offload heavy bytes; Redis/Kafka batched increments prevent viral Like row locks; Cursor pagination eliminates duplicate-scroll bugs.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Social Media HLD: Hybrid Fan-Out (Push `<100k` active followers' Redis ZSET IDs; Pull & k-way merge `>=100k` Celebrities on read!). Store IDs only in timelines (`hydrate via MGET`), upload media directly to S3+CDN, batch viral likes via Redis/Kafka, and use Cursor Pagination!",
      keyDefinitions: [
        { term: "Hybrid Fan-Out", definition: "Pushing normal-author IDs on write while pulling Celebrity outboxes on read." },
        { term: "Cursor Pagination", definition: "Keyset `id < last_cursor` paging eliminating duplicates when live feeds mutate." }
      ],
      keyPoints: [
        "Store ONLY `(post_id, timestamp)` inside Home Timeline caches—not duplicated JSON/media!",
        "TTL-expire timelines for inactive sleepers to save huge Redis cluster RAM."
      ],
      keyDifferences: [
        "Push (`O(1)` Read, expensive Celebrity Write) vs Pull (`O(1)` Write, heavy Join Read) vs Hybrid (fast everywhere!)."
      ]
    },

    references: [
      {
        title: "Designing Timelines & Home Mixer Architecture",
        publisher: "Twitter / Meta / Instagram Engineering Notes",
        note: "Industry reference on hybrid fan-out thresholds, Redis timeline structures, and cursor feeds."
      }
    ]
  },

  relatedTopics: ["unit-3-6", "unit-4-2", "unit-5-3", "unit-5-7"]
};

export default unit56;
