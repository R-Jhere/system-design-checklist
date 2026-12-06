const unit55 = {
  id: "unit-5-5",
  unitId: "unit-5",
  title: "E-commerce System",
  difficulty: "Advanced",
  estimatedMinutes: 45,
  keywords: ["ecommerce", "amazon", "catalog", "inventory", "cart", "checkout", "flash sale", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: E-commerce (Amazon Lite)",
    "Product Catalog Search, Cart Service, Flash-Sale Inventory Locking & Checkout"
  ],

  sections: {
    introduction: {
      summary:
        "How does **Amazon** or **Flipkart** serve **100,000 product page views/second** cleanly from varied Electronics/Fashion specs, keep millions of shopping carts responsive, AND run a **Diwali Flash Sale (50,000 clicks on 500 iPhones at 12:00 PM)** without ever overselling `-47` phones or melting the checkout database?!\n\nDesigning an **E-commerce System** teaches how to combine **Polyglot Persistence** (Document + Search + Redis + ACID SQL) with **Inventory Concurrency Control** (`no overselling`!) cleanly.",
      learningObjectives: [
        "Separate **Catalog Discovery** (Document DB + **Elasticsearch** faceted search + Edge **CDN**) from **Strict Checkout & Inventory** (**ACID PostgreSQL / Conditional Reservation**).",
        "Design an **Oversell-Proof Inventory Reservation System** handling both regular traffic and Flash Sale contention.",
        "Manage stateful **Shopping Carts** safely in Redis/DynamoDB with seamless Guest-to-Logged-In merge."
      ]
    },

    prerequisites: [
      {
        topic: "Four Types of NoSQL, Five Caching Strategies, Replication/Sharding & Payment HLD (unit-4-0, unit-3-6, unit-3-10, unit-5-2)",
        reason: "Amazon Lite pulls together Polyglot Storage, Search indexes, Redis carts, ACID stock reservation, and Idempotent payments."
      }
    ],

    whyNeeded: {
      problem:
        "Storing TVs, Shoes, and Laptops in rigid SQL tables slows down browsing, running `%LIKE%` full-text queries on PostgreSQL melts read traffic, and checking `if stock > 0` in Python *before* calling `UPDATE stock` sells the last 10 Flash-Sale phones to **200 people simultaneously**!",
      solution:
        "Put product details in **Document DB + Redis + CDN**, search facets in **Elasticsearch**, shopping carts in **Redis/KV**, AND reserve checkout stock **atomically (`WHERE stock >= qty` + TTL Reservation or Redis Atomic Lua `DECRBY` during flash spikes)** paired with Outbox-driven Payment & Order Fulfillment!"
    },

    analogy: {
      title: "A Mega Department Store: Display Showroom vs Locked Stockroom Cage",
      story:
        "- **Showroom & Directory Catalog (`Elasticsearch + CDN + Redis`):** Thousands of shoppers browse mannequins, posters, and price tags effortlessly without ever touching the actual warehouse!\n- **Shopping Basket (`Redis Cart`):** Dropping an item into your basket lets you keep walking around without blocking anyone else from looking.\n- **Cash Register Reserve (`Inventory Reservation Lock`):** The second you step up to pay for the *last limited sneaker*, the clerk pulls that box from the stockroom cage and puts a **10-minute Hold Tag** on it until UPI clears—strictly preventing two cashiers from selling the same last pair!",
      mapping:
        "**Fast Browse Showroom** = Elasticsearch + CDN + Redis Catalog. **10-Minute Checkout Hold** = Atomic Inventory Reservation (`stock_available >= qty`)."
    },

    simpleExplanation:
      "Split Amazon Lite cleanly into **five specialized subsystems**:\n\n1. **Product Catalog & Faceted Search (Read-Heavy `100:1`):**\n- **Document Store (`MongoDB`):** Stores flexible product specs (`laptop.ram_gb`, `shirt.fabric`) as JSON.\n- **Elasticsearch:** Synced asynchronously via **Kafka / CDC**, powering instant typo-tolerant filtering (`brand:Apple + price < 80k + 4★+`).\n- **CDN + Redis:** Serves product images globally from S3/CDN and caches hot SKU product pages cleanly.\n\n2. **Shopping Cart (`Key-Value: Redis + DynamoDB`):**\nHigh write churn (`add/remove/qty`), survives crashes in DynamoDB/Redis with **anonymous session merge** upon login (`merge_cart(guest_sid, user_id)`).\n\n3. **Inventory Service (Zero-Oversell Heart!):**\nNever read-then-check! Run atomic SQL conditional decrement:\n`UPDATE inventory SET available = available - :qty, reserved = reserved + :qty WHERE sku = :sku AND available >= :qty`\nIf `rows_affected == 0` -> Out of Stock! On **Mega Flash Sales (`500 units / 50k buyers`)**, pre-load that exact 500-unit quota inside **Redis Lua / Atomic Decr** so failed `49,500` taps fail cleanly in RAM before touching SQL!\n\n4. **Checkout & Order Orchestration (ACID + Outbox):**\nVerify fresh price -> atomically reserve inventory (10m TTL hold!) -> trigger idempotent **Payment Service** -> confirm order (`CONFIRMED`) or expire reservation (`release_reserved`) cleanly if abandoned.\n\n5. **Async Fulfillment, Reviews & Recommendations:**\nKafka `OrderConfirmed` notifies warehouse packaging, invoice PDF generation, and analytics asynchronously!",

    formalDefinition:
      "An **E-commerce System HLD** is a polyglot read-heavy commerce architecture separating **cached catalog discovery** (Document DB + Elasticsearch + CDN) and **ephemeral/KV Shopping Carts** from **atomic, oversell-proof Inventory Reservations**, **ACID Sharded Order Ledgers**, and **event-driven Payment/Fulfillment Sagas**.",

    howItWorks: [
      {
        step: "Step 1 — Browse & Search (`CDN + Elasticsearch + Redis`)",
        detail: "Search hits Elasticsearch indexes synced via Kafka; product detail fetches cached JSON from Redis + images from Edge CDN cleanly in `< 50 ms`."
      },
      {
        step: "Step 2 — Atomic Stock Reserve (`Zero Overselling!`)",
        detail: "Checkout runs atomic `WHERE available >= qty` reservation (with 10-minute expiry lease) rather than racy Python read-check-write."
      },
      {
        step: "Step 3 — Payment Capture & Reservation Finalize (or Rollback)",
        detail: "If Payment confirms -> deduct `reserved` stock cleanly and emit `OrderConfirmed` to Kafka. If payment fails or 10m TTL lapses -> background Sweeper restores `reserved -> available`!"
      }
    ],

    diagrams: [
      {
        title: "E-Commerce System (Amazon Lite) — Read vs Transactional Checkout Paths",
        caption: "Polyglot separation puts Discovery on CDN/Redis/Elasticsearch while isolating Cart, Atomic Inventory Reserve, and ACID Orders/Payments.",
        walkthrough: "Look closely at the bottom Checkout path: Inventory Reservation guards finite stock atomically BEFORE calling Payment Service cleanly.",
        chart: `flowchart TD
    subgraph BROWSE["High-Volume Read Path (~98% Traffic)"]
      direction LR
      U1["Shopper"] --> CDN["Edge CDN\n(Images & Static)"]
      U1 --> ES["Search Service\n(Elasticsearch + Redis)"] --> CAT["Product Catalog\n(MongoDB)"]
    end

    subgraph BUY["Transactional Checkout & Inventory Path"]
      direction LR
      U2["Checkout (UUID Key)"] --> CRT["Cart Service\n(Redis + DynamoDB)"]
      U2 --> INV["Inventory Reserve\n(Atomic SQL / Flash Redis Lua)"]
      INV --> ORD["Order & Payment\n(ACID SQL + Outbox -> Kafka)"]
    end

    BROWSE ~~~ BUY

    classDef r fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef b fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef s fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class U1,CDN,ES,CAT r;
    class U2,CRT b;
    class INV,ORD s;`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "Search/filter diverse product catalog by keyword, category, brand, price, and rating.",
        "Add/update Shopping Cart across devices cleanly; preserve guest cart upon sign-in.",
        "Place orders atomically with guaranteed stock reservation (`never oversell`) + Order History tracking."
      ],
      nonFunctionalRequirements: [
        "**Search & Product View Latency:** `< 100 ms p95` across `100:1+` read/browse spikes.",
        "**Strict Inventory Accuracy (`CP`):** Strictly zero overselling even during 50k RPS flash sales.",
        "**High Availability for Browsing (`AP`):** Temporary minor staleness (`5s` rating/stock badge lag) acceptable on browse pages, never during final checkout!"
      ],
      assumptionsAndScope: [
        "*Illustrative design scale assumption:* `50M catalog SKUs`, `10M Daily Active Shoppers`, `1M daily orders (~12 orders/s avg, ~1,000+ checkouts/s flash sale bursts)`, `100k+ browse RPS`."
      ],
      capacityEstimation: [
        "**Read/Browse QPS (Illustrative):** `~100,000 RPS` hit CDN/Redis/Elasticsearch cleanly (never touching core SQL Checkout!).",
        "**Catalog Storage:** `50M SKUs × 4 KB JSON = ~200 GB` Document metadata + `~10 TB` CDN/S3 product photos.",
        "**Order & Reservation Storage:** `1M orders/day × 2 KB ≈ 2 GB/day` (~730 GB/year) -> cleanly sharded by `user_id` or `order_id`."
      ],
      apiDesign: [
        { method: "GET", endpoint: "/v1/search?q=headphones&brand=sony&max_price=5000", purpose: "Elasticsearch faceted full-text search returning ranked paginated SKU cards." },
        { method: "PUT", endpoint: "/v1/cart/items", purpose: "Idempotent cart quantity update stored inside Redis/DynamoDB KV." },
        { method: "POST", endpoint: "/v1/checkout (Idempotency-Key)", purpose: "Reserve inventory -> initialize Payment -> confirm Order cleanly." }
      ],
      databaseSchema: [
        { entity: "products (MongoDB + Elasticsearch mirror)", fields: "sku PK, title, category, price_minor, attributes_json, media_urls[]", notes: "Polymorphic specs indexed asynchronously in Elasticsearch via Kafka CDC." },
        { entity: "inventory (PostgreSQL ACID / Flash Redis Lua)", fields: "sku PK, available INT CHECK (>=0), reserved INT, version INT", notes: "Atomic `WHERE available >= qty` update prevents negative inventory completely!" },
        { entity: "orders & reservations (Sharded ACID SQL)", fields: "order_id PK, user_id, total_minor, status, hold_expires_at, idempotency_key UK", notes: "Sweeper job reclaims abandoned unpaid holds cleanly when `now > hold_expires_at`." }
      ],
      components: [
        { name: "Catalog & Faceted Search", responsibility: "Document DB + CDC Kafka -> Elasticsearch + CDN for rich browsing." },
        { name: "Shopping Cart Service", responsibility: "Fast Redis/DynamoDB KV store handling high item-add/remove churn & guest-to-user login merge." },
        { name: "Atomic Inventory Service", responsibility: "Enforces non-negative reservations via conditional SQL + Flash Sale Redis Lua quota gate." },
        { name: "Order & Payment Orchestrator", responsibility: "Executes Reserve -> Pay -> Confirm / Compensating Cancel Saga cleanly." }
      ],
      requestFlows: [
        {
          flowName: "Flash Sale Checkout (Reserve -> Pay -> Confirm/Rollback)",
          steps: [
            "1. User clicks Buy -> Checkout verifies SKU unit price directly from DB (ignores client-sent prices!).",
            "2. Inventory Service runs atomic Flash Lua decrement (`stock >= qty`) OR conditional SQL `SET available = available - qty, reserved = reserved + qty WHERE available >= qty`.",
            "3. Payment Gateway captures funds with Idempotency-Key -> Order flips `CONFIRMED` -> Outbox publishes `OrderConfirmed` to Warehouse & Email.",
            "4. If Payment fails or 10m expires -> Compensating release returns `reserved -> available` cleanly!"
          ]
        }
      ],
      scalingStrategy: [
        "Scale Read/Browse horizontally with **CDN + Multi-Region Read Replicas + Elasticsearch Shards**.",
        "For extreme single-SKU Flash Sales (all traffic hitting 1 iPhone SKU row!), partition stock quota (`1,000 units -> 10 sub-buckets × 100 units` in Redis/DB!) to eliminate single-row SQL lock contention!"
      ],
      cachingStrategy: [
        "Cache Product Details & Prices in Redis (`Cache-Aside` invalidated on merchant edit); keep product images 100% on **Edge CDN**.",
        "NEVER trust cached browse stock count blindly at final Checkout—always validate against authoritative Inventory DB/Lua lock!"
      ],
      failureHandling: [
        "**Abandonment After Reserve:** 10-minute reservation TTL sweeper returns `reserved` items automatically back to `available`.",
        "**Elasticsearch Outage:** Degrade gracefully to SKU ID / Category Redis browsing so Checkout keeps generating revenue!"
      ],
      bottlenecks: [
        "**Flash Sale Single-Row SQL Contention (`sku='IPHONE16'`):** Split hot flash inventory into `K` sub-buckets (`sku#0..sku#9`) OR gate via **Redis Atomic Lua + Token Bucket Waiting Room** cleanly!"
      ],
      securityAndReliability: [
        "**Never trust frontend prices or discounts!** Compute totals strictly server-side from authoritative Catalog DB inside Checkout.",
        "Rate-limit Flash Sale bots (`CAPTCHAs/Device risk + token buckets`) and enforce AuthN/AuthZ + TLS 1.3 everywhere."
      ],
      futureImprovements: [
        "Integrate Multi-Warehouse Split Shipments (picking closest regional warehouse minimizing shipping cost & delivery days)."
      ]
    },

    practicalExample: {
      scenario:
        "Implementing **Zero-Oversell Atomic Stock Reservation & Sharded Hot-SKU Flash Bucket Allocation** cleanly in Python.",
      walkthrough:
        "Notice two key patterns: atomic check-and-reserve with negative-stock guard, AND splitting 1 ultra-hot Flash-Sale SKU across `N` buckets to crush single-lock contention!",
      codeExamples: [
        {
          title: "flash_inventory.py — Atomic Reserve & Bucket Sharding",
          language: "python",
          caption: "Eliminates overselling AND single-row contention during Flash Sales cleanly.",
          code: `import threading


class ShardedFlashInventory:
    def __init__(self, total_stock: int, num_buckets: int = 8):
        base, rem = divmod(total_stock, num_buckets)
        # Split 1 hot SKU row across 8 independent locked buckets to boost 8x throughput!
        self.buckets = [base + (1 if i < rem else 0) for i in range(num_buckets)]
        self.locks = [threading.Lock() for _ in range(num_buckets)]

    def try_reserve(self, qty: int, user_hash: int) -> int | None:
        start = user_hash % len(self.buckets)
        for offset in range(len(self.buckets)):
            b = (start + offset) % len(self.buckets)
            with self.locks[b]:
                if self.buckets[b] >= qty:
                    self.buckets[b] -= qty
                    return b  # Returns winning bucket ID for later release if needed!
        return None  # All buckets empty -> Sold Out cleanly without overselling!`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Trust Frontend Cart Prices OR Check-Then-Decrement Stock",
        problem: "Accepting `{\"sku\": \"TV\", \"price\": 1}` from a modified JSON checkout request lets attackers buy ₹80,000 TVs for ₹1, while non-atomic stock updates oversell limited inventory!",
        languageNote: "Always re-price from server DB at checkout and reserve stock with a single atomic `WHERE available >= qty` condition.",
        languages: {
          python: {
            badTitle: "Client-Trusted Price + Racy Stock Read (Catastrophic Bug)",
            badCode: `total = sum(item["client_price"] * item["qty"] for item in req.items)
if db.get_stock(sku) >= qty:  # Race window!
    db.set_stock(sku, old - qty)`,
            whyBad: "Allows price tampering AND sells out-of-stock goods simultaneously.",
            goodTitle: "Server Authoritative Pricing + Atomic Conditional Reserve",
            goodCode: `total = sum(catalog.get_official_price(i.sku) * i.qty for i in req.items)
updated = db.execute("UPDATE inv SET avail = avail - %s WHERE sku=%s AND avail >= %s", (qty, sku, qty))`,
            whyGood: "Zero tampering + zero overselling guaranteed cleanly.",
            keyLines: [
              "Always re-fetch product prices server-side inside final Checkout."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Amazon, Flipkart Big Billion Days & Shopify Flash Drops",
        description: "Combines Edge CDN + Elasticsearch browsing, DynamoDB carts, Redis Waiting Rooms + Bucket-Sharded atomic inventory locks (`WHERE avail >= qty`), and Outbox-backed Saga payments."
      }
    ],

    advantages: [
      "Polyglot stores optimize browsing speed without sacrificing ACID checkout guarantees."
    ],

    limitations: [
      "Replicating Catalog JSON across MongoDB, Redis, and Elasticsearch briefly exhibits eventual consistency (5s delay on price/stock edits before search updates)."
    ],

    tradeOffs: [
      "**Pessimistic Reserve on Add-To-Cart vs At Checkout:** Locking finite sneakers the moment someone puts them in a Cart lets bots hoard stock cleanly for free! Production e-commerce reserves inventory **at Checkout Click** (`valid 10 min`), NOT on Add-To-Cart!"
    ],

    comparisons: [
      {
        title: "E-Commerce Storage Choices Across Domains",
        headers: ["Domain", "Database Choice", "Reason"],
        rows: [
          ["Catalog Specs", "MongoDB + CDN + Redis", "Polymorphic schema specs (`shoes vs laptops`) + blazing cache"],
          ["Product Search", "**Elasticsearch**", "Full-text typo tolerance + multi-facet price/rating filters"],
          ["Shopping Cart", "Redis / **DynamoDB KV**", "High churn guest/user cart merging & HA"],
          ["Inventory & Orders", "**ACID PostgreSQL / Flash Redis Lua**", "Atomic non-negative `WHERE avail >= qty` stock safety"]
        ]
      }
    ],

    commonMistakes: [
      "Reserving finite Flash-Sale stock on **`Add to Cart`** instead of **`Checkout Initiate`** (letting 1 user hold 50 items hostage without paying!).",
      "Using `SELECT stock` followed by `UPDATE stock` without an atomic condition -> classic overselling race.",
      "Trusting item prices sent inside checkout JSON requests from the frontend."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Concurrency",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Should an E-commerce System lock/reserve finite inventory on 'Add to Cart' or on 'Checkout Initiate', and why?",
        hint: "Reserve on **Checkout Initiate** (with a short 10-minute payment TTL)—locking on Add-To-Cart lets casual browsers and malicious bots hoard limited stock endlessly without buying!"
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design an E-commerce System (Amazon Lite): detail Catalog & Search architecture, Cart persistence, Zero-Oversell Flash Sale Inventory locking, Checkout Saga, and Scaling.",
        hint: "Cover Polyglot Storage (Mongo/Elastic/Redis/CDN/Postgres), atomic `WHERE avail >= qty` + sharded flash-SKU buckets, reservation TTL recovery, and server-side price verification."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How do you prevent overselling AND single-row SQL lock bottlenecks during an E-commerce Flash Sale?",
          answer:
            "Use an atomic conditional guard (`WHERE available >= qty`) instead of read-then-write, AND shard ultra-hot Flash-Sale SKU inventory across `K` sub-buckets (or atomic Redis Lua decrement) so writes spread across parallel locks safely."
        }
      ],
      fiveMark: `**E-Commerce System (Amazon Lite) Core Design:**
1. **Browse & Search (Read-Heavy):** Polymorphic product JSON in MongoDB synced via Kafka CDC to **Elasticsearch** for faceted search, hot product views in **Redis**, and heavy images on **CDN**.
2. **Cart Service:** Stored in high-availability Redis/DynamoDB KV supporting seamless guest-to-login merge.
3. **Oversell-Proof Checkout:** Re-computes official prices server-side, atomically moves stock \`available -> reserved\` on Checkout Initiate (10m TTL hold, or bucket-sharded Redis Lua on Flash Sales), triggers Idempotent Payment, and compensates automatically if unpaid.`,
      tenMark: `**1. Polyglot Architecture & Requirements:**
Separate \`100k+ RPS\` Browse/Search from strict **ACID Inventory/Orders**.

**2. Subsystem Breakdown:**
- **Catalog & Search:** Document DB -> Kafka -> Elasticsearch + Redis + CDN.
- **Cart:** DynamoDB/Redis KV cleanly isolated from inventory locks.
- **Inventory & Checkout Saga:** Conditional SQL reservation (\`WHERE avail >= qty\`) or sharded hot-SKU Redis Lua prevents overselling while keeping single-row flash bottlenecks distributed -> Idempotent Payment Capture -> Outbox \`OrderConfirmed\` to Warehouse/Shipping -> 10m TTL Sweeper reclaims abandoned holds.

**3. Security:**
Enforce server-side price calculation, rate-limiting against flash-sale bots, and AuthN/AuthZ ownership on orders.`
    },

    quickRevision: {
      oneMinuteSummary:
        "E-commerce HLD: Catalog = MongoDB + Elasticsearch + Redis + CDN; Cart = Redis/DynamoDB KV; Inventory = Reserve at Checkout (NOT Cart!) using atomic `WHERE avail >= qty` + sharded hot-SKU Flash buckets + 10m TTL sweeper; Checkout = Server pricing + Idempotent Payment.",
      keyDefinitions: [
        { term: "Atomic Stock Reservation", definition: "Conditional decrement `available -> reserved WHERE available >= qty` preventing negative oversell." },
        { term: "Hot-SKU Sharding", definition: "Splitting 1 flash-sale item's stock count across `K` buckets (`sku#0..sku#7`) to remove single-row lock contention." }
      ],
      keyPoints: [
        "Always compute order prices strictly on the server from authoritative DB.",
        "Reserve stock upon Checkout Initiate with a short TTL, never on Add-To-Cart."
      ],
      keyDifferences: [
        "Catalog Browse (`AP` Eventual Search + Cache) vs Inventory/Checkout (`CP` Strict Zero-Oversell ACID)."
      ]
    },

    references: [
      {
        title: "Designing Scalable E-Commerce Inventory & Flash Sales",
        publisher: "Distributed Systems Architecture Reference",
        note: "Patterns covering polyglot catalogs, sharded flash-sale inventory counters, and checkout reservation sagas."
      }
    ]
  },

  relatedTopics: ["unit-4-0", "unit-5-2", "unit-3-6", "unit-3-10"]
};

export default unit55;
