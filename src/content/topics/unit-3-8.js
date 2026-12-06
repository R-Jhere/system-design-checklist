const unit38 = {
  id: "unit-3-8",
  unitId: "unit-3",
  title: "ACID vs BASE",
  difficulty: "Intermediate",
  estimatedMinutes: 30,
  keywords: ["acid", "base", "atomicity", "consistency", "isolation", "durability", "eventual consistency"],
  syllabusAlignment: [
    "Database consistency & transaction models",
    "ACID vs BASE properties"
  ],

  sections: {
    introduction: {
      summary:
        "When you transfer ₹5,000 in a banking app, subtracting from Sender without adding to Receiver—even for a split crash second—would break legal financial records (**ACID required!**).\n\nWhen a YouTube video gets liked by 50,000 viewers in the same second, locking a single database table row across global data centers would freeze the entire app; showing `49,982` likes to User A and `50,000` one second later is completely acceptable (**BASE works brilliantly!**).",
      learningObjectives: [
        "Define all four **ACID** properties (**Atomicity, Consistency, Isolation, Durability**) and the real internal mechanisms behind them (WAL logs, Undo logs, MVCC, Locks).",
        "Define all three **BASE** properties (**Basically Available, Soft State, Eventual Consistency**).",
        "Understand why relational banks enforce ACID while large-scale social counters & distributed NoSQL choose BASE—and how modern apps **combine both**!"
      ]
    },

    prerequisites: [
      {
        topic: "Replication vs Sharding & CAP Theorem (unit-3-9, unit-3-10)",
        reason: "Network latency and multi-node replication force the trade-off between strict ACID locks and available eventual consistency (BASE)."
      }
    ],

    whyNeeded: {
      problem:
        "Applying strict multi-node distributed locking (`2-Phase Commit`) globally for view counts or chat typing status destroys latency and uptime whenever one replica slows down. Conversely, running eventual consistency on bank ledgers or stock inventory allows double-spending the same ₹1,000 twice!",
      solution:
        "**ACID** protects strict invariants (`money, inventory, bookings`), while **BASE** maximizes uptime and write throughput where temporary staleness (`1–2 seconds`) converges cleanly without harm."
    },

    analogy: {
      title: "Signed Notary Real Estate Deed vs Viral Stadium Scoreboard",
      story:
        "- **ACID = Buying a House at the Notary Office:** Either *every* signature, deed stamp, and bank wire clears together cleanly (**Atomicity**), property rules stay legal (**Consistency**), two buyers cannot simultaneously buy the exact same house (**Isolation**), and once notarized, burning down one branch never erases the permanent vault record (**Durability**).\n- **BASE = Updating Twitter View Counts Across Stadiums:** Every gate clicks its local counter immediately so fans never wait (**Basically Available**); regional boards read slightly different totals for 2 seconds while syncing (**Soft State**); once the crowd settles, every scoreboard displays the exact converged count (**Eventual Consistency**).",
      mapping:
        "**All-or-nothing locked vault transfer** = ACID. **Always-responsive async convergence** = BASE."
    },

    simpleExplanation:
      "Break down every letter clearly:\n\n### ACID (Relational / Strict Transactional Model — PostgreSQL, MySQL, Oracle)\n- **A — Atomicity ('All or Nothing'):** Every step inside `BEGIN ... COMMIT` succeeds together, or Undo logs roll everything back completely on any failure/crash.\n- **C — Consistency (Valid Invariants):** Constraints (`CHECK balance >= 0`, `FOREIGN KEY`, double-entry sums = 0) move DB only from one legal state to another.\n- **I — Isolation (Safe Concurrency):** Two simultaneous transactions cannot corrupt each other via **Locks** or **MVCC** snapshots (`READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`).\n- **D — Durability (Survives Power Loss):** Committed changes flush to **Write-Ahead Log (WAL)** on disk *before* returning `COMMIT OK`.\n\n### BASE (Distributed / High-Availability Model — Cassandra, DynamoDB default)\n- **BA — Basically Available:** System keeps accepting reads and writes across healthy nodes even if some replicas lag or disconnect.\n- **S — Soft State:** Replicated state may change in the background without new user input (as async replication syncs catch up).\n- **E — Eventual Consistency:** Stop writing for a moment, and all replicas *eventually* converge to the exact same value using timestamps (`LWW`), vector clocks, or CRDTs!",

    formalDefinition:
      "**ACID** (Atomicity, Consistency, Isolation, Durability) guarantees strict single-copy transactional correctness, whereas **BASE** (Basically Available, Soft State, Eventual Consistency) relaxes immediate global consistency across distributed nodes to achieve high availability and low-latency horizontal scale.",

    howItWorks: [
      {
        step: "Step 1 — How ACID Enforces Safety Internally (WAL + MVCC)",
        detail: "Write changes append safely to disk WAL first (**Durability**), undo records revert half-finished crashes (**Atomicity**), and row locks / MVCC snapshots block conflicting concurrent edits (**Isolation**)."
      },
      {
        step: "Step 2 — How BASE Scales & Converges (Async Replication + Conflict Resolution)",
        detail: "Local coordinator node accepts writes immediately cleanly (**Basically Available**) and propagates deltas asynchronously; diverging updates reconcile later via Last-Write-Wins timestamps, CRDT counters, or read repair (**Eventual Consistency**)."
      },
      {
        step: "Step 3 — Pair ACID Micro-Ledgers With BASE Feeds Safely",
        detail: "In one e-commerce checkout: **Order + Payment + Inventory Stock** run inside strict **ACID**, while **Trending Product Views + Search Index** update asynchronously via **BASE**!"
      }
    ],

    diagrams: [
      {
        title: "ACID Strict Transaction vs BASE Convergent Replication",
        caption: "ACID locks and flushes Write-Ahead Log before committing; BASE acknowledges quickly and converges replicas asynchronously.",
        walkthrough: "Look at response timing: ACID waits for lock + WAL durability guarantee; BASE acknowledges on fast quorum/local node and syncs replicas in background.",
        chart: `flowchart TD
    subgraph ACID["ACID (Strict Integrity: Banking / Stock)"]
      direction LR
      A1["BEGIN TXN"] --> A2["Lock / MVCC Check\n+ Write WAL Log"] --> A3["COMMIT All-or-Nothing"]
    end

    subgraph BASE["BASE (High Availability: Social / Telemetry)"]
      direction LR
      B1["Fast Write to Node A\nImmediate 200 OK"] --> B2["Async Sync to Node B & C\n(Temporary Lag)"] --> B3["All Nodes Converge\n(Eventually Consistent)"]
    end

    ACID ~~~ BASE

    classDef a fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef b fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class A1,A2,A3 a;
    class B1,B2,B3 b;`
      }
    ],

    practicalExample: {
      scenario:
        "Preventing a **Lost Update / Double-Spend Race** on Bank Balance transfers via **ACID SQL Transaction (`SELECT ... FOR UPDATE`)** vs safe **BASE View Counter Convergence**.",
      walkthrough:
        "Compare ACID strict row locking ensuring balances never drop below zero against a commutative BASE counter merge (OR G-Counter CRDT) where nodes sync cleanly without locking.",
      multiLangExamples: [
        {
          title: "ACID Transfer Guard vs Commutative BASE Merge (Python / SQL)",
          description: "Shows atomic locked transfer checking balance invariants vs order-independent BASE node counter merge.",
          languageNote:
            "SQL databases use `BEGIN ... SELECT FOR UPDATE ... COMMIT` for ACID; distributed NoSQL counters merge per-node increments monotonically (`max(local, remote)`) so messages can arrive in any order cleanly.",
          languages: {
            python: {
              title: "acid_vs_base.py — Strict Lock Transfer vs Convergent G-Counter",
              code: `# 1. ACID BANK TRANSFER (Strict Locking + All-or-Nothing Rollback)
def acid_transfer(accounts: dict, locks: dict, sender: str, recv: str, amt: float):
    first, second = sorted([sender, recv])  # Canonical order prevents deadlock
    with locks[first], locks[second]:
        if accounts[sender] < amt:
            raise ValueError("Insufficient balance — full rollback!")
        accounts[sender] -= amt
        accounts[recv] += amt


# 2. BASE CONVERGENT COUNTER (Commutative max() Merge Across Replicas)
def merge_base_views(replica_a: dict[str, int], replica_b: dict[str, int]) -> dict[str, int]:
    # Each node tracks its own increments; merging takes max per origin node!
    nodes = set(replica_a) | set(replica_b)
    return {n: max(replica_a.get(n, 0), replica_b.get(n, 0)) for n in nodes}`,
              explanation: "Notice `acid_transfer` prevents negative balances cleanly across threads, while `merge_base_views` lets Replica A and Replica B accept increments offline and converge to the exact same sum (`sum(merged.values())`) regardless of network order!",
              keyLines: [
                "ACID sorts lock keys (`sorted([sender, recv])`) and verifies invariants before mutating.",
                "BASE `max()` merge (G-Counter CRDT) guarantees eventual convergence cleanly without cross-region locks."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Use Eventual Consistency (BASE) for Inventory/Wallet Deducts",
        problem: "Reading an out-of-date eventual replica showing `balance = ₹1000` while another region already spent ₹1000 allows the user to double-spend `₹2000`!",
        languageNote: "Route money, bookings, and finite stock through strict ACID primary reads/locks.",
        languages: {
          python: {
            badTitle: "Double-Spend via Unsynchronized Eventual Read",
            badCode: `# Reads stale lagging replica, sees ₹1000 twice concurrently!
bal = lagging_replica.get_balance(user_id)
if bal >= 1000:
    write_debit(user_id, 1000)`,
            whyBad: "Stale replica reads break invariant `balance >= 0`, causing financial fraud.",
            goodTitle: "Strict Atomic Conditional UPDATE Inside ACID DB",
            goodCode: `# Single atomic DB statement fails cleanly if committed balance < amount!
rows = db.execute(
    "UPDATE wallets SET bal = bal - %s WHERE id = %s AND bal >= %s",
    (amt, uid, amt),
)`,
            whyGood: "Database row lock + check guarantees zero double-spending even under 1,000 parallel requests.",
            keyLines: [
              "Money, tickets, and stock ALWAYS belong on strict ACID guarantees."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "PostgreSQL Financial Ledgers (ACID) + Cassandra Telemetry/Views (BASE)",
        description: "Uber, Amazon, and Netflix use **PostgreSQL / Spanner (ACID)** for payments, billing, and trip receipts while running **Cassandra / DynamoDB (BASE)** for massive-scale GPS history logs, clickstreams, and view counters."
      }
    ],

    advantages: [
      "**ACID:** Rock-solid correctness, zero anomalies on concurrent writes, effortless financial auditing.",
      "**BASE:** Ultra-high write throughput, high availability during partial network splits, linear multi-region horizontal scalability."
    ],

    limitations: [
      "**ACID:** Cross-region locking adds latency and hurts availability under network partitions (CP behavior).",
      "**BASE:** Application developers must tolerate temporary stale reads and design conflict-safe idempotent updates."
    ],

    tradeOffs: [
      "**Modern Hybrid Reality:** Note that 'BASE vs SQL' is no longer black-and-white—distributed NewSQL (**Google Spanner / CockroachDB**) achieves distributed ACID via Raft+TrueTime at higher write latency, while MongoDB/DynamoDB now offer opt-in ACID transactions!"
    ],

    comparisons: [
      {
        title: "ACID vs BASE — Complete Comparison",
        headers: ["Dimension", "ACID", "BASE"],
        rows: [
          ["Acronym", "**A**tomicity, **C**onsistency, **I**solation, **D**urability", "**B**asically **A**vailable, **S**oft State, **E**ventual Consistency"],
          ["Priority (CAP)", "Strong **Consistency** (`CP`)", "High **Availability** & Partition Speed (`AP`)"],
          ["Concurrency Control", "Locks, MVCC snapshots, WAL logs", "Optimistic, CRDTs, Last-Write-Wins, async replication"],
          ["Latency & Scaling", "Harder to scale writes across continents cleanly", "Fast local writes, easy multi-region scale"],
          ["Typical Systems", "PostgreSQL, MySQL, Oracle, SQL Server", "Cassandra, DynamoDB (eventual), Riak"],
          ["Best Fit For", "Bank ledgers, Stock trades, Ticket bookings, Order billing", "View counts, Social feeds, Sensor telemetry, Cart analytics"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking *'Consistency'* in ACID means the exact same thing as *'Consistency'* in CAP Theorem! In **ACID**, `C` means obeying DB invariants (`CHECK`, foreign keys, valid balances). In **CAP**, `C` means Linearizability (every replica shows the exact same latest write immediately!).",
      "Assuming all NoSQL databases can NEVER do ACID—modern MongoDB and DynamoDB support multi-item transactions (`ACID` opt-in at performance cost)!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "How does 'Consistency' in ACID differ from 'Consistency' in the CAP Theorem?",
        hint: "ACID Consistency means obeying database integrity rules/invariants (foreign keys, non-negative balance); CAP Consistency means Linearizability across replicas (every read returns the latest write)."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare ACID and BASE transaction models with real-world examples showing where each is mandatory vs risky.",
        hint: "Explain all 4 ACID + 3 BASE properties, show WAL/locking vs async convergence, and map Bank/Booking (ACID) vs Views/Feeds (BASE)."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Expand ACID and BASE.",
          answer:
            "**ACID** = Atomicity, Consistency, Isolation, Durability (strict transactional guarantees). **BASE** = Basically Available, Soft State, Eventual Consistency (availability-first distributed convergence)."
        }
      ],
      fiveMark: `**ACID vs BASE:**
- **ACID (Relational / Strict):**
  - *Atomicity:* All ops succeed or full rollback. *Consistency:* Invariants remain valid. *Isolation:* Concurrent transactions stay independent (MVCC/Locks). *Durability:* WAL persists commits across crashes.
  - *Use for:* Banking, payments, ticket bookings.
- **BASE (Distributed / AP):**
  - *Basically Available:* Responds even during partial node failures. *Soft State:* State converges in background. *Eventual Consistency:* All replicas agree once writes pause.
  - *Use for:* Likes, views, social timelines, logs.`,
      tenMark: `**1. Overview:**
ACID and BASE sit at opposite ends of the distributed consistency-vs-availability spectrum.

**2. Deep Dive — ACID:**
Guarantees **Atomicity** (undo log rollback), **Consistency** (constraints & invariants), **Isolation** (row locks / MVCC snapshots preventing dirty/phantom reads), and **Durability** (disk Write-Ahead Log prior to commit acknowledgement). Ideal for ledgers, inventory, and reservations.

**3. Deep Dive — BASE:**
Guarantees **Basically Available** fast responses, **Soft State** undergoing async sync, and **Eventual Consistency** converging via timestamps or CRDTs. Enables massive multi-region write scalability for analytics, feeds, and likes.

**4. Crucial Terminology Warning & Practical Hybrid:**
Unlike CAP Linearizability, ACID \`C\` enforces business invariants. Real large-scale platforms run **both**: PostgreSQL ACID for checkout/payments and Cassandra/Redis BASE for feeds and engagement telemetry.`
    },

    quickRevision: {
      oneMinuteSummary:
        "ACID = Atomicity, Consistency, Isolation, Durability (locks + WAL for money/orders). BASE = Basically Available, Soft State, Eventual Consistency (always-up async convergence for likes/feeds/logs). Warning: ACID 'C' (valid invariants) != CAP 'C' (linearizable reads)!",
      keyDefinitions: [
        { term: "WAL (Write-Ahead Log)", definition: "Append-only disk log ensuring committed ACID transactions survive crashes (**Durability**)." },
        { term: "Eventual Consistency", definition: "Guarantee that given no new updates, all replicas converge to identical state." }
      ],
      keyPoints: [
        "Use ACID for payments, bookings, and finite inventory; BASE for views, likes, logs, feeds.",
        "ACID 'C' = DB invariant validity; CAP 'C' = Linearizability across distributed nodes."
      ],
      keyDifferences: [
        "Immediate strict single-truth safety (ACID) vs Always-available asynchronous convergence (BASE)."
      ]
    },

    references: [
      {
        title: "Designing Data-Intensive Applications",
        publisher: "Martin Kleppmann (O'Reilly)",
        note: "Chapter 7 & 9: ACID isolation levels, WAL durability, linearizability, and eventual consistency."
      }
    ]
  },

  relatedTopics: ["unit-3-9", "unit-3-10", "unit-4-0", "unit-5-2"]
};

export default unit38;
