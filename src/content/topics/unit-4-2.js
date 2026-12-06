const unit42 = {
  id: "unit-4-2",
  unitId: "unit-4",
  title: "RabbitMQ vs Kafka vs Pub/Sub",
  difficulty: "Intermediate",
  estimatedMinutes: 40,
  keywords: ["rabbitmq", "kafka", "pub sub", "message queue", "partition", "consumer group", "offset"],
  syllabusAlignment: [
    "Messaging & event streaming brokers",
    "RabbitMQ vs Apache Kafka vs Cloud Pub/Sub"
  ],

  sections: {
    introduction: {
      summary:
        "Once you decide to run tasks asynchronously, which **Messaging Broker** should sit between producers and consumers? Saying *'we put Kafka everywhere'*—or trying to build multi-consumer real-time analytics replay on a classic AMQP queue—is one of the most common system-design traps.\n\n**RabbitMQ** (traditional **Smart Broker, Dumb Consumer** task queue), **Apache Kafka** (high-throughput **Immutable Partitioned Log** for event streaming), and **Google Cloud Pub/Sub** (managed **Serverless Global Fan-Out**) solve subtly different messaging problems!",
      learningObjectives: [
        "Contrast **Message Queue (RabbitMQ — delete upon ACK)** vs **Distributed Append-Only Log (Kafka — retained by offset for replay & multi-consumer groups)** vs **Serverless Pub/Sub**.",
        "Explain Kafka's internal engine cleanly: **Topics -> Partitions -> Offsets -> Consumer Groups** (`1 partition = 1 active consumer within a group`).",
        "Choose the exact right broker for background job routing (`RabbitMQ`), ultra-high-throughput event streams/audit replay (`Kafka`), or zero-ops cloud event fan-out (`Cloud Pub/Sub`)."
      ]
    },

    prerequisites: [
      {
        topic: "Synchronous vs Asynchronous Processing (unit-4-1)",
        reason: "Async systems choose between task-queue brokers and partitioned event-streaming logs based on throughput, routing, and replay needs."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose you use **RabbitMQ** for an Order Service and later the Fraud Team + Data Warehouse ALSO want to read the past 7 days of historical orders for ML training—RabbitMQ already **deleted** every acknowledged message! Conversely, suppose you deploy heavy 3-node ZooKeeper/KRaft **Kafka** clusters just to send 200 password-reset emails/minute with priority queues and per-message TTL routing!",
      solution:
        "Use **RabbitMQ** when you want smart routing exchanges, job priorities, and competing work queues that delete done jobs; use **Kafka** when you want massive sequential throughput (`1M+ msg/sec`), ordered partitions, independent multi-team replay via **Consumer Groups**, and retention windows; use **Cloud Pub/Sub** for serverless auto-scaling fan-out with zero cluster ops!"
    },

    analogy: {
      title: "A Post-Office Parcel Conveyor vs A Shared Multi-Bookmark Ledger vs A Cloud Intercom",
      story:
        "- **RabbitMQ = Smart Post Office Sorting Desk:** Clerks read address labels (`Routing Keys` & `Exchanges`), send urgent mail to Priority Carts, hand each parcel to **one** free mail carrier, and **throw away the ticket** the instant it's delivered (**ACK**).\n- **Apache Kafka = A Permanent Append-Only Newspaper Archive Stored in Chapter Volumes (`Partitions`):** New events append at the end of Chapter 1, 2, 3 and **stay readable for 7–30 days**! Billing keeps its own bookmark (`Offset 104`), Analytics keeps its own bookmark (`Offset 82`), and Fraud can rewind its bookmark back to `Offset 0` anytime to re-read history!\n- **Cloud Pub/Sub = Serverless Managed Loudspeaker Subscription:** Publish to a Topic and Google auto-scales global Push/Pull **Subscriptions** cleanly with zero servers to patch or partition-balance!",
      mapping:
        "**Smart router deleting ACKs** = RabbitMQ. **Append-only partitioned log with consumer offsets** = Kafka. **Zero-ops global fan-out subscriptions** = Cloud Pub/Sub."
    },

    simpleExplanation:
      "Compare the core architecture of all three engines:\n\n1. **RabbitMQ (`AMQP` Traditional Message Broker):**\n- **Philosophy:** *'Smart Broker, Dumb Consumer'*. Broker pushes messages to consumers, tracks per-message ACKs, supports complex Exchanges (Direct, Topic wildcard `order.*`, Fanout, Headers), and **deletes messages** once acknowledged!\n- **Ordering:** Single queue FIFO breaks once 2 competing workers pull tasks concurrently (`Worker 1` slow, `Worker 2` finishes first).\n- **Best For:** Background task queues, complex routing rules, priority queues, per-message delays/TTL.\n\n2. **Apache Kafka (Distributed Commit Log / Event Streaming):**\n- **Philosophy:** *'Dumb Broker, Smart Consumer'*. Messages append sequentially onto disk **Partitions** inside a **Topic** and **persist for retention duration (e.g., 7 days)**—consumers pull in batches using **zero-copy `sendfile()`**!\n- **Scaling & Ordering Rule (Crucial!):** Ordering is guaranteed **only inside 1 Partition** (partition by key like `hash(user_id)` so all events of User #42 stay ordered!). Within ONE **Consumer Group**, at most **1 Consumer reads 1 Partition** (`4 Partitions` = max `4` parallel consumers in that group; `Group B` reads the *exact same messages independently*!).\n- **Best For:** Event sourcing, clickstreams, metrics, IoT ingestion, CDC pipelines, audit logs requiring replay.\n\n3. **Google Cloud Pub/Sub (Managed Cloud Pub/Sub):**\n- **Philosophy:** Fully serverless Topic -> independent Subscriptions (`Push HTTP` to Cloud Run or `Pull` workers), **auto-scaling seamlessly without manual shard/partition planning**, at-least-once delivery across regions (up to 7-day retention/seek replay).",

    formalDefinition:
      "**RabbitMQ** is a push-based AMQP message broker routing discrete tasks via Exchanges and removing messages upon acknowledgement. **Apache Kafka** is a pull-based partitioned distributed commit log retaining immutable event streams by configurable retention so multiple **Consumer Groups** track independent offsets. **Cloud Pub/Sub** provides serverless, auto-scaling topic/subscription decoupling with managed global durability.",

    howItWorks: [
      {
        step: "Step 1 — Understand Kafka's Partition & Consumer Group Rule",
        detail: "If Topic `orders` has `4` partitions (`P0..P3`), **BillingGroup** with 4 instances reads 1 partition each; adding a 5th Billing instance sits idle! Meanwhile **AnalyticsGroup** independently tracks its own offset cursor on the *exact same* `4` partitions."
      },
      {
        step: "Step 2 — Guarantee Entity Ordering With Partition Keys",
        detail: "Send all events for `order_123` with `key = 'order_123'` -> Kafka hashes keys cleanly to one single partition (`P2`), preserving strict `Created -> Paid -> Shipped` ordering!"
      },
      {
        step: "Step 3 — Pick RabbitMQ or Pub/Sub Instead When Simpler Fits Better",
        detail: "If you just need 5 competing PDF workers with retries, priorities, and delete-on-done semantics (`< 20k msg/s`), **RabbitMQ / SQS** takes 10% of Kafka's operational tuning."
      }
    ],

    diagrams: [
      {
        title: "Kafka Consumer Groups (Partitioned Log) vs RabbitMQ Exchange Queue",
        caption: "RabbitMQ removes acknowledged work items from one queue; Kafka retains partitioned logs so multiple Consumer Groups read independently.",
        walkthrough: "Look at Kafka bottom right: Group A gets 1-message-per-partition parallelism while Group B independently reads the exact same events at its own offset pace!",
        chart: `flowchart TD
    subgraph RMQ["RabbitMQ (Smart Broker -> Delete on ACK)"]
      direction LR
      PR1["Producer"] --> EX["Topic Exchange"] --> Q1["Queue"] --> WK["Competing Worker -> Deleted!"]
    end

    subgraph KAF["Apache Kafka (Partitioned Log + Independent Consumer Groups)"]
      direction LR
      PR2["Producer\nkey=orderId"] --> P0["Partition 0 (Offsets 0..N)\nRetained 7 Days"] --> CG1["Billing Group (Offset 99)"]
      P0 --> CG2["Analytics Group (Offset 42)"]
    end

    RMQ ~~~ KAF

    classDef p fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef m fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef g fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class PR1,PR2,EX p;
    class Q1,P0 m;
    class WK,CG1,CG2 g;`
      }
    ],

    practicalExample: {
      scenario:
        "Demonstrating **Kafka Keyed Partition Ordering & Independent Consumer Offsets** vs **RabbitMQ Competing Work Queue Consumption** in Python.",
      walkthrough:
        "Notice how two separate Kafka consumer groups (`billing`, `analytics`) read the exact same immutable partition log independently without deleting each other's messages!",
      multiLangExamples: [
        {
          title: "Partitioned Offset Log (Kafka Model) vs Work Queue Pop (Python / C++)",
          description: "Shows partitioned log retention + independent consumer-group offsets clearly.",
          languageNote:
            "Real clients (`confluent-kafka`, `pika`, `google-cloud-pubsub`) manage network framing, commits, and heartbeats over these exact semantics.",
          languages: {
            python: {
              title: "kafka_vs_queue_model.py — Immutable Partition Log vs Destructive Queue",
              code: `from collections import deque


# 1. RABBITMQ WORK QUEUE MODEL: Consuming removes task from shared queue!
class RabbitWorkQueue:
    def __init__(self):
        self.q = deque()

    def publish(self, msg: str) -> None:
        self.q.append(msg)

    def ack_consume(self) -> str | None:
        return self.q.popleft() if self.q else None  # Deleted after ACK!


# 2. KAFKA LOG MODEL: Appends stay intact; each Consumer Group tracks its OWN offset!
class KafkaPartitionLog:
    def __init__(self, num_partitions: int = 3):
        self.partitions = [[] for _ in range(num_partitions)]
        self.group_offsets: dict[str, list[int]] = {}

    def produce(self, key: str, event: str) -> int:
        p = hash(key) % len(self.partitions)  # Same key -> guaranteed partition ordering!
        self.partitions[p].append(event)
        return p

    def poll(self, group: str, partition: int) -> str | None:
        offsets = self.group_offsets.setdefault(group, [0] * len(self.partitions))
        idx = offsets[partition]
        if idx >= len(self.partitions[partition]):
            return None
        offsets[partition] += 1  # Advance ONLY this group's offset!
        return self.partitions[partition][idx]`,
              explanation: "In `KafkaPartitionLog`, `poll('billing', 0)` and `poll('analytics', 0)` independently read offset `0`, whereas `RabbitWorkQueue.ack_consume()` pops permanently.",
              keyLines: [
                "`hash(key) % len(self.partitions)` preserves per-order / per-user sequential ordering.",
                "`group_offsets[group]` lets Analytics rewind and replay from offset `0` anytime."
              ]
            },
            cpp: {
              title: "kafka_partition_offset.cpp — Ordered Key Partition & Offsets",
              code: `#include <functional>
#include <string>
#include <unordered_map>
#include <vector>

class KafkaPartitionLog {
  std::vector<std::vector<std::string>> partitions;
  std::unordered_map<std::string, std::vector<size_t>> groupOffsets;
public:
  explicit KafkaPartitionLog(size_t n = 3) : partitions(n) {}

  void produce(const std::string& key, const std::string& payload) {
    size_t p = std::hash<std::string>{}(key) % partitions.size();
    partitions[p].push_back(payload); // Sequential append O(1)
  }

  std::string poll(const std::string& group, size_t p) {
    auto& offs = groupOffsets[group];
    if (offs.empty()) offs.assign(partitions.size(), 0);
    if (offs[p] >= partitions[p].size()) return "";
    return partitions[p][offs[p]++];
  }
};`,
              explanation: "Sequential `push_back` + index cursor (`offs[p]++`) mirrors Kafka's append-only log + zero-deletion offset design cleanly.",
              keyLines: [
                "Independent `groupOffsets` map allows unlimited downstream consumers without message duplication at write time."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Spawning 20 Consumers on a 4-Partition Kafka Topic (Wasted Idle Pods)",
        problem: "Autoscaling a Kafka consumer deployment from 4 pods -> 20 pods on a **4-partition** topic leaves **16 pods sitting completely idle** because Kafka allows only 1 consumer per partition inside a Consumer Group!",
        languageNote: "Max parallelism inside one Kafka Consumer Group equals the Topic's **Partition Count**.",
        languages: {
          python: {
            badTitle: "Mismatch: 4 Partitions with 16 Pods in 1 Group",
            badCode: `# Topic 'events' has partitions=4
# Deploying 16 Kubernetes worker replicas leaves 12 replicas receiving ZERO messages!`,
            whyBad: "Partition lock guarantees ordering per partition—12 pods waste RAM sitting idle.",
            goodTitle: "Size Partitions to Peak Parallelism + Use Thread Pools Inside",
            goodCode: `# Set partitions = 24 (enough headroom for peak consumer scaling)
# OR use RabbitMQ / Cloud Pub/Sub if pure per-message parallel task workers matter most!`,
            whyGood: "Pre-sizing partitions cleanly (or using Pub/Sub/RabbitMQ for un-partitioned tasks) avoids scaling stalls.",
            keyLines: [
              "Always verify Partition Count >= Max Desired Consumer Replicas."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Uber, LinkedIn & Cloud-Native Microservices",
        description: "**LinkedIn & Uber** push trillions of daily events/GPS streams through **Apache Kafka**; enterprise background task engines (**Celery/Laravel/Spring**) pair with **RabbitMQ** for routing & priority queues; GCP cloud-native apps deploy **Cloud Pub/Sub** for effortless serverless event fan-out."
      }
    ],

    advantages: [
      "**RabbitMQ:** Rich exchange routing (`Topic`, Wildcards, Headers), message priorities, easy single-message ACK semantics.",
      "**Kafka:** Massive throughput (`1M+ msgs/sec` via sequential disk + zero-copy `sendfile`), configurable log retention + **time-travel replay**, multi-group fan-out without duplicating writes.",
      "**Cloud Pub/Sub:** Zero broker management, serverless infinite auto-scaling, seamless GCP/Cloud Run push webhooks."
    ],

    limitations: [
      "**RabbitMQ:** Deletes ACKed messages (no replay), weaker throughput at multi-hundred-thousand RPS when queuing deep backlogs.",
      "**Kafka:** Higher ops complexity, **strictly ordered per-partition only**, slow/stuck single message in a partition blocks that partition's offset progress!",
      "**Cloud Pub/Sub:** Higher per-GB cloud pricing at massive scale, no strict partition ordering without explicit `orderingKey` limits, GCP lock-in."
    ],

    tradeOffs: [
      "**Note on Ordering vs Parallelism:** Need 100 workers crunching 1,000,000 independent emails without partition head-of-line blocking? Use **RabbitMQ / SQS / Pub/Sub**. Need ordered user timelines + 7-day replay across 5 consumer microservices? Use **Kafka**!"
    ],

    comparisons: [
      {
        title: "RabbitMQ vs Apache Kafka vs Cloud Pub/Sub — Complete Matrix",
        headers: ["Dimension", "RabbitMQ", "Apache Kafka", "Cloud Pub/Sub"],
        rows: [
          ["Core Abstraction", "**Smart Message Queue** (Exchanges + Queues)", "**Distributed Append-Only Log** (Topics + Partitions)", "**Serverless Global Pub/Sub** (Topics + Subscriptions)"],
          ["Delivery Model", "**Push** to consumers (prefetch limit)", "**Pull** in batches via consumer offset", "**Push** HTTP webhook or **Pull**"],
          ["Message Lifecycle", "**Deleted immediately upon ACK**", "**Retained by time/size** (e.g., 7 days); replayable!", "Deleted on ACK (or up to 7d seek retention if enabled)"],
          ["Throughput Scale", "Medium (~10k–50k msg/s typical)", "**Massive** (`100k–1M+ msg/s` sequential zero-copy)", "**Elastic Serverless** (millions msg/s managed)"],
          ["Routing Flexibility", "**Highest** (Direct, Topic `a.*.b`, Headers, Priority)", "Simple Topic + Partition Key hashing", "Topic -> Filtered Subscriptions"],
          ["Ordering Guarantee", "Per queue (broken by parallel consumers)", "**Strict per Partition** (partition key)", "None default (optional `orderingKey` per region)"],
          ["Best Fit For", "Background jobs, Priority tasks, Complex routing", "Event Streaming, Audit/Replay, Analytics, CDC, Feeds", "Zero-ops cloud fan-out, Cloud Run/Functions triggers"]
        ]
      }
    ],

    commonMistakes: [
      "Assuming **Kafka** gives global total ordering across an entire Topic—ordering exists ONLY within a **single Partition** (`key = user_id` keeps 1 user's events ordered, NOT across two users).",
      "Assuming **Kafka** works like a competing work queue where you spin up unlimited workers on 1 partition—only 1 consumer per Consumer Group can hold a given partition!",
      "Saying **RabbitMQ** can rewind and replay last week's events—RabbitMQ discards acknowledged messages immediately!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Architecture",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why can you rewind and replay 3-day-old events in Kafka, whereas you cannot in standard RabbitMQ?",
        hint: "Kafka retains messages in an immutable append-only log indexed by Consumer Group offsets until retention expires; RabbitMQ deletes messages once acknowledged."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Internals",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how Kafka Topics, Partitions, Keys, and Consumer Groups balance ordering and horizontal parallelism.",
        hint: "Explain hashing entity IDs (`orderId`) to 1 Partition for strict order while scaling independent pods across Partitions (`pods <= partitions`) and fan-out via multiple Consumer Groups."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare RabbitMQ, Apache Kafka, and Google Cloud Pub/Sub across architecture, retention/replay, push vs pull, throughput, ordering, and real use cases.",
        hint: "Present Smart Broker (RabbitMQ) vs Immutable Log (Kafka) vs Managed Serverless (Pub/Sub) diagram, full 7-row comparison matrix, and concrete examples."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What is the relationship between Kafka Partitions and Consumer Group scaling?",
          answer:
            "Inside any single **Consumer Group**, at most **one consumer** can read from a given **Partition** at a time. Therefore maximum parallel workers in that group equals the topic's **partition count**."
        }
      ],
      fiveMark: `**Kafka Partitions, Ordering & Consumer Groups:**
1. **Topics -> Partitions:** A Topic splits horizontally into \`K\` append-only log Partitions distributed across brokers.
2. **Partition-Key Ordering:** Hashing an entity ID (\`order_id\`) sends all lifecycle events for that order to the *exact same partition*, preserving strict FIFO order.
3. **Consumer Groups:** Consumers inside \`BillingGroup\` divide the \`K\` partitions cleanly (at most 1 consumer per partition), while an independent \`AnalyticsGroup\` maintains its own offset cursors on the exact same log for fan-out and replay.`,
      tenMark: `**1. Core Architectural Differences:**
- **RabbitMQ (Smart Queue):** Push-based AMQP broker routing tasks via Exchanges; tracks ACKs and deletes done items. Ideal for complex routing & background jobs.
- **Apache Kafka (Event Log):** Pull-based immutable partitioned log using sequential disk I/O + zero-copy \`sendfile\`. Retains data across configurable retention windows so independent **Consumer Groups** read at their own offset and rewind cleanly.
- **Cloud Pub/Sub (Serverless):** Managed Topics + Subscriptions scaling elastically with zero cluster maintenance.

**2. Deep Comparison & Selection Matrix:**
Contrast Push vs Pull, Delete-on-ACK vs Offset Replay, Routing flexibility, Partition Ordering vs Parallel task queues, and throughput ceilings.

**3. Decision Rule:**
Choose **RabbitMQ** for routed job queues/priorities; **Kafka** for high-throughput ordered streams + replayable multi-consumer pipelines; **Cloud Pub/Sub** for low-ops elastic cloud fan-out.`
    },

    quickRevision: {
      oneMinuteSummary:
        "RabbitMQ = Smart Broker push queue (deletes on ACK, rich exchange routing, priority tasks). Kafka = Dumb Broker partitioned immutable log (Consumer Groups read via offsets, massive throughput, replayable!). Cloud Pub/Sub = Serverless managed fan-out.",
      keyDefinitions: [
        { term: "Kafka Partition", definition: "Ordered append-only log shard holding immutable records indexed by sequential offset." },
        { term: "Consumer Group", definition: "Logical subscriber pool dividing partitions cleanly so each partition feeds at most 1 instance per group." },
        { term: "AMQP Exchange", definition: "RabbitMQ routing gateway matching message routing keys cleanly to bound queues." }
      ],
      keyPoints: [
        "Kafka ordering applies *per Partition*, not globally across an entire multi-partition Topic.",
        "Never deploy more consumer pods inside one Kafka Consumer Group than the Topic's partition count."
      ],
      keyDifferences: [
        "Delete after task (RabbitMQ) vs Retain log & track offsets for replay/fan-out (Kafka) vs Managed serverless (Pub/Sub)."
      ]
    },

    references: [
      {
        title: "Apache Kafka Design Documentation & RabbitMQ AMQP Concepts",
        publisher: "Apache Software Foundation / Broadcom / Google Cloud",
        note: "Official design manuals explaining commit-log partitioning, zero-copy transfers, and exchange routing."
      }
    ]
  },

  relatedTopics: ["unit-4-1", "unit-4-3", "unit-5-0", "unit-5-4"]
};

export default unit42;
