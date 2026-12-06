const unit40 = {
  id: "unit-4-0",
  unitId: "unit-4",
  title: "Four Types of NoSQL Databases",
  difficulty: "Beginner",
  estimatedMinutes: 35,
  keywords: ["nosql", "key value", "document", "column family", "graph database", "mongodb", "cassandra", "neo4j"],
  syllabusAlignment: [
    "NoSQL database models & access patterns",
    "Key-Value, Document, Column-Family & Graph stores"
  ],

  sections: {
    introduction: {
      summary:
        "Relational SQL databases (PostgreSQL, MySQL) store structured rows in strict normalized tables joined by foreign keys. That model works wonderfully for banking and bookings—yet struggles when storing rapidly changing nested product attributes, 500,000 sensor writes per second across data centers, or 6-hop social friend recommendations!\n\n**NoSQL ('Not Only SQL') Databases** break free from rigid single-schema tables into **four specialized data models**—each built around one specific access pattern.",
      learningObjectives: [
        "Explain all **four types of NoSQL databases**: **Key-Value**, **Document**, **Wide-Column (Column-Family)**, and **Graph**.",
        "Map each store to its exact internal data layout, query pattern strength, real engines (`Redis/DynamoDB`, `MongoDB`, `Cassandra/HBase`, `Neo4j`), and anti-patterns.",
        "Choose thoughtfully between SQL (Relational) vs the 4 NoSQL categories without hype or mismatches."
      ]
    },

    prerequisites: [
      {
        topic: "ACID vs BASE & Replication vs Sharding (unit-3-8, unit-3-10)",
        reason: "NoSQL systems achieve effortless horizontal scaling by designing partition keys and trade-offs around query access patterns."
      }
    ],

    whyNeeded: {
      problem:
        "Storing e-commerce product catalogs where TVs have `refresh_hz`, Shoes have `uk_size`, and Books have `isbn` inside 40 sparse nullable SQL columns or slow EAV joins turns simple reads into painful schema migrations. Worse, running a 5-hop *'friends-of-friends who like Jazz'* SQL `SELF JOIN` melts down under millions of edges!",
      solution:
        "Each NoSQL family tailors its storage engine cleanly: **Key-Value** (`O(1)` lookup by ID), **Document** (flexible self-contained JSON trees), **Column-Family** (high-speed append writes grouped by partition + clustering sort), and **Graph** (index-free adjacency pointers for deep traversals)."
    },

    analogy: {
      title: "Four Different Physical Filing Systems",
      story:
        "- **Key-Value = Coat Check Counter:** Hand ticket `#42`, get back your sealed bag instantly (`O(1)`). Staff never peek inside the bag to filter coats by color!\n- **Document = Self-Contained Patient File Folder (`JSON`):** Each folder holds arbitrary nested pages (allergies, 3 visits, 2 X-rays) tailored to that exact patient—no blank spreadsheets needed!\n- **Column-Family (Wide-Column) = Sorted Time-Series Logbook Shelved by User:** Find shelf `device_77` -> immediately read all timestamped rows sorted in disk order without scanning unrelated sensors!\n- **Graph = Corkboard With Yarn Strings (`Nodes` & `Edges`):** Follow yarn directly from `Asha -> WorksAt -> Razorpay -> Friend -> Rohan` in nanoseconds without scanning the whole board!",
      mapping:
        "**Coat ticket** = Key-Value. **JSON folder** = Document. **Partition + sorted timestamp shelf** = Wide-Column. **Corkboard + yarn pointers** = Graph."
    },

    simpleExplanation:
      "Master every detail of all four NoSQL models:\n\n1. **Key-Value Store (`Redis`, `DynamoDB` basic, `Memcached`):**\n- **Model:** Giant distributed Hash Table mapping opaque `key -> value` (`O(1)`).\n- **Best For:** Sessions, Feature Flags, Rate Limiters, Shopping Carts, Caching.\n- **Limitation:** Cannot efficiently query or filter inside opaque values without secondary indexes.\n\n2. **Document Store (`MongoDB`, `Couchbase`, `Firestore`):**\n- **Model:** Stores hierarchical **JSON / BSON documents** grouped into collections, indexing nested fields natively.\n- **Best For:** E-commerce Product Catalogs (polymorphic specs), CMS articles, User Profiles.\n- **Limitation:** Weak multi-collection joins—query performance depends on embedding co-read sub-objects thoughtfully (watch document max size limits like 16 MB in MongoDB!).\n\n3. **Column-Family / Wide-Column (`Apache Cassandra`, `HBase`, `ScyllaDB`):**\n- **Model:** Sparse 2-level map: `RowKey (PartitionKey + ClusteringKey) -> { columnName: value }`, persisted on LSM-Trees optimized for blazing sequential disk writes!\n- **Best For:** IoT telemetry, Chat history messages (`partition=room_id, clustering=ts DESC`), Audit logs, Uber GPS trails.\n- **Rule of Thumb:** Design tables **per query** (*query-first modeling*), not normalized entities!\n\n4. **Graph Database (`Neo4j`, `Amazon Neptune`):**\n- **Model:** First-class **Nodes** (entities with properties) + directed typed **Edges** (relationships) storing direct pointer links (*Index-Free Adjacency*).\n- **Best For:** Fraud detection rings, Social friend graphs, Recommendation engines (*'Customers who bought X also bought Y'*), RBAC permission graphs.",

    formalDefinition:
      "**NoSQL Databases** are non-relational distributed data stores classified into four primary data models—**Key-Value**, **Document**, **Column-Family (Wide-Column)**, and **Graph**—trading arbitrary ad-hoc relational joins for flexible schemas, specialized traversal speeds, and horizontal write scale.",

    howItWorks: [
      {
        step: "Step 1 — Match Access Pattern First",
        detail: "Identify whether queries look up 1 ID (`Key-Value`), fetch rich flexible trees (`Document`), append massive ordered time-series logs (`Column-Family`), or traverse multi-hop relationships (`Graph`)."
      },
      {
        step: "Step 2 — Use LSM-Trees & Partition Keys in Wide-Column Stores",
        detail: "Cassandra writes straight to append-only MemTable + CommitLog in RAM -> flushes immutable SSTables sequentially, avoiding random disk seeks for write-heavy workloads!"
      },
      {
        step: "Step 3 — Watch Embedding vs Referencing Limits in Document DBs",
        detail: "Embed bounded sub-arrays (`shippingAddresses` inside `User`), *but* NEVER embed unbounded arrays (`all 500,000 comments` inside `Post`)—split unbounded lists into referenced collections!"
      }
    ],

    diagrams: [
      {
        title: "Choosing Between Relational SQL & All 4 NoSQL Models",
        caption: "Match your dominant query access pattern directly to the specialized storage engine.",
        walkthrough: "Look at each leaf branch: Financial ACID joins stay in SQL, while opaque ID lookup (KV), flexible trees (Document), append streams (Column-Family), and multi-hop links (Graph) fit their respective NoSQL engine.",
        chart: `flowchart TD
    Q{"Primary Data & Access Pattern?"} -->|Strict Joins & Money ACID| SQL["Relational SQL\nPostgreSQL / MySQL"]
    Q -->|O(1) Lookup by Unique Key| KV["1. Key-Value\nRedis · DynamoDB"]
    Q -->|Flexible Nested JSON Trees| DOC["2. Document\nMongoDB · Firestore"]
    Q -->|Massive Ordered Append Streams| COL["3. Column-Family\nCassandra · HBase"]
    Q -->|Multi-Hop Relationship Traversal| GR["4. Graph DB\nNeo4j · Neptune"]

    classDef q fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef s fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    classDef n fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class Q q;
    class SQL s;
    class KV,DOC,COL,GR n;`
      }
    ],

    practicalExample: {
      scenario:
        "Comparing concrete data modeling across **Document (MongoDB product catalog)**, **Wide-Column (Cassandra chat history partition + clustering)**, and **Graph (Neo4j Cypher fraud/friend traversal)**.",
      walkthrough:
        "Notice how Cassandra's `PRIMARY KEY ((channel_id), message_ts) WITH CLUSTERING ORDER BY (message_ts DESC)` turns *'fetch latest 50 chat messages'* into one blazing sequential slice read!",
      codeExamples: [
        {
          title: "nosql_models_compared.txt — Document vs Cassandra CQL vs Neo4j Cypher",
          language: "sql",
          caption: "Each engine expresses its exact access strength cleanly in ~5 lines.",
          code: `-- 1. DOCUMENT STORE (MongoDB BSON Product with polymorphic specs)
{
  "_id": "sku-901",
  "category": "Laptop",
  "price": 74999,
  "specs": { "cpu": "M3", "ram_gb": 16, "ports": ["USB-C", "HDMI"] }
}

-- 2. WIDE-COLUMN STORE (Cassandra CQL: Partition by channel, sort newest first!)
CREATE TABLE chat_messages (
  channel_id TEXT,
  msg_ts TIMESTAMP,
  sender_id TEXT,
  body TEXT,
  PRIMARY KEY ((channel_id), msg_ts)
) WITH CLUSTERING ORDER BY (msg_ts DESC);

-- 3. GRAPH DATABASE (Neo4j Cypher: 2-hop friend recommendations in O(degree))
MATCH (u:User {id: "u1"})-[:FRIEND]->()-[:FRIEND]->(suggestion:User)
WHERE NOT (u)-[:FRIEND]->(suggestion) AND suggestion <> u
RETURN suggestion.name LIMIT 5;`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Unbounded Embedded Arrays in Document DBs vs Separate Referenced Collection",
        problem: "Embedding every incoming comment inside the parent `Post` MongoDB document eventually hits the **16 MB document cap**, slows every read/update, and rewrites huge blocks on disk!",
        languageNote: "Embed *bounded* 1-to-few sub-objects (`Order -> Items`), reference *unbounded* 1-to-millions lists (`Post -> Comments`).",
        languages: {
          python: {
            badTitle: "Unbounded Array Growth Inside 1 Document",
            badCode: `# Grows past 16MB BSON limit when viral post receives 200,000 comments!
posts.update_one({"_id": post_id}, {"$push": {"comments": new_comment}})`,
            whyBad: "Crashes writes once document crosses 16 MB; loading just title downloads megabytes.",
            goodTitle: "Bounded Embed + Referenced Comments Collection",
            goodCode: `# Embed small count/preview on Post; store paginated comments with indexed post_id!
comments.insert_one({"post_id": post_id, "created_at": now, "text": text})`,
            whyGood: "O(1) document growth per post + fast paginated indexed reads.",
            keyLines: [
              "Rule: Embed 1-to-Few (`OrderItems`); Reference 1-to-Millions (`Comments`, `Followers`)."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Polyglot Persistence in Real Platforms",
        description: "Amazon/Netflix run **Polyglot Persistence**: PostgreSQL for billing, **DynamoDB/Redis (KV)** for carts & sessions, **Cassandra (Wide-Column)** for viewing telemetry/histories, **MongoDB (Document)** for diverse metadata catalogs, and **Neo4j (Graph)** for fraud/recommendations."
      }
    ],

    advantages: [
      "Schema agility (Document), sub-ms key lookup (KV), extreme append write scale (Column-Family), and constant-time deep hop traversals (Graph)."
    ],

    limitations: [
      "Limited ad-hoc `JOIN` flexibility compared to SQL—choosing the wrong NoSQL model makes simple queries painful (`Cassandra` breaks if you filter by non-partition columns!)."
    ],

    tradeOffs: [
      "**SQL First, Specialized NoSQL Deliberately:** Never pick NoSQL solely because 'SQL won't scale'—pick a NoSQL store when your *data shape* (graphs, variable trees, time-series appends, ephemeral KV) actively fits that storage engine."
    ],

    comparisons: [
      {
        title: "All Four Types of NoSQL Databases Compared",
        headers: ["Type", "Data Representation", "Example Engines", "Superpower", "Anti-Pattern / Avoid When"],
        rows: [
          ["**Key-Value**", "Opaque `Key -> Blob` hash", "Redis, DynamoDB (KV), Memcached", "`O(1)` blazing point reads/writes", "Complex secondary range/field filters"],
          ["**Document**", "JSON / BSON flexible trees", "MongoDB, Couchbase, Firestore", "Evolving nested object schemas", "Heavy multi-table normalized relational joins"],
          ["**Column-Family**", "Partition Key + Sorted Columns", "Cassandra, HBase, ScyllaDB", "Massive write throughput & ordered logs", "Arbitrary ad-hoc queries on unindexed columns"],
          ["**Graph**", "Nodes + Direct Edge pointers", "Neo4j, Amazon Neptune", "Multi-hop social / fraud traversals", "Bulk tabular analytics & large binary blobs"]
        ]
      }
    ],

    commonMistakes: [
      "Modeling **MongoDB** documents with unbounded growing arrays (`likes[]`, `logs[]`) hitting the 16 MB BSON ceiling.",
      "Treating **Column-Family (Cassandra)** like column-oriented analytical OLAP Parquet/ClickHouse! Wait: **Cassandra is partitioned row/wide-column OLTP** optimized by Partition Key, NOT a general BI warehouse!",
      "Picking NoSQL blindly for financial banking ledgers instead of Relational ACID SQL."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Match these 4 use cases to the best NoSQL type: (a) User Sessions, (b) Product Catalog with varied specs, (c) Fraud Ring Detection, (d) IoT Sensor Stream Logs.",
        hint: "(a) Key-Value, (b) Document, (c) Graph, (d) Column-Family."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare all four types of NoSQL databases with storage model, example systems, and ideal/avoid workloads.",
        hint: "Cover Key-Value (Redis), Document (MongoDB), Column-Family (Cassandra), Graph (Neo4j) + 4-row matrix."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "List the 4 types of NoSQL databases with one example each.",
          answer:
            "1) **Key-Value** (`Redis`), 2) **Document** (`MongoDB`), 3) **Column-Family / Wide-Column** (`Apache Cassandra`), and 4) **Graph** (`Neo4j`)."
        }
      ],
      fiveMark: `**Four Types of NoSQL Databases:**
1. **Key-Value (Redis, DynamoDB):** Maps keys to values in \`O(1)\`. Ideal for caches, sessions, rate limits. Avoid for rich field filtering.
2. **Document (MongoDB, Firestore):** Stores flexible self-contained JSON/BSON documents. Ideal for catalogs & CMS; avoid heavy relational joins or unbounded arrays >16 MB.
3. **Column-Family (Cassandra, HBase):** Stores partition-key + clustering-sorted wide rows backed by LSM-Trees. Ideal for huge IoT/chat logs.
4. **Graph (Neo4j, Neptune):** Stores nodes and direct pointer edges (\`index-free adjacency\`). Ideal for social networks & fraud detection.`,
      tenMark: `**1. Rise of Polyglot Persistence:**
Instead of forcing every workload into rigid SQL tables, modern systems select storage engines matching access patterns across 4 NoSQL models alongside Relational SQL.

**2. Deep Dive Into All Four Models:**
- **Key-Value (\`Redis\`):** Distributed hash map; \`O(1)\` gets/puts for sessions, carts, tokens.
- **Document (\`MongoDB\`):** Hierarchical JSON/BSON allowing dynamic schemas (product specs); remember bounded embeds vs referenced large collections.
- **Column-Family (\`Cassandra\`):** \`PRIMARY KEY ((partition_key), clustering_col)\` backed by append-only LSM-Trees scales write-heavy chat/telemetry linearly across regions.
- **Graph (\`Neo4j\`):** First-class edges traverse 5-hop friend/fraud paths in constant local neighborhood time instead of exponential SQL self-joins.

**3. Summary Matrix & Caution:**
Keep ACID ledgers and complex normalized integrity inside Relational SQL; adopt specific NoSQL engines when their specific read/write model creates clear wins.`
    },

    quickRevision: {
      oneMinuteSummary:
        "4 NoSQL types: Key-Value (Redis -> O(1) lookup), Document (MongoDB -> nested JSON), Column-Family (Cassandra -> partition+clustering fast writes), Graph (Neo4j -> fast multi-hop edges). Always embed bounded, reference unbounded arrays.",
      keyDefinitions: [
        { term: "Key-Value DB", definition: "Hash-indexed `key -> blob` store (`Redis`, `DynamoDB`)." },
        { term: "Document DB", definition: "JSON/BSON schema-flexible store (`MongoDB`)." },
        { term: "Column-Family DB", definition: "Partition + sorted clustering wide-row LSM store (`Cassandra`)." },
        { term: "Graph DB", definition: "Node-and-edge store using index-free adjacency (`Neo4j`)." }
      ],
      keyPoints: [
        "Avoid >16MB unbounded arrays inside single MongoDB documents.",
        "Use Polyglot Persistence: keep financial payments in SQL while putting logs/graphs in NoSQL."
      ],
      keyDifferences: [
        "Query by ID (KV) vs Query nested doc (Document) vs Time-sorted partition stream (Wide-Column) vs Multi-hop links (Graph)."
      ]
    },

    references: [
      {
        title: "NoSQL Distilled & Designing Data-Intensive Applications",
        publisher: "Pramod Sadalage & Martin Fowler / Martin Kleppmann",
        note: "Chapter 2 (Data Models): Relational, Document, Graph, Key-Value, and Column-Family storage."
      }
    ]
  },

  relatedTopics: ["unit-3-8", "unit-3-9", "unit-3-10", "unit-5-6"]
};

export default unit40;
