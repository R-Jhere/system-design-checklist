const unit39 = {
  id: "unit-3-9",
  unitId: "unit-3",
  title: "CAP Theorem",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["cap theorem", "consistency", "availability", "partition tolerance", "cp", "ap", "pacelc"],
  syllabusAlignment: [
    "Distributed systems theory",
    "CAP Theorem & CP vs AP trade-offs"
  ],

  sections: {
    introduction: {
      summary:
        "Imagine two database servers—Mumbai Node A and London Node B—connected by an undersea fiber cable. Suddenly, a shark or router glitch severs the network cable between them (**Network Partition `P`**), yet users are STILL connected to Mumbai and London separately!\n\nAt that exact moment, what should your distributed database do? **Reject requests on isolated nodes until healed so nobody ever reads stale data (`CP`)**, OR **keep accepting requests on both sides even if Mumbai and London briefly disagree (`AP`)**? That unavoidable choice is **Brewer's CAP Theorem**!",
      learningObjectives: [
        "Define **Consistency (`C` — Linearizability)**, **Availability (`A`)**, and **Partition Tolerance (`P`)** accurately.",
        "Explain why distributed systems CANNOT 'drop `P`' (`CA` over a network is a myth!), forcing an explicit choice between **`CP`** and **`AP`** *during* a partition.",
        "Classify real stores (**ZooKeeper/Etcd/HBase = CP**, **Cassandra/DynamoDB = configurable AP**) cleanly.",
        "Explain **PACELC** (`If Partition -> A vs C; Else normally -> Latency vs Consistency`) cleanly for extra exam credit."
      ]
    },

    prerequisites: [
      {
        topic: "ACID vs BASE (unit-3-8)",
        reason: "CAP Theorem explains *why* multi-node distributed systems cannot maintain 100% immediate consistency AND 100% availability simultaneously when networks split."
      }
    ],

    whyNeeded: {
      problem:
        "Stakeholders often ask engineers for a multi-region distributed database that is *'always online globally, always 100% consistent everywhere instantaneously, AND survives any network cable outage'*—which is mathematically **impossible**!",
      solution:
        "**CAP Theorem** gives architects precise mathematical clarity: because **network partitions (`P`) always happen eventually**, decide explicitly ahead of time *which side fails cleanly under partition*—**consistency/correctness (`CP`)** for banking/locks vs **uptime (`AP`)** for shopping carts & feeds!"
    },

    analogy: {
      title: "Two Bank Branches When Phone Lines Go Down",
      story:
        "Two branches share one ledger (you start with `₹10,000`). Suddenly, the phone/internet cable connecting Branch A and Branch B cuts (**Partition `P`**!). Now you walk into Branch B to withdraw `₹10,000`:\n- **Choose `CP` (Consistent, Not Available):** Branch B refuses your withdrawal (*'Sorry, network offline — cannot verify Branch A didn't just spend that ₹10,000!'*). Zero risk of overdraft/stale balance, *at the cost of temporary outage*.\n- **Choose `AP` (Available, Temporarily Stale):** Branch B lets both branches stay open and accept transactions (*100% Uptime!*), risking that Branch A and Branch B diverge briefly until lines heal and reconcile conflicts (**Last-Write-Wins / Merging**).",
      mapping:
        "**Cut cable between branches** = Network Partition (`P`). **Refuse until verified** = `CP` (Consistency over Availability). **Stay open & reconcile later** = `AP` (Availability over Consistency)."
    },

    simpleExplanation:
      "Lock down the exact definitions and the famous myth:\n\n1. **The Three Letters:**\n- **C — Consistency (Linearizability):** Every read returns the *exact most recent write* (or an error). All nodes look like one single shared atomic copy!\n- **A — Availability:** Every non-failing node *must* return a valid non-error response to every request (no hanging or throwing `503 Unavailable`).\n- **P — Partition Tolerance:** The cluster continues operating despite dropped or delayed network packets between nodes.\n\n2. **The Biggest Myth (`\"Pick Any Two: CA, CP, or AP\"`):**\nIn ANY multi-node networked system, **cables WILL cut and switches WILL drop packets—you CANNOT opt out of `P`!** Only a single-server un-replicated database on 1 machine is `CA` (no network partition exists inside 1 motherboard!). In real distributed clusters, **`P` is mandatory**, so **DURING a partition (`P`), you strictly choose `CP` OR `AP`**!\n\n3. **What `PACELC` Adds (`Even Without Partitions!`):**\nCAP only tells you what happens *during* a rare network cut (**P -> A or C**). **PACELC** finishes the sentence: **Else (`E`, normal healthy operation), trade Latency (`L`) vs Consistency (`C`)!** Synchronously waiting for 3 cross-continent replicas lowers speed (Latency for Consistency), while replying from local DC first gives ultra-low latency with brief async lag!",

    formalDefinition:
      "**Brewer's CAP Theorem** (proven by Gilbert & Lynch) states that during a **network partition (`P`)**, a distributed data store can guarantee at most one of **Linearizable Consistency (`C`)** or **Total Availability (`A`)**—yielding either a **`CP`** system (blocks/errors partitioned reads/writes) or an **`AP`** system (serves potentially stale reads and reconciles later).",

    howItWorks: [
      {
        step: "Step 1 — Partition Occurs (`P`): Quorum Split",
        detail: "Suppose a 3-node Raft/ZooKeeper cluster splits into `[Node 1 | Node 2, Node 3]`. Majority side `(2, 3)` holds quorum and continues serving!"
      },
      {
        step: "Step 2 — `CP` Behavior on Isolated Minority (`Node 1`)",
        detail: "Isolated `Node 1` detects it lacks majority quorum and **returns error / refuses writes & linearizable reads** so stale split-brain data never leaks (**ZooKeeper, Etcd, Spanner, HBase**)."
      },
      {
        step: "Step 3 — `AP` Behavior on Isolated Nodes (`Node 1`)",
        detail: "In AP mode (**Cassandra `ONE` consistency, DynamoDB default**), isolated `Node 1` still accepts local reads/writes (`200 OK`) and resolves conflicts asynchronously via hinted handoff / Last-Write-Wins / read repair once healed!"
      }
    ],

    diagrams: [
      {
        title: "CAP Theorem Decision Tree & PACELC Extension",
        caption: "Because Network Partitions (`P`) are unavoidable across clusters, distributed stores choose CP or AP during failures and L vs C normally.",
        walkthrough: "Notice why 'CA' does NOT apply to multi-node distributed clusters: when the network splits (`P`), isolated nodes either fail safe (`CP`) or serve potentially stale state (`AP`).",
        chart: `flowchart TD
    NET["Distributed Cluster\nNetwork Partition P Happens!"] --> CH{"Choose Behavior\nDuring Partition"}
    CH -->|Protect Exact Latest Truth| CP["CP System\n(Consistency > Availability)\nRefuse Minority Side\n• ZooKeeper · Etcd · HBase · Spanner"]
    CH -->|Keep 100% Endpoints Up| AP["AP System\n(Availability > Consistency)\nServe Both Sides & Reconcile\n• Cassandra (W=1) · CouchDB · DNS"]

    classDef n fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef ch fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef cp fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef ap fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class NET n;
    class CH ch;
    class CP cp;
    class AP ap;`
      }
    ],

    practicalExample: {
      scenario:
        "Simulating a 3-node cluster undergoing a **Network Partition (`[Node 1] | [Node 2, Node 3]`)** under **CP Quorum Mode** vs **AP Sloppy Mode**.",
      walkthrough:
        "Trace what happens when a client contacts isolated `Node 1`: `CP` refuses cleanly because quorum (`2/3`) is unreachable, whereas `AP` accepts locally and flags future reconciliation.",
      multiLangExamples: [
        {
          title: "CP Quorum Check vs AP Local Serve Simulation (Python / C++)",
          description: "Illustrates exact majority quorum rejection (`CP`) vs local write acceptance (`AP`) during a partition.",
          languageNote:
            "Real consensus engines (Raft/Paxos) combine majority quorum checks (`N/2 + 1`) with leader lease terms to stay strictly `CP`.",
          languages: {
            python: {
              title: "cap_simulation.py — CP vs AP Under Network Partition",
              code: `def handle_write(node_id: str, reachable_peers: int, total_nodes: int, mode: str) -> str:
    quorum_needed = (total_nodes // 2) + 1
    has_quorum = reachable_peers >= quorum_needed

    if mode == "CP":
        if not has_quorum:
            return f"503 REJECT on {node_id}: No majority quorum ({reachable_peers}/{total_nodes}) — safety preserved!"
        return f"200 COMMIT on {node_id}: Linearizable quorum reached"

    # AP mode keeps isolated nodes available and queues sync later
    return f"200 ACCEPTED on {node_id} ({'quorum' if has_quorum else 'local hinted handoff queued'})"


print(handle_write("Mumbai-N1", reachable_peers=1, total_nodes=3, mode="CP"))
print(handle_write("Mumbai-N1", reachable_peers=1, total_nodes=3, mode="AP"))`,
              explanation: "When Mumbai-N1 gets cut off (`reachable_peers = 1 < 2`), `CP` rejects safely (`503`) to prevent split-brain divergence, while `AP` serves locally and queues reconciliation.",
              keyLines: [
                "`quorum_needed = (total_nodes // 2) + 1` ensures two partitioned halves can NEVER both form a majority simultaneously!"
              ]
            },
            cpp: {
              title: "cap_simulation.cpp — Quorum Partition Gate",
              code: `#include <iostream>
#include <string>

std::string handleWrite(const std::string& node, int reachable, int total, bool cpMode) {
  int quorum = (total / 2) + 1;
  if (cpMode && reachable < quorum) {
    return "ERROR_UNAVAILABLE on " + node + " (CP refuses split-brain write)";
  }
  return reachable >= quorum
      ? "OK_QUORUM on " + node
      : "OK_LOCAL_STALE on " + node + " (AP syncs after partition heals)";
}`,
              explanation: "Concise demonstration showing how majority quorum (`total/2 + 1`) enforces `CP` safety cleanly.",
              keyLines: [
                "No two disjoint subsets of a 3-node cluster can both have >= 2 nodes!"
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Claim Your Distributed Cluster Is 'CA'",
        problem: "Engineers sometimes draw a 3-node PostgreSQL cluster across US/EU regions and claim *'we configured it to be CA so we get Consistency AND Availability!'*—ignoring that fiber cables DO fail (`P`), causing either silent data corruption or downtime!",
        languageNote: "Always accept `P` and consciously configure `CP` vs `AP` quorum settings (`W`, `R`, `N`).",
        languages: {
          python: {
            badTitle: "Broken Dual-Primary Without Partition Handling ('Split Brain')",
            badCode: `# Both EU and US think they are Primary after cable cut!
# Result: Same user buys the last seat in BOTH regions -> Split Brain corruption!`,
            whyBad: "Violates BOTH consistency and clean conflict recovery.",
            goodTitle: "Explicit CP Consensus / Quorum Or Intentional AP Merge",
            goodCode: `# CP for Seats/Money: Majority Raft/Paxos quorum (minority rejects cleanly)
# AP for Cart/Likes: Local write + CRDT set union merge cleanly!`,
            whyGood: "Deliberate fault behavior prevents nasty split-brain corruption surprises.",
            keyLines: [
              "`CA` exists only on single-node un-replicated boxes—never across distributed networks."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Tunable CP vs AP in Modern Systems",
        description: "**ZooKeeper, Etcd, Consul, HBase, Google Spanner** act **CP** (distributed locks, leader election, money ledgers). **Apache Cassandra, Amazon DynamoDB (default eventual), DNS** act **AP** (note: Cassandra/DynamoDB let you tune consistency per query via `QUORUM`!)."
      }
    ],

    advantages: [
      "Eliminates impossible SLA promises across multi-region clusters.",
      "Clarifies tunable read/write quorum design (`W + R > N` vs fast `W = 1`)."
    ],

    limitations: [
      "Classic CAP ignores **latency during normal (non-partitioned) operation**—which **PACELC** fixes (`If Partition -> A vs C; Else -> Latency vs Consistency`)."
    ],

    tradeOffs: [
      "**`CP` vs `AP` Critical Rule:** Use **`CP`** whenever two conflicting writes cause permanent damage (seat double-booking, distributed lock leases, account overdrafts). Use **`AP`** whenever unavailability costs revenue more than brief staleness (shopping cart items, social likes, telemetry, DNS)."
    ],

    comparisons: [
      {
        title: "CP vs AP Systems & PACELC Trade-Offs",
        headers: ["Dimension", "CP Systems", "AP Systems"],
        rows: [
          ["Core Choice Under Partition", "Sacrifice **Availability** on isolated side to preserve **Consistency**", "Sacrifice strict **Consistency** temporarily to keep **100% Availability**"],
          ["Partition Failure Behavior", "Minority / isolated nodes reject requests (`503`)", "All reachable nodes respond (`200 OK`); conflicts resolve post-heal"],
          ["Conflict Risk", "**Zero** split-brain divergence", "Possible stale reads or conflicting writes (fixed via LWW/CRDT/Vector Clocks)"],
          ["Real Systems", "ZooKeeper, Etcd, HBase, Spanner, MongoDB (`majority` + primary-only)", "Cassandra (default `ONE`), DynamoDB (default eventual), DNS, Riak"],
          ["Best Fit For", "Leader election, Distributed locks, Banking, Ticket inventory", "Social feeds, View counters, Shopping carts (mergeable), Product catalogs"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking you can pick **CA** in a distributed cluster ('we just ignore P!')—networks **always** experience partitions (`P`) eventually; CA only holds on a 1-node machine!",
      "Thinking CAP means an AP system is inconsistent *forever*—no, once the partition heals (`P` ends), AP systems converge cleanly (**Eventual Consistency**).",
      "Confusing **High Availability (`99.99%`)** in everyday cloud architecture with CAP's mathematical **`A`** ('every non-failing node responds on *every* partitioned request')."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why can a distributed multi-node system never meaningfully choose 'CA' under the CAP Theorem?",
        hint: "Network partitions (`P`) are unavoidable in real distributed hardware/networks; therefore, whenever `P` occurs, the system must pick either `CP` or `AP`."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain CAP Theorem with examples of CP and AP systems, plus how PACELC extends CAP.",
        hint: "Cover C/A/P, CP (ZooKeeper/Etcd/Spanner) vs AP (Cassandra/DynamoDB), and PACELC (`Else -> Latency vs Consistency`)."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "State the CAP Theorem.",
          answer:
            "A distributed data store can simultaneously provide at most two of **Consistency** (linearizability), **Availability**, and **Partition Tolerance (`P`)**. Since network partitions (`P`) are inevitable in distributed systems, systems choose **`CP`** or **`AP`**."
        }
      ],
      fiveMark: `**CAP Theorem & CP vs AP:**
- **Consistency (C):** Every read sees the most recent write globally (linearizability).
- **Availability (A):** Every non-failing node returns a non-error response.
- **Partition Tolerance (P):** Cluster continues despite dropped packets / network splits between nodes.
- **CP vs AP:** Because \`P\` always occurs over real networks, systems pick either **CP** (ZooKeeper, Etcd, Spanner — refuse isolated minority to protect exact truth) or **AP** (Cassandra, DNS — serve both sides and reconcile later).
- **PACELC:** Even when *not* partitioned (\`E\`), systems still trade off **Latency (\`L\`) vs Consistency (\`C\`)**.`,
      tenMark: `**1. Formal Statement:**
Eric Brewer's **CAP Theorem** proves that under a **network partition (\`P\`)**, a distributed data store must choose between strict **Linearizable Consistency (\`C\`)** and **100% Availability (\`A\`)**.

**2. Why 'CA' Fails Distributed Reality:**
Network switches, cables, and cloud zones drop packets unpredictably. Pretending \`P\` will not happen risks silent split-brain data corruption. Only single-node standalone DBs avoid partitions.

**3. CP vs AP With Concrete Traces:**
- **CP (ZooKeeper, Etcd, HBase):** Majority quorum \`(N/2 + 1)\` keeps serving cleanly; isolated minority returns \`Unavailable\`. Essential for distributed locks, leader election, and money/seat ledgers.
- **AP (Cassandra, DynamoDB default):** All reachable nodes stay online serving local state and resolve temporary divergence via Last-Write-Wins, Read Repair, or CRDTs. Ideal for carts, feeds, DNS, and counters.

**4. PACELC Refinement:**
If Partition (\`P\`) -> choose \`A\` vs \`C\`; **Else (\`E\`)** during normal healthy operation -> still choose **Latency (\`L\`)** vs **Consistency (\`C\`)** depending on synchronous vs asynchronous replication.`
    },

    quickRevision: {
      oneMinuteSummary:
        "CAP: During inevitable Network Partitions (`P`), pick `CP` (ZooKeeper/Spanner: block minority, keep truth) or `AP` (Cassandra/DynamoDB: keep all nodes up, sync later). `PACELC` adds: normally trade `Latency` vs `Consistency`.",
      keyDefinitions: [
        { term: "CAP Consistency", definition: "Linearizability — every read sees the latest committed write across all nodes." },
        { term: "Partition Tolerance", definition: "Surviving arbitrary packet loss/cuts between cluster nodes." },
        { term: "PACELC", definition: "If Partition -> A vs C; Else (normal operation) -> Latency vs Consistency." }
      ],
      keyPoints: [
        "Distributed clusters NEVER avoid `P` -> choice is strictly `CP` vs `AP` during partitions.",
        "Majority quorum (`N/2 + 1`) protects `CP` systems against split-brain writes."
      ],
      keyDifferences: [
        "`CP` (Locks, Ledgers -> outage beats stale wrong money) vs `AP` (Carts, Likes -> uptime beats 1-second lag)."
      ]
    },

    references: [
      {
        title: "CAP Twelve Years Later: How the 'Rules' Have Changed",
        publisher: "Eric Brewer (IEEE Computer)",
        note: "Author's own clarification of partitions, CP/AP nuance, and PACELC."
      }
    ]
  },

  relatedTopics: ["unit-3-8", "unit-3-10", "unit-4-0", "unit-5-2"]
};

export default unit39;
