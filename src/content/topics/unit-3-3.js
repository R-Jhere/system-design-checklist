const unit33 = {
  id: "unit-3-3",
  unitId: "unit-3",
  title: "REST vs RPC vs GraphQL vs WebSockets",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["rest", "rpc", "grpc", "graphql", "websockets", "api style", "protobuf"],
  syllabusAlignment: [
    "API communication protocols",
    "REST vs gRPC vs GraphQL vs WebSockets"
  ],

  sections: {
    introduction: {
      summary:
        "When services talk across a network, picking the right communication style shapes bandwidth, latency, mobile battery usage, and developer velocity.\n\n**REST** models resources cleanly over HTTP; **RPC / gRPC** invokes high-speed binary procedures between internal microservices; **GraphQL** lets mobile clients fetch exact nested fields in one round trip; and **WebSockets** maintain persistent full-duplex pipes for real-time chat and stock tickers!",
      learningObjectives: [
        "Compare **REST**, **RPC (gRPC)**, **GraphQL**, and **WebSockets** cleanly across payload format, HTTP usage, caching, real-time streaming, and ideal use cases.",
        "Understand real pitfalls like **over-fetching / under-fetching in REST**, **N+1 query explosion in GraphQL**, and **stateful connection scaling in WebSockets**.",
        "Pick the optimal API protocol for public APIs, internal microservices, mobile feeds, and real-time chat/trading."
      ]
    },

    prerequisites: [
      {
        topic: "Latency vs Throughput & Monolithic vs N-tier (unit-3-2, unit-3-0)",
        reason: "Network serialization size (JSON vs Protobuf) and connection setup overhead directly govern distributed latency."
      }
    ],

    whyNeeded: {
      problem:
        "Using REST polling every 1 second for live stock prices wastes 99% of HTTP headers and destroys battery life (**WebSockets** territory!). Sending verbose 5 KB JSON payloads inside 15 internal microservice hops adds huge serialization CPU overhead (**gRPC Protobuf** wins!). Conversely, mobile apps fetching a Screen need 1/5th of a bloated REST endpoint or 4 cascading REST calls (**GraphQL** wins!).",
      solution:
        "Match each boundary to its natural protocol: **REST** for public/cacheable CRUD APIs, **gRPC** for low-latency service-to-service calls, **GraphQL** for flexible UI/BFF data aggregation, and **WebSockets** for bidirectional live push."
    },

    analogy: {
      title: "Four Ways to Order & Receive Food From a Kitchen",
      story:
        "- **REST = Ordering From Standard Menu Categories (`GET /burgers/5`, `POST /orders`):** Clear, universal, easy to cache static menus on shelves (CDN!). Downside: if you only want cheese + bun, you still receive the entire fixed platter (over-fetching) or make 3 separate trips for burger + fries + drink (under-fetching).\n- **gRPC = High-Speed Walkie-Talkie Binary Codes Between Kitchen Stations:** Chefs skip polite long sentences and bark compact coded commands (`PREP(item=7, qty=2)`) over an always-open intercom (HTTP/2 binary Protobuf!). Insanely fast internally, unreadable to casual walk-in customers.\n- **GraphQL = Custom Build-Your-Own Bowl Sheet:** You hand the waiter ONE custom checkbox sheet (`give me order.id, user.name, lastItem.price ONLY`), and get back *precisely* those nested fields in one trip!\n- **WebSocket = Continuous Conveyor Belt / Open Phone Line:** Instead of knocking on the door repeatedly asking *'Any new messages?'*, a single open tunnel streams updates both directions instantly the millisecond they occur!",
      mapping:
        "**Universal Resource Menu** = REST. **Fast Internal Kitchen Intercom** = gRPC. **Exact-Field Custom Sheet** = GraphQL. **Open 2-Way Stream** = WebSockets."
    },

    simpleExplanation:
      "Understand each protocol's superpower and trade-off:\n\n1. **REST (Representational State Transfer):**\n- **Model:** Nouns/Resources + standard HTTP Verbs (`GET`, `POST`, `PUT`, `DELETE`), typically JSON over HTTP/1.1 or HTTP/2.\n- **Superpower:** Universal browser support, built-in **HTTP / CDN caching** (`GET /products/42`), human-readable.\n- **Weakness:** Rigid response schemas cause **over-fetching** (giant JSON blobs) or **under-fetching** (multiple `/user`, `/orders`, `/items` round trips).\n\n2. **RPC / gRPC (Remote Procedure Call):**\n- **Model:** Action verbs (`PaymentService.AuthorizeCard(req)`) using strongly typed **Protocol Buffers (Protobuf)** binary payloads over persistent **HTTP/2** multiplexed streams.\n- **Superpower:** Tiny binary payloads (~3–10x smaller/faster than JSON parsing!), strict `.proto` contracts across Go/C++/Python/Java, and HTTP/2 streaming.\n- **Weakness:** Hard to inspect in casual `curl`/browser tabs and poor CDN edge caching.\n\n3. **GraphQL:**\n- **Model:** Single endpoint (`POST /graphql`) where clients send declarative queries specifying exact nested fields; resolves cleanly across sources.\n- **Superpower:** Solves over/under-fetching for diverse mobile/web clients in 1 round trip.\n- **Weakness:** Breaks trivial HTTP URL caching (`POST`), adds **N+1 DB query** risk unless solved with **DataLoader batching**, and exposes complex query-depth DoS vectors.\n\n4. **WebSockets:**\n- **Model:** Upgrades HTTP handshake (`101 Switching Protocols`) to a long-lived, full-duplex TCP connection (`ws://` / `wss://`).\n- **Superpower:** Sub-millisecond bidirectional push (Chat, Live Trading Order Books, Collaborative Cursors, Multiplayer Games).\n- **Weakness:** Connections are **stateful**—load balancers need L4/long-lived connection handling + Redis Pub/Sub to fan messages across servers!",

    formalDefinition:
      "**REST** exposes resource-oriented HTTP endpoints with uniform semantics; **RPC/gRPC** executes typed remote procedure contracts via binary serialization over HTTP/2; **GraphQL** provides a typed query language for client-driven exact field retrieval; and **WebSockets** establish persistent full-duplex TCP communication channels over a single upgraded HTTP handshake.",

    howItWorks: [
      {
        step: "Step 1 — Pick Public/Cacheable CRUD -> REST",
        detail: "Use `GET/POST/PUT/DELETE` with status codes (`200/201/400/404`) and `Cache-Control` / `ETag` headers cleanly on Edge CDNs."
      },
      {
        step: "Step 2 — Pick Internal Microservice Mesh -> gRPC",
        detail: "Define `.proto` contracts once, generate fast C++/Go/Python stubs, and reuse multiplexed HTTP/2 connections internally."
      },
      {
        step: "Step 3 — Pick Mobile BFF / Complex Graphs -> GraphQL (+ DataLoader)",
        detail: "Aggregate user, orders, and recommendations cleanly while batching nested resolver IDs via DataLoader to stop N+1 DB loops."
      },
      {
        step: "Step 4 — Pick Bidirectional Real-Time Push -> WebSockets (+ Pub/Sub)",
        detail: "Upgrade client socket cleanly; route cross-server chat/ticker events via Redis Pub/Sub or Kafka to whichever gateway server holds the user's open WebSocket."
      }
    ],

    diagrams: [
      {
        title: "Choosing Between REST, gRPC, GraphQL & WebSockets",
        caption: "Match protocol strengths cleanly across external web APIs, mobile feeds, internal microservices, and live streams.",
        walkthrough: "Notice modern architectures combine them cleanly: External API Gateway exposes REST/GraphQL or WebSockets to clients, while internal microservices talk gRPC!",
        chart: `flowchart TD
    Q{"What Communication Need?"} -->|Public API + CDN Cacheability| R["REST\nHTTP Verbs + JSON + ETags"]
    Q -->|Internal High-Speed Services| G["gRPC\nProtobuf + HTTP/2 Streams"]
    Q -->|Flexible UI / Avoid Over-fetching| QG["GraphQL\nExact Fields + DataLoader"]
    Q -->|Instant 2-Way Real-Time Push| W["WebSockets\nPersistent Stateful TCP Tunnel"]

    classDef q fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef p fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    class Q q;
    class R,G,QG,W p;`
      }
    ],

    practicalExample: {
      scenario:
        "Contrasting a concise **gRPC Protobuf Contract** alongside a **GraphQL Exact-Field Query** solving REST under-fetching.",
      walkthrough:
        "Notice how `.proto` locks strict binary schemas for internal calls while GraphQL fetches `User + Orders` in a single flexible query.",
      codeExamples: [
        {
          title: "payment_service.proto — Strongly Typed Internal gRPC Contract",
          language: "proto",
          caption: "Binary Protobuf numbering (`= 1`, `= 2`) eliminates field name string repetition on the wire.",
          code: `syntax = "proto3";
package payments;

service PaymentGateway {
  rpc Authorize (AuthRequest) returns (AuthReply);
}

message AuthRequest {
  string idempotency_key = 1;
  int64 amount_paise = 2;
  string currency = 3;
}

message AuthReply {
  bool approved = 1;
  string txn_id = 2;
}`
        },
        {
          title: "feed_query.graphql — Fetching Exact Nested Fields (No Over-Fetching)",
          language: "graphql",
          caption: "Client receives strictly `{ name, recentOrders: [{ id, total }] }` in one network hop.",
          code: `query MobileHome($userId: ID!) {
  user(id: $userId) {
    name
    recentOrders(limit: 2) {
      id
      total
    }
  }
}`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Use HTTP Short Polling When Real-Time Push Is Needed",
        problem: "Making 100,000 chat clients send `GET /messages/new` every 1 second fires 100,000 wasted HTTP requests per second (99% empty responses!).",
        languageNote: "Replace aggressive polling loops with WebSockets (2-way) or SSE (1-way server push).",
        languages: {
          python: {
            badTitle: "Wasteful Short-Polling Timer Loop",
            badCode: `# Sends full HTTP headers every 1 second even when nobody typed anything!
while True:
    res = http.get("https://chat.app/api/messages?since=" + last_ts)
    sleep(1)`,
            whyBad: "Floods API gateways & DB with idle checks, burns mobile battery, and still adds up to 1s delay.",
            goodTitle: "Event-Driven WebSocket Push",
            goodCode: `# Single persistent upgrade; wakes ONLY when a frame arrives!
async with websockets.connect("wss://chat.app/ws") as ws:
    async for msg in ws:
        render_message(msg)`,
            whyGood: "Zero empty polling requests and instant sub-10ms message delivery.",
            keyLines: [
              "`async for msg in ws` suspends cleanly until real data arrives."
            ]
          },
          cpp: {
            badTitle: "Tight Timer HTTP Polling",
            badCode: `while (running) {
  auto updates = httpGet("/prices?sym=NIFTY"); // Repeated TCP/TLS/Header cost
  std::this_thread::sleep_for(std::chrono::milliseconds(500));
}`,
            whyBad: "Repeats headers endlessly even during unchanged market ticks.",
            goodTitle: "Persistent WebSocket Frame Handler",
            goodCode: `ws.onMessage([](const std::string& tickFrame) {
  orderBook.applyDelta(tickFrame); // Instant push with 2-byte WS frame overhead!
});`,
            whyGood: "Microsecond push delivery once upgraded over TCP.",
            keyLines: [
              "Persistent socket removes per-message HTTP header & handshake overhead."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Real Multi-Protocol Backends (Uber, Netflix, Slack)",
        description: "Slack/WhatsApp Web use **WebSockets** for live messages; internal Google/Netflix backend meshes run **gRPC**; Shopify/GitHub offer **GraphQL** alongside **REST** public APIs."
      }
    ],

    advantages: [
      "**REST:** Ubiquitous tooling and effortless HTTP/CDN caching.",
      "**gRPC:** Fast compact binary serialization + HTTP/2 multiplexing + strict schema generation.",
      "**GraphQL:** Eliminates mobile under/over-fetching cleanly in 1 request.",
      "**WebSockets:** True bidirectional low-latency persistent push."
    ],

    limitations: [
      "**REST:** Over/under-fetching on nested UI screens.",
      "**gRPC:** Limited direct browser support (needs gRPC-Web proxy) and poor URL caching.",
      "**GraphQL:** Complex N+1 resolver risk, harder HTTP caching, query-complexity DoS exposure.",
      "**WebSockets:** Stateful open sockets consume server file descriptors & complicate load balancer drains."
    ],

    tradeOffs: [
      "**SSE (Server-Sent Events) vs WebSockets:** If updates flow **only Server -> Client** (AI streaming responses, live cricket scores), **SSE** stays plain HTTP without stateful bidirectional complexity!"
    ],

    comparisons: [
      {
        title: "REST vs RPC (gRPC) vs GraphQL vs WebSockets Matrix",
        headers: ["Dimension", "REST", "gRPC (RPC)", "GraphQL", "WebSockets"],
        rows: [
          ["Core Abstraction", "Resources + HTTP Verbs", "Remote Service Procedures", "Typed Graph Query Schema", "Persistent 2-Way Frame Stream"],
          ["Payload Format", "JSON / Text (usually)", "Binary **Protobuf** (compact!)", "JSON query + JSON response", "Binary or UTF-8 frames"],
          ["Transport", "HTTP/1.1 or HTTP/2", "**HTTP/2** (multiplexed)", "HTTP `POST /graphql`", "Upgraded persistent TCP"],
          ["Native HTTP/CDN Cache", "**Strong** (`GET`, `ETag`)", "Weak / None", "Hard (`POST` mutations/queries)", "None (live stream)"],
          ["Real-Time 2-Way Push", "No (needs polling)", "Yes (HTTP/2 bidirectional)", "Via Subscriptions (over WS)", "**Native full-duplex**"],
          ["Primary Pitfall", "Over-fetching / Under-fetching", "Harder browser debugging", "N+1 Queries (fix w/ DataLoader)", "Stateful socket LB & Pub/Sub routing"],
          ["Best Use Case", "Public APIs & CRUD web", "Internal microservices mesh", "Mobile/Web BFF aggregation", "Chat, Trading, Gaming, Live Cursors"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking GraphQL connects directly to your SQL DB automatically—GraphQL is an API layer whose resolver functions call services/DBs (and require **DataLoader** to prevent `N+1` queries!).",
      "Forgetting that WebSockets require **L4 or sticky/long-lived L7 proxy configuration** + Redis Pub/Sub across horizontal chat servers so Server A can push to a user connected on Server B.",
      "Picking gRPC for a public browser-facing marketing website where human-readable JSON & CDN caching in REST are much simpler."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What are over-fetching and under-fetching in REST, and how does GraphQL solve them?",
        hint: "Over-fetching downloads unused JSON fields; under-fetching forces multiple sequential requests; GraphQL fetches exact requested nested fields in a single query."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why is gRPC preferred over REST for internal microservice-to-microservice communication?",
        hint: "Explain binary Protobuf size/speed vs text JSON, strict `.proto` schema contracts, HTTP/2 multiplexing, and bidirectional streaming."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare REST, RPC (gRPC), GraphQL, and WebSockets across architecture, transport, caching, latency, weaknesses, and ideal real-world use cases.",
        hint: "Present the full 4-way comparison matrix plus concrete scenarios (Public Storefront -> REST, Microservices -> gRPC, Mobile Feed -> GraphQL, Chat/Stock Ticker -> WebSockets)."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "When should you prefer WebSockets over REST?",
          answer:
            "Use **WebSockets** when low-latency, high-frequency **bidirectional real-time push** is required (such as live chat, collaborative editing, multiplayer games, or stock tickers) instead of wasteful REST polling."
        }
      ],
      fiveMark: `**REST vs gRPC vs GraphQL vs WebSockets:**
1. **REST:** Resource URLs + HTTP verbs + JSON. Best for public APIs and Edge/HTTP caching; suffers from over-fetching/under-fetching.
2. **gRPC:** Action stubs using compact binary Protobuf over multiplexed HTTP/2. Ultra-fast internal microservice communication, poor casual browser/CDN cache support.
3. **GraphQL:** Single endpoint fetching exact nested fields requested by mobile/web UIs cleanly (pair with DataLoader to stop N+1 DB queries).
4. **WebSockets:** Persistent full-duplex TCP connection upgraded from HTTP for instant chat/gaming/trading updates.`,
      tenMark: `**1. Overview:**
Modern distributed applications combine multiple API protocols based on payload efficiency, browser compatibility, caching needs, and real-time interactivity.

**2. Detailed Protocol Breakdown:**
- **REST:** Built around resources (\`/orders/42\`) and standard HTTP verbs. Leverages CDN caching (\`ETag\`, \`Cache-Control\`) effortlessly, though nested views trigger over/under-fetching.
- **RPC / gRPC:** Built around typed \`.proto\` service procedures serialized in compact binary Protobuf over HTTP/2. Cuts CPU parsing and bandwidth internally between backend microservices.
- **GraphQL:** Empowers clients to specify exact fields in one request, eliminating mobile chattiness while requiring DataLoader batching to prevent N+1 DB explosions.
- **WebSockets:** Upgrades an HTTP request into a persistent full-duplex TCP socket for sub-10ms bidirectional streaming (requiring Redis Pub/Sub across horizontal gateway instances).

**3. Synthesis Decision Guide:**
Public API -> REST; Mobile BFF -> GraphQL; Internal Microservices -> gRPC; Live Chat/Ticker -> WebSockets.`
    },

    quickRevision: {
      oneMinuteSummary:
        "REST = cacheable public HTTP resources; gRPC = fast Protobuf over HTTP/2 for internal services; GraphQL = exact client-specified nested queries (+ DataLoader); WebSockets = persistent full-duplex real-time stream.",
      keyDefinitions: [
        { term: "gRPC", definition: "High-performance RPC framework using binary Protocol Buffers over HTTP/2." },
        { term: "Over-fetching", definition: "API returning excess fields unused by client UI (solved by GraphQL)." },
        { term: "WebSockets", definition: "Upgraded stateful full-duplex TCP connection enabling bidirectional server/client push." }
      ],
      keyPoints: [
        "Always pair GraphQL resolvers with DataLoader to avoid N+1 SQL queries.",
        "Use SSE instead of WebSockets when you only need 1-way server-to-client streaming."
      ],
      keyDifferences: [
        "REST (HTTP Cache King) vs gRPC (Internal Speed King) vs GraphQL (Exact Mobile Query King) vs WebSockets (Live Push King)."
      ]
    },

    references: [
      {
        title: "Designing Web APIs & gRPC Official Documentation",
        publisher: "Google / Cloud Native Computing Foundation (CNCF)",
        note: "Specifications for REST semantics, HTTP/2 Protobuf RPC, GraphQL resolvers, and RFC 6455 WebSockets."
      }
    ]
  },

  relatedTopics: ["unit-3-2", "unit-3-4", "unit-4-1", "unit-5-7"]
};

export default unit33;
