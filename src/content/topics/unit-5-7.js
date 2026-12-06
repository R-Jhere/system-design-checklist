const unit57 = {
  id: "unit-5-7",
  unitId: "unit-5",
  title: "Real-Time Chat System",
  difficulty: "Advanced",
  estimatedMinutes: 45,
  keywords: ["chat", "real time chat", "whatsapp", "websocket", "presence", "delivery receipt", "cassandra", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: Real-Time Chat (WhatsApp / Slack)",
    "Stateful WebSockets, Cross-Gateway Routing, Cassandra Chat History & Receipts"
  ],

  sections: {
    introduction: {
      summary:
        "Most web APIs are stateless: Browser asks Server, gets JSON, hangs up. A **Real-Time Chat System** (like WhatsApp, Messenger, or Slack) flips everything upside down: **tens of millions of users hold persistent open WebSocket pipes simultaneously**, messages must deliver **in order across 2 servers (`Alice on WS-1 -> Bob on WS-8`)**, survive **offline phones** cleanly until Bob boards off his flight, and update **Sent -> Delivered -> Read** ticks + Online Presence accurately without DDoS-ing your own servers!",
      learningObjectives: [
        "Scale **Stateful WebSocket Gateways** using a fast **User-to-Gateway Routing Map** in Redis + internal RPC/Kafka message forwarding.",
        "Model immutable ordered chat history cleanly in **Wide-Column Cassandra (`PRIMARY KEY ((channel_id), msg_ts DESC)`)** using client **Sequence / Snowflake IDs**.",
        "Design **1-on-1 & Group Chat Fan-Out (`<= 256` members)**, **Offline Sync Queues + APNS/FCM Push**, and **Presence Heartbeat Windows** cleanly."
      ]
    },

    prerequisites: [
      {
        topic: "REST vs WebSockets, Four Types of NoSQL & RabbitMQ vs Kafka (unit-3-3, unit-4-0, unit-4-2)",
        reason: "Chat HLD merges persistent stateful WebSockets, Column-Family Cassandra storage, and Redis connection/presence directories."
      }
    ],

    whyNeeded: {
      problem:
        "If User A holds an open WebSocket to Gateway Server #1 while User B sits connected to Gateway Server #42, Server #1 CANNOT write directly onto Server #42's local TCP socket! Worse, storing 50 Billion chat messages inside single-primary SQL chokes write IOPS, while broadcasting 'User X is Online' immediately on every flaky 4G tunnel flap turns Presence into a massive network storm!",
      solution:
        "Store active **`user_id -> ws_gateway_node`** locations in **Redis**, route incoming WebSocket frames through **Chat Service -> Cassandra (`channel_id` partition!) + Redis/Kafka Pub/Sub -> Target WS Gateway** (falling back seamlessly to **Offline Push (`FCM/APNs`)** + **Inbox Sync** when offline!), and smooth Presence with **30-second heartbeats + lazy fan-out**!"
    },

    analogy: {
      title: "International Telephone Switchboard + Mailroom Pigeonhole Boxes",
      story:
        "- **WebSocket Gateways + Redis Registry = Modern Switchboard:** When Bob dials in to Switchboard Hall `#42`, the central Switchboard Directory (**Redis**) writes down `Bob -> Hall 42`. When Alice sends a message to Hall `#1`, Chat Core writes a permanent dated copy into their shared Binder (**Cassandra**), checks the Directory (`Bob -> Hall 42`), and drops it straight down Hall `#42`'s pneumatic tube onto Bob's open line!\n- **Offline Phone Mailbox:** If Bob turned off his phone in an airplane (`zero entry in Directory`), the message rests peacefully in Bob's Mailbox + triggers a quick pocket pager ping (**FCM/APNs Push**); when Bob turns his phone back on, his app automatically pulls everything since his `last_acked_msg_id`!",
      mapping:
        "**Switchboard Directory (`user -> gateway`)** = Redis Session Map. **Chronological shared binder** = Cassandra `((channel_id), msg_id)` partition. **Airplane mailbox sync** = Persistent Offline Catch-Up."
    },

    simpleExplanation:
      "Master these **five signature architectural pieces**:\n\n1. **Stateful WebSocket Gateways (`100k–500k` Open Sockets per Node):**\nEach client holds 1 persistent TLS WebSocket (`wss://`) to a Gateway Server. Whenever Bob connects to `WS-Node-42`, `WS-Node-42` registers **`SET online:bob ws-42 EX 60`** in Redis (renewed cleanly by 25s heartbeats!).\n\n2. **Cross-Gateway 1-to-1 Message Delivery Flow:**\n1. Alice sends `{ clientMsgId, chatId, text }` -> `WS-Node-1` -> **Chat Service**.\n2. Chat Service generates time-ordered **Snowflake `msg_id`** (eliminates client clock skew!), persists into **Cassandra (`channel_id`, `msg_id`)** cleanly (`idempotent` on `clientMsgId`!), and immediately ACKs Alice with **Single Grey Tick (`✓ Sent`)**!\n3. Chat Service queries Redis: *Is Bob online?* -> Sees `ws-42` -> forwards via gRPC/Redis Pub/Sub directly to `WS-Node-42` -> pushes onto Bob's socket! -> Bob's app replies `ACK_DELIVERED` -> triggers **Double Grey Tick (`✓✓`)** back to Alice! Opening the thread triggers **Blue Read Tick**.\n4. *If Bob is offline:* sends lightweight **APNs/FCM Push Notification**; Bob's phone syncs all `msg_id > last_seen_id` on reconnect!\n\n3. **Why Cassandra (`Wide-Column`) Wins for Chat History:**\nQuery 99% of chat loads: *'Fetch latest 50 messages for `chat_id` < `cursor_msg_id`!'* Cassandra's `PRIMARY KEY ((channel_id), msg_id) WITH CLUSTERING ORDER BY (msg_id DESC)` clusters one conversation physically contiguously on disk—blazing fast append writes AND sequential range reads!\n\n4. **Group Chat Fan-Out (`<= 256` Members vs Mega Channels):**\nFor normal WhatsApp groups (`<= 256` members), Group Service expands member list and pushes neatly to each member's active WS Gateway / Push service. (For giant 100k-member Slack/Telegram Broadcast Channels, behave like Social Media Pull-on-view rather than 100k write pushes!).\n\n5. **Avoiding Presence Storms:**\nNever blast 'Alice is Online/Offline' every 3 seconds when subway Wi-Fi flickers! Use **Heartbeat Grace (`30s timeout` before flipping Offline)** and push Presence updates **lazily** only to active open chat screens!",

    formalDefinition:
      "A **Real-Time Chat System HLD** is a stateful low-latency bidirectional messaging platform combining **persistent WebSocket Gateway fleets**, a **Redis connection & heartbeat directory**, **order-preserving partitioned delivery** paired with **Cassandra Wide-Column message persistence**, **Sent/Delivered/Read state receipts**, and **APNs/FCM offline push sync**.",

    howItWorks: [
      {
        step: "Step 1 — Connect & Register Presence Directory (`Redis`)",
        detail: "Client upgrades TLS WebSocket (`wss://`); assigned Gateway registers `user_id -> gateway_host` inside Redis with a heartbeat TTL (renewed every 25s)."
      },
      {
        step: "Step 2 — Send, Sequence (`Snowflake`), & Persist Idempotently",
        detail: "Chat Service deduplicates client retries via `client_msg_id`, assigns monotonic `msg_id`, writes to Cassandra `((channel_id), msg_id)`, and notifies sender **Sent (`✓`)**."
      },
      {
        step: "Step 3 — Route Online Via Target Gateway OR Offline Push Sync",
        detail: "Lookup recipient's gateway in Redis: online -> push via gRPC/PubSub onto target WebSocket and emit **Delivered (`✓✓`)** once client phone ACKs; offline -> trigger **FCM/APNs Push** while persistent Cassandra serves catch-up on reconnect!"
      }
    ],

    diagrams: [
      {
        title: "Real-Time Chat System — Cross-Gateway WebSocket Routing & Cassandra Storage",
        caption: "Alice on WS-1 reaches Bob on WS-42 seamlessly via Redis Routing Directory, while Cassandra stores ordered history for offline catch-up.",
        walkthrough: "Look closely at the two pathways: Online messages leap straight through `WS-1 -> Chat -> WS-42 -> Bob`; offline recipients receive APNs/FCM notifications and sync seamlessly from Cassandra upon reconnect.",
        chart: `flowchart TD
    subgraph ALICE["Sender Side"]
      direction LR
      UA["Alice Phone"] -->|wss://| WS1["WS Gateway #1"]
    end

    subgraph CORE["Chat Core, Directory & Durable History"]
      direction LR
      CS["Chat Service\n(Snowflake + Dedup)"] --> CAS["Cassandra Store\n((channel_id), msg_id DESC)"]
      CS --> DIR["Redis Directory\nbob -> WS #42"]
    end

    subgraph BOB["Receiver Online / Offline Path"]
      direction LR
      WS42["WS Gateway #42"] -->|wss://| UB["Bob Online"]
      PUSH["FCM / APNs Push"] -.->|Offline Wakeup| UB2["Bob Reconnect Sync"]
    end

    WS1 --> CS
    CS -->|If Online| WS42
    CS -.->|If Offline| PUSH

    classDef u fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef c fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef d fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class UA,UB,UB2 u;
    class WS1,WS42,CS,DIR,PUSH c;
    class CAS d;`
      },
      {
        title: "Message Delivery Receipts Sequence (Sent -> Delivered -> Read)",
        caption: "Step-by-step confirmation lifecycle across sender, server persistence, and recipient acks.",
        walkthrough: "Single tick fires once durable Cassandra write succeeds; Double grey tick fires when Bob's device receives the frame; Blue tick fires when Bob opens the conversation screen.",
        chart: `sequenceDiagram
    participant A as Alice
    participant S as Chat Core + Cassandra
    participant B as Bob Phone

    A->>S: sendMsg(clientId, text)
    S-->>A: ✓ SENT (Persisted!)
    S->>B: pushFrame(msgId, text)
    B-->>S: ACK_RECEIVED(msgId)
    S-->>A: ✓✓ DELIVERED
    B-->>S: ACK_READ(chatId, upTo=msgId)
    S-->>A: ✓✓ READ (Blue)`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "Real-time **1-on-1** and **Small Group Chat (`<= 256` users)** with persistent history across multi-device reconnects.",
        "Real-time **Sent (`✓`), Delivered (`✓✓`), and Read (`Blue`)** receipts + Typing & smoothed Online/Last-Seen Presence.",
        "Reliable **Offline Catch-Up** & encrypted media attachment links (S3 + CDN)."
      ],
      nonFunctionalRequirements: [
        "**Sub-100 ms Online Delivery Latency** between connected peers.",
        "**Strict At-Least-Once + Deduplicated Per-Chat Ordering:** Messages inside a conversation appear cleanly ordered with zero duplicates on cellular reconnects.",
        "**Massive Persistent Connection Capacity (`CP/HA`):** Support `50M+` concurrent open TCP/WebSocket connections cleanly."
      ],
      assumptionsAndScope: [
        "*Illustrative design scale assumption:* `50M concurrent WebSockets`, `50 Billion messages/day (~580k msgs/sec avg, ~1.5M msgs/sec peak)`."
      ],
      capacityEstimation: [
        "**Message Throughput (Illustrative):** `50B msgs/day / 86,400 ≈ 578,000 messages/sec avg`, `~1.5M+ msgs/sec` peak—explaining why **Wide-Column Cassandra (LSM append!)** crushes single SQL!",
        "**Storage:** `50B msgs/day × ~150 bytes avg` ≈ **`7.5 TB/day`** (~2.7 PB/year if retained server-side like Slack, or dramatically less if transient-delete after delivery like classic WhatsApp!) -> partitioned by `(channel_id, month)`.",
        "**WebSocket Gateway Fleet:** At `~100k–250k` concurrent sockets per tuned Epoll/Linux server -> `50M / 200k ≈ 250` Gateway instances globally!"
      ],
      apiDesign: [
        { method: "WS", endpoint: "/ws/connect", purpose: "Persistent bidirectional TLS frame pipe carrying chat messages, heartbeats, typing, & ACK/READ receipts." },
        { method: "GET", endpoint: "/v1/chats/{channelId}/messages?before={msg_id}&limit=50", purpose: "Offline catch-up & scroll history powered sequentially by Cassandra clustering." },
        { method: "POST", endpoint: "/v1/media/presign", purpose: "Upload encrypted photo/voice-note directly to S3 -> send tiny CDN key inside chat frame!" }
      ],
      databaseSchema: [
        { entity: "messages (Apache Cassandra)", fields: "channel_id UUID PARTITION KEY, msg_id BIGINT (Snowflake) CLUSTERING DESC, sender_id, body_or_media_key, client_msg_id", notes: "Sequential write path + `O(1)` newest-50 slice retrieval per conversation!" },
        { entity: "channel_members & sync_cursors", fields: "channel_id, user_id, last_delivered_id, last_read_id", notes: "Tracks unread counts and receipt watermarks efficiently without updating 50 separate messages individually!" },
        { entity: "ws_presence_directory (Redis Cluster)", fields: "online:{user_id} -> {gateway_node, last_seen_epoch} (TTL 60s)", notes: "Fast cross-gateway routing lookup & smoothed presence state." }
      ],
      components: [
        { name: "Stateful WebSocket Edge Fleet", responsibility: "Terminates TLS 1.3 WebSockets (`epoll`), holds open TCP descriptors, refreshes presence TTL every 25s." },
        { name: "Chat Router & Sequencer", responsibility: "Generates 64-bit Snowflake `msg_id`, deduplicates `client_msg_id`, persists cleanly, forwards to target Gateway." },
        { name: "Group Fan-Out Service", responsibility: "For small groups (`<=256`), pushes message references via Kafka to each member's gateway/offline queue cleanly." },
        { name: "Presence & Offline Push Service", responsibility: "Smooths heartbeat dropouts (30s grace window) and triggers FCM/APNs wakeup notifications." }
      ],
      requestFlows: [
        {
          flowName: "1-on-1 Message From Online Send to Offline Reconnect Sync",
          steps: [
            "1. Alice sends frame `(client_msg_id, chat_id, encrypted_payload)` over `WS-1`.",
            "2. Chat Core assigns Snowflake `msg_id`, writes idempotently to Cassandra, replies `✓ SENT` to Alice.",
            "3. Checks Redis Directory `online:bob`: if `WS-42` found -> pushes live via gRPC -> Bob ACKs -> Alice sees `✓✓`; if absent -> pushes FCM/APNs alert, and Bob fetches `WHERE msg_id > last_acked` on reconnect!"
          ]
        }
      ],
      scalingStrategy: [
        "Partition Cassandra by **`channel_id`** (with time-bucketing e.g. `(channel_id, month_bucket)` so a 10-year ultra-active group chat doesn't exceed Cassandra single-partition row limits!).",
        "Scale WebSocket gateways horizontally across regions; gracefully drain connections with reconnect jitter when deploying new binaries (**never disconnect 200k sockets simultaneously — Thundering Herd!**)."
      ],
      cachingStrategy: [
        "Store active **`user_id -> ws_gateway`**, **`last_seen` timestamps**, and recent **`channel_members` (`<=256` IDs)** in Redis so message routing runs at sub-5ms speed."
      ],
      failureHandling: [
        "**Thundering Herd During Gateway Reboot:** Spread WebSocket reconnect backoff with **Random Jitter (`1s–30s`)** so deploying 1 gateway never DDoSes Login/Redis!",
        "**Duplicate Offline Reconnect Frames:** Deduplicate cleanly via `(channel_id, client_msg_id)` idempotency check."
      ],
      bottlenecks: [
        "**Presence Status Storm (`50M Users`):** Flipping status immediately across 500 friends on every brief 4G blip saturates Pub/Sub! **Fix:** Refresh heartbeat every `25s` quietly with `60s` expiry AND fetch/subscribe Presence **lazily only for the active chat contacts currently open on screen**!",
        "**Mega-Partition History:** Split huge long-lived Slack channels via composite partition key `((channel_id, yyyy_mm), msg_id DESC)`!"
      ],
      securityAndReliability: [
        "Support **End-to-End Encryption (E2EE — Signal Protocol)** where server routes opaque encrypted ciphertexts unable to read message bodies, plus **WSS TLS 1.3** and auth verification."
      ],
      futureImprovements: [
        "Multi-Device Web/Desktop history sync & E2EE voice/video signaling (WebRTC ICE/STUN/TURN)."
      ]
    },

    practicalExample: {
      scenario:
        "Implementing **Client-Idempotent Chat Persistence + Cross-Gateway Route Decision & Heartbeat Presence Smoother** cleanly in Python.",
      walkthrough:
        "Observe three crisp mechanisms: `client_msg_id` deduplication preventing double messages on cellular reconnects, Redis gateway lookup deciding WS-push vs Offline Push, and 30s heartbeat grace smoothing Presence.",
      codeExamples: [
        {
          title: "chat_router.py — Idempotent Delivery, Gateway Route & Smoothed Presence",
          language: "python",
          caption: "Avoids duplicate chat texts on shaky mobile networks and routes cleanly between live WS gateways and offline push.",
          code: `class ChatMessageRouter:
    def __init__(self):
        self.dedup_seen: dict[tuple[str, str], int] = {}  # (channel, client_msg_id) -> msg_id
        self.user_gateway: dict[str, tuple[str, int]] = {}  # user -> (gw_host, last_hb_sec)
        self.channels: dict[str, list[dict]] = {}
        self.seq = 1000

    def heartbeat(self, user_id: str, gw_host: str, now_sec: int) -> None:
        self.user_gateway[user_id] = (gw_host, now_sec)

    def is_online(self, user_id: str, now_sec: int, grace_sec: int = 45) -> str | None:
        entry = self.user_gateway.get(user_id)
        if not entry:
            return None
        gw_host, last_hb = entry
        return gw_host if (now_sec - last_hb) <= grace_sec else None

    def send_message(self, channel_id: str, sender: str, recipient: str,
                     client_msg_id: str, text: str, now_sec: int) -> dict:
        key = (channel_id, client_msg_id)
        if key in self.dedup_seen:  # Cellular retry sends same client_msg_id -> dedup!
            return {"status": "ALREADY_SENT", "msg_id": self.dedup_seen[key]}

        self.seq += 1
        msg_id = self.seq
        self.dedup_seen[key] = msg_id
        self.channels.setdefault(channel_id, []).append({"msg_id": msg_id, "from": sender, "text": text})

        target_gw = self.is_online(recipient, now_sec)
        delivery_route = f"PUSH_LIVE_WS:{target_gw}" if target_gw else "APNS_FCM_OFFLINE_SYNC"
        return {"status": "SENT_SINGLE_TICK", "msg_id": msg_id, "route": delivery_route}`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Broadcast Every User's Online Flip Immediately vs Lazy Heartbeat Grace",
        problem: "Blasting `'Bob is Online / Offline'` to all 300 contacts whenever Bob walks through an elevator creates `N × 300` wasted Presence frames across mobile gateways!",
        languageNote: "Smooth Presence via heartbeat grace TTL AND fetch/subscribe **lazily** only for currently open chat windows.",
        languages: {
          python: {
            badTitle: "Eager Presence Broadcast on Every Disconnect",
            badCode: `# Elevator Wi-Fi flaps 5 times -> broadcasts 1,500 frames unnecessarily!
def on_ws_close(user_id):
    for friend in get_all_contacts(user_id):
        send_ws(friend, f"{user_id}:OFFLINE")`,
            whyBad: "Flapping mobile connections amplify Presence fan-out faster than actual chat traffic!",
            goodTitle: "Heartbeat TTL Grace + Lazy Screen Subscription",
            goodCode: `# Only mark Offline after missing 45s of heartbeats; query presence lazily when opening chat!
online_gw = is_online(peer_id, now_sec, grace_sec=45)`,
            whyGood: "Cuts Presence infrastructure traffic by >90% while staying accurate on active chats.",
            keyLines: [
              "Heartbeat grace handles temporary cellular switchover smoothly."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "WhatsApp, Discord & Slack Architectures",
        description: "**Discord** famously migrated massive chat messages onto **Cassandra / ScyllaDB** partitioned cleanly by `(channel_id, time_bucket)` paired with request coalescing; **WhatsApp** connects billions via lightweight Erlang/BEAM edge socket actors routing statefully via presence directories and offline push sync!"
      }
    ],

    advantages: [
      "Decoupled WebSocket Gateways scale horizontally via Redis routing.",
      "Cassandra wide-column partitioning handles millions of append writes + fast pagination seamlessly."
    ],

    limitations: [
      "Rolling restarts of WebSocket Gateways require careful connection drain + random reconnect jitter to avoid re-login stampedes."
    ],

    tradeOffs: [
      "**Watermarks vs Per-Message Receipts in Groups:** In a 256-person group chat, updating 256 separate DB flags for *every* message explodes writes! Track 1 single **`last_read_msg_id` watermark per `(user, group)`** instead—any `msg_id <= min(member.last_read_id)` is read by everyone cleanly!"
    ],

    comparisons: [
      {
        title: "Real-Time Chat Protocol & Storage Trade-Offs",
        headers: ["Subsystem", "Chosen Design", "Alternative Rejected & Why"],
        rows: [
          ["Transport", "**Persistent TLS WebSockets** (`wss://`)", "HTTP Short Polling wastes 99% headers & kills mobile batteries"],
          ["Gateway Routing", "**Redis Directory (`user -> WS Node`) + gRPC**", "L4 Round-Robin alone cannot tell which WS node holds Bob!"],
          ["Chat Persistence", "**Cassandra `((channel_id, month), msg_id)`**", "Single SQL primary bottlenecks under `500k+ msgs/sec`"],
          ["Presence Detection", "**25s Heartbeat + 45s Grace + Lazy Pull**", "Instant disconnect broadcasts trigger massive 4G flap storms"]
        ]
      }
    ],

    commonMistakes: [
      "Trusting client-device timestamps (`Date.now()`) to sort messages—phones have wrong clocks (`+5m / -2h`)! Always order messages by server-assigned **Snowflake / per-channel sequence IDs**!",
      "Letting 1 busy Slack channel live in a single unbounded Cassandra partition (`channel_id` only) forever—always add a **time bucket** `((channel_id, yyyy_mm), msg_id)`!",
      "Not adding **jittered reconnect backoff** when WebSocket gateway servers restart."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Ordering",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why must Real-Time Chat order messages by server-assigned Snowflake / Sequence IDs instead of client phone timestamps?",
        hint: "Mobile device clocks suffer clock skew and offline time differences; a server-assigned monotonic `msg_id` guarantees deterministic ordering inside the conversation."
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a Real-Time Chat System (WhatsApp/Slack Lite): cover Stateful WebSockets + Redis Gateway Directory, Cassandra schema + time bucketing, Sent/Delivered/Read receipts, Group Fan-out, Offline Sync, and Presence smoothing.",
        hint: "Trace Alice `WS-1` -> Chat Core (`Snowflake` + `client_msg_id` dedup + Cassandra) -> `Redis` lookup -> Bob `WS-42` OR APNs/FCM Push, plus 45s heartbeat Presence grace & read watermarks."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How does Chat Service know which WebSocket Gateway holds User B connected?",
          answer:
            "Every WebSocket Gateway registers connected users into a shared **Redis Routing Directory** (`user_id -> ws_gateway_host` refreshed by heartbeats). Chat Core looks up User B's host and forwards the message via gRPC/Pub-Sub—or falls back to APNs/FCM Push if offline."
        }
      ],
      fiveMark: `**Real-Time Chat Core HLD:**
1. **Stateful WebSockets + Redis Directory:** Persistent \`wss://\` sockets register \`user_id -> gateway_node\` in Redis (refreshed via 25s heartbeats), enabling fast cross-gateway delivery.
2. **Cassandra History Storage:** Store messages under \`PRIMARY KEY ((channel_id, month_bucket), msg_id DESC)\` using server Snowflake \`msg_id\`s (immune to phone clock skew) and \`client_msg_id\` deduplication.
3. **Receipts, Presence & Sync:** Track Sent (persisted), Delivered (phone ACK), Read (channel \`last_read\` watermark), offline APNs/FCM push wakeup, and smoothed 45s Presence grace.`,
      tenMark: `**1. Core Scale & Requirements:**
Support \`50M+\` concurrent open WebSockets, \`500k+ msgs/sec\`, strict per-chat order, delivery receipts, offline catch-up, and presence without flapping storms.

**2. Architecture & Data Flow:**
- **WS Edge Gateways -> Chat Service -> Cassandra:** \`client_msg_id\` deduplicates cellular retries; server Snowflake \`msg_id\` orders history inside monthly time-bucketed Cassandra partitions; sender immediately receives \`✓ SENT\`.
- **Cross-Gateway Route & Offline Fallback:** Chat Core queries **Redis Directory** (\`bob -> WS-42\`) to push live via gRPC/PubSub (emitting \`✓✓ DELIVERED\` on ACK) or queues **FCM/APNs Push** for offline reconnect sync (\`msg_id > last_acked\`).

**3. Operational Hardening:**
Track Group Read Receipts cleanly via \`last_read_msg_id\` watermarks, apply 45s Presence grace + lazy screen pulls, offload voice/video to Presigned S3/CDN, and jitter WS reconnects during gateway restarts.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Real-Time Chat HLD: Stateful TLS WebSockets + Redis Directory (`user -> WS node`), Server Snowflake `msg_id` + `client_msg_id` dedup inside time-bucketed Cassandra `((channel_id, month), msg_id DESC)`, `✓/✓✓/Blue` receipts via watermarks, offline APNs/FCM sync, and jittered Presence + Reconnect!",
      keyDefinitions: [
        { term: "WS Routing Directory", definition: "Fast Redis lookup mapping active users to their current stateful WebSocket Gateway server." },
        { term: "Read Watermark", definition: "Single `last_read_msg_id` per `(user, channel)` tracking unread/read receipts efficiently." }
      ],
      keyPoints: [
        "Order messages strictly by server Snowflake IDs, NOT skewed mobile device clocks.",
        "Always add random reconnect jitter on WS gateway restarts to prevent auth thundering herds."
      ],
      keyDifferences: [
        "1-on-1 / Small Group (`<=256` Push Fan-Out) vs Giant Broadcast Channels (Pull on view like Social Media)."
      ]
    },

    references: [
      {
        title: "Discord Engineering: How Discord Stores Trillions of Messages",
        publisher: "Discord Engineering / ScyllaDB & Cassandra Reference",
        note: "Real-world architecture notes on time-bucketed channel partitions, request coalescing, and stateful WS routing."
      }
    ]
  },

  relatedTopics: ["unit-3-3", "unit-4-0", "unit-4-2", "unit-5-6"]
};

export default unit57;
