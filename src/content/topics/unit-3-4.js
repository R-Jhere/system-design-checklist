const unit34 = {
  id: "unit-3-4",
  unitId: "unit-3",
  title: "L4 vs L7 Load Balancing",
  difficulty: "Intermediate",
  estimatedMinutes: 25,
  keywords: ["load balancer", "layer 4", "layer 7", "l4", "l7", "reverse proxy", "tls termination"],
  syllabusAlignment: [
    "Layer 4 load balancing",
    "Layer 7 load balancing"
  ],

  sections: {
    introduction: {
      summary:
        "Imagine your website becomes popular and one server can no longer handle all the visitors. You add ten backend servers, but users still type a single website address like `shop.example.com`. You place a **load balancer** in front of those servers to share incoming traffic fairly.\n\n**Layer 4 (L4)** and **Layer 7 (L7)** load balancing are two ways that traffic director decides which server gets each request: one looks only at the outer network address (fast and simple), while the other opens and reads the actual request message (smart and flexible).",
      learningObjectives: [
        "Understand why load balancers inspect different levels of network information.",
        "Clearly distinguish L4 (Transport Layer) and L7 (Application Layer) load balancing.",
        "Follow step-by-step how packets and HTTP requests travel through L4 vs L7 balancers.",
        "Choose between L4 and L7 for real systems and answer 2-, 5-, and 10-mark exam questions."
      ]
    },

    prerequisites: [
      {
        topic: "Vertical vs Horizontal Scaling (unit-3-1)",
        reason: "Load balancing is needed once you scale horizontally across multiple servers."
      },
      {
        topic: "IP, Port & HTTP Requests",
        reason: "Every web request has a network address (IP + Port like `203.0.113.10:443`) and an application message (like `GET /orders`)."
      }
    ],

    whyNeeded: {
      problem:
        "Once your system runs multiple servers—for instance, dedicated servers for `/catalog` and dedicated servers for `/payments`—how does incoming traffic reach the right server pool? If a traffic router cannot inspect URL paths or cookies, every request looks like raw encrypted network bytes and can only be spread blindly.",
      solution:
        "Using **L4** gives ultra-fast packet forwarding when raw speed matters and content inspection is unnecessary. Using **L7** lets the load balancer inspect HTTP paths, headers, and cookies so requests reach the exact microservice pool with centralized TLS security."
    },

    analogy: {
      title: "An Office Building Mailroom Receptionist",
      story:
        "Think of a large office building mailroom receiving thousands of letters every hour.\n\nAn **L4 receptionist** only glances at the sender and suite number written on the outside of the sealed envelope (`IP and Port`) and immediately drops it into an elevator going to one of the general floors—super fast, zero reading time, and completely blind to what is written inside.\n\nAn **L7 receptionist** opens the envelope, reads the letter's subject line (`'Billing Inquiry'` vs `'Technical Support'`), and routes it specifically to the Billing team or Tech Support team—smarter routing, at the cost of extra reading time.",
      mapping:
        "**Sealed envelope address** = IP address and TCP/UDP port (Transport Layer 4). **Letter contents & subject line** = HTTP URL path, Host header, and cookies (Application Layer 7). Note where the analogy ends: in real networks, an L7 balancer also acts as a two-hop proxy that terminates the client's TCP/TLS connection and opens a separate connection to the backend."
    },

    simpleExplanation:
      "Network data travels in wrapped layers, much like nested envelopes:\n\n- **Outer Transport Layer (Layer 4 — TCP/UDP):** Contains source IP, destination IP, and port numbers (for example, port `443` for HTTPS). It does *not* know what URL page you asked for.\n- **Inner Application Layer (Layer 7 — HTTP/HTTPS):** Contains the readable web request—method (`GET`/`POST`), URL path (`/api/orders`, `/static/logo.png`), domain Host header, and cookies.\n\nNow compare the two balancers:\n1. **L4 Load Balancer** stops reading at Layer 4. When a client connects, it picks one backend server using IP + port and forwards packets back and forth for that connection without decrypting TLS or reading HTTP.\n2. **L7 Load Balancer** goes all the way to Layer 7. It finishes the encrypted TLS connection with the client itself, reads the decrypted HTTP URL and headers, applies smart routing rules (like sending `/api/*` to API servers and `/images/*` to media servers), and passes the request along to the chosen server.",

    formalDefinition:
      "**Layer 4 (Transport Layer) Load Balancing** distributes network packets or connection flows across backend servers using transport metadata—source/destination IP addresses, TCP/UDP ports, and protocol—without inspecting application payloads.\n\n**Layer 7 (Application Layer) Load Balancing** acts as an application-aware reverse proxy that terminates the client's TCP and TLS connections, parses application-layer data (HTTP methods, URLs, headers, cookies), and routes individual requests to specialized backend server pools.",

    howItWorks: [
      {
        step: "L4 Flow — Step 1 (Connection Arrival)",
        detail: "Client sends a TCP SYN packet to the load balancer's virtual IP and port (e.g., `203.0.113.10:443`)."
      },
      {
        step: "L4 Flow — Step 2 (Backend Selection)",
        detail: "The L4 balancer hashes the 5-tuple (source IP, source port, destination IP, destination port, protocol) or applies a selection rule (such as Round Robin) to pick one healthy backend server and stores the mapping in a connection table."
      },
      {
        step: "L4 Flow — Step 3 (Packet Forwarding)",
        detail: "The balancer rewrites destination IP/port (NAT/DNAT) or forwards frames (Direct Server Return) to that backend. All packets in that TCP connection travel along the same mapping without payload inspection."
      },
      {
        step: "L7 Flow — Step 1 (Client Termination)",
        detail: "The L7 balancer completes the TCP 3-way handshake and TLS handshake directly with the client (TLS termination)."
      },
      {
        step: "L7 Flow — Step 2 (HTTP Inspection)",
        detail: "Now able to read the decrypted HTTP request, the balancer inspects the URL path, Host header, method, and cookies against routing rules."
      },
      {
        step: "L7 Flow — Step 3 (Backend Proxy Request)",
        detail: "The balancer forwards the request over a separate (often pooled keep-alive) backend TCP connection to the matching microservice pool and streams the response back to the client."
      }
    ],

    diagrams: [
      {
        title: "L4 vs L7 Load Balancing Flow",
        caption: "L4 forwards packets using IP + Port without TLS decryption; L7 terminates TCP/TLS and routes individual HTTP requests by path and headers.",
        chart: `flowchart TD
    C["Client Browser / App"] --> LB{"Load Balancer Decision"}

    subgraph L4["Layer 4: Transport Load Balancing"]
      direction TB
      L4R["Reads: Src/Dst IP + TCP/UDP Port\nNo TLS decryption, no HTTP parsing"]
      L4B1["Backend Server 1"]
      L4B2["Backend Server 2"]
      L4R -->|"TCP/UDP Forward"| L4B1
      L4R -->|"TCP/UDP Forward"| L4B2
    end

    subgraph L7["Layer 7: Application Load Balancing"]
      direction TB
      L7R["Terminates TCP + TLS\nReads: Host, Path, Headers, Cookies"]
      S1["/api/* -> API Service Pool"]
      S2["/static/* -> Media / Cache Pool"]
      L7R -->|"Path Rule 1"| S1
      L7R -->|"Path Rule 2"| S2
    end

    LB -->|"Fast Packet Routing"| L4R
    LB -->|"Content-Aware Proxy"| L7R`
      }
    ],

    practicalExample: {
      scenario:
        "Suppose an online store serves both `GET /catalog/shoes` (handled by a Catalog service) and `POST /checkout/pay` (handled by a Payments service) under `https://shop.example.com`.",
      walkthrough:
        "- **With only an L4 Load Balancer on port 443:** The balancer only sees encrypted TCP packets going to port 443. It cannot read `/catalog/shoes` or `/checkout/pay`, so both requests must land on the same generic backend server group.\n- **With an L7 Load Balancer:** The balancer terminates TLS at the edge, reads the HTTP URL path, routes `/catalog/*` to the auto-scaled Catalog server pool, and routes `/checkout/*` to the hardened Payments server pool with stricter rate limits and timeouts.\n\n**Notice what happens to client IP in L7:** Because the L7 balancer opens a new backend TCP connection, the backend server sees the balancer's IP unless L7 adds the `X-Forwarded-For` HTTP header."
    },

    realWorldApplications: [
      {
        context: "Cloud Edge & Non-HTTP Workloads (L4)",
        description: "Products like AWS Network Load Balancer, HAProxy TCP mode, and NGINX `stream` handle extreme packet throughput, databases, gaming, VoIP, or end-to-end encrypted TLS pass-through."
      },
      {
        context: "API Gateways & Microservices Routing (L7)",
        description: "Products like AWS Application Load Balancer, Envoy, and NGINX `http` route REST/gRPC traffic by URL path or hostname, enforce rate limits/WAF rules, and offload TLS certificates."
      }
    ],

    advantages: [
      "L4: Ultra-low latency and minimal CPU/memory overhead because payloads are never decrypted or parsed.",
      "L4: Protocol-agnostic—works for any TCP or UDP traffic (HTTP, databases, custom binary protocols, gaming).",
      "L4: Preserves true end-to-end TLS encryption directly to backend servers when pass-through security is mandatory.",
      "L7: Smart content-based routing by URL path, Host header, HTTP method, headers, or cookies.",
      "L7: Centralized TLS termination, compression, caching, and Web Application Firewall (WAF) protection.",
      "L7: Supports backend connection pooling and safe retries on idempotent HTTP requests."
    ],

    limitations: [
      "L4: Cannot route based on URL path, Host header, cookies, or HTTP method.",
      "L4: Cannot block malformed HTTP payloads or apply per-route rate limits.",
      "L4: Long-lived HTTP/2 or gRPC TCP connections stay pinned to one backend even when new servers are added.",
      "L7: Higher latency and CPU cost per request because of TCP/TLS termination and HTTP parsing.",
      "L7: Acts as a decryption boundary; requires re-encryption (e.g., mTLS) if traffic between L7 and backends must stay encrypted."
    ],

    tradeOffs: [
      "**Two-tier edge architecture:** High-scale production systems often put an L4 balancer at the outer edge (for fast DDoS tolerance and static IP entry) forwarding into an L7 fleet (for smart HTTP routing and TLS termination)."
    ],

    comparisons: [
      {
        title: "Layer 4 (L4) vs Layer 7 (L7) Load Balancing",
        headers: ["Dimension", "Layer 4 (L4)", "Layer 7 (L7)"],
        rows: [
          ["OSI Layer", "Layer 4 (Transport — TCP/UDP)", "Layer 7 (Application — HTTP/HTTPS/gRPC)"],
          ["Information Inspected", "Source/Destination IP, Ports, Protocol", "URL Path, Host, Headers, Cookies, Method"],
          ["TLS Handling", "Pass-through (does not decrypt payload)", "Typically terminates TLS at the load balancer"],
          ["TCP Connections", "Single end-to-end connection (via NAT/DSR)", "Two separate connections: Client-LB and LB-Backend"],
          ["Latency & CPU Cost", "Very low latency, minimal CPU usage", "Slightly higher latency, higher CPU/memory usage"],
          ["Best Use Cases", "High-throughput TCP/UDP, databases, gaming, TLS passthrough", "Microservice path routing, API gateways, A/B testing, WAF"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking L4 load balancers can route `/api` and `/images` to different servers—L4 never reads HTTP URLs.",
      "Assuming L7 is always slower end-to-end—L7 keep-alive connection pooling and edge TLS session reuse can actually reduce handshake latency compared to hitting cold backend servers directly.",
      "Forgetting to configure `X-Forwarded-For` (or PROXY protocol) on L7, causing backend logs and rate limiters to see the load balancer's IP instead of the user's IP.",
      "Confusing L4/L7 (which layer is inspected) with load balancing algorithms like Round Robin or Least Connections (which pick which healthy server receives the next connection/request)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Which fields does a Layer 4 load balancer inspect to route traffic?",
        hint: "Mention the 5-tuple: source IP, source port, destination IP, destination port, and transport protocol (TCP/UDP)."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate between Layer 4 (L4) and Layer 7 (L7) load balancing with suitable examples.",
        hint: "Compare OSI layer, inspected metadata, TLS handling, overhead, and examples (TCP port 443 vs `/api` vs `/static`)."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Scenario",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why can an L4 load balancer not perform URL-based or cookie-based routing? How does L7 solve this?",
        hint: "Explain L4 stops at transport headers and leaves HTTP encrypted/unparsed, whereas L7 terminates TLS and parses HTTP headers/paths."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Diagram",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how L4 and L7 load balancers work internally. Draw a neat architecture diagram comparing both and discuss when to choose each in a scalable web system.",
        hint: "Cover step-by-step packet/proxy mechanics, diagram showing NAT/DSR vs two-connection TLS termination, trade-offs, and selection guide."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Define Layer 4 (L4) load balancing.",
          answer:
            "**Layer 4 load balancing** operates at the OSI Transport Layer, forwarding TCP/UDP packets across backend servers using only IP addresses and port numbers without decrypting TLS or reading application payloads."
        },
        {
          question: "What is TLS termination in an L7 load balancer?",
          answer:
            "**TLS termination** means the L7 load balancer decrypts incoming HTTPS traffic at the edge using the server's SSL/TLS certificate so it can inspect HTTP paths/headers before forwarding requests to backend servers."
        }
      ],
      fiveMark: `**Definition:**
A Load Balancer distributes incoming client traffic across multiple backend servers to improve availability, scalability, and fault tolerance.

**Layer 4 (L4) Load Balancing:**
1. Operates at the **Transport Layer (OSI Layer 4)**.
2. Inspects only network packet headers: source/destination IP addresses, TCP/UDP port numbers, and protocol.
3. Forwards packets directly using NAT or Direct Server Return without decrypting TLS or parsing HTTP.
4. **Example:** Routing all TCP traffic arriving on port 443 to one of three backend servers, or balancing database/gaming UDP traffic.

**Layer 7 (L7) Load Balancing:**
1. Operates at the **Application Layer (OSI Layer 7)**.
2. Terminates the client TCP/TLS connection and parses HTTP/HTTPS request metadata (URL path, Host header, cookies, HTTP method).
3. Routes requests intelligently based on content rules.
4. **Example:** Routing \`/api/orders\` to the Order Service pool and \`/static/images\` to a CDN/media server pool.

**Key Comparison:**
- **Inspection:** IP + Port (L4) vs URL + Headers + Cookies (L7).
- **Overhead:** Very low CPU/latency (L4) vs higher CPU for TLS/HTTP parsing (L7).
- **Use case:** Raw high-throughput TCP/UDP streams (L4) vs microservice routing and security filtering (L7).`,
      tenMark: `**1. Introduction:**
Modern distributed applications run across multiple backend servers to avoid single points of failure and handle high traffic. A load balancer acts as the traffic director in front of these servers. Depending on which OSI layer it inspects, it is classified as a **Layer 4 (Transport)** or **Layer 7 (Application)** load balancer.

**2. Layer 4 (Transport Layer) Load Balancing:**
- **Scope:** Inspects the 5-tuple (Source IP, Source Port, Destination IP, Destination Port, Protocol).
- **Internal Working:**
  1. Client initiates a TCP connection to the load balancer's virtual IP.
  2. The balancer selects a healthy backend using an algorithm (e.g., Round Robin or 5-tuple hash) and records the flow in a connection table.
  3. Subsequent packets in that connection are forwarded to the same backend via NAT or DSR without inspecting the payload.
- **Advantages:** Minimal latency, high packet throughput, protocol-independent (works for HTTP, SQL, SMTP, UDP), supports end-to-end TLS passthrough.
- **Limitations:** Blind to HTTP paths, headers, and cookies; long-lived connections remain pinned to a single backend.

**3. Layer 7 (Application Layer) Load Balancing:**
- **Scope:** Operates as an application-aware reverse proxy inspecting HTTP/HTTPS/gRPC requests.
- **Internal Working:**
  1. Terminates the client's TCP and TLS connections at the load balancer.
  2. Parses HTTP URL paths, Host headers, methods, and cookies.
  3. Evaluates routing rules (e.g., \`/auth/*\` → Auth Cluster, \`/videos/*\` → Media Cluster).
  4. Forwards the request over a separate (often pooled) backend TCP connection and returns the response.
- **Advantages:** Path-based and host-based microservice routing, centralized TLS termination, cookie-based sticky sessions, WAF filtering, and HTTP retries.
- **Limitations:** Higher CPU/memory consumption and slight proxy latency; requires \`X-Forwarded-For\` to preserve original client IP.

**4. Architecture Summary (Draw in Exam):**
\`Client -> L4 LB (IP:Port) -> [Server A | Server B]\` (single TCP flow, no HTTP inspection)
\`Client -> L7 LB (Terminates TCP/TLS, reads /api vs /media) -> [API Pool | Media Pool]\` (two-hop proxy)

**5. Conclusion / Selection Guideline:**
Use **L4** for raw TCP/UDP workloads, extreme throughput with minimal latency, or strict TLS pass-through. Use **L7** for web applications and microservice architectures requiring URL routing, header inspection, TLS offloading, and application-level security.`
    },

    quickRevision: {
      oneMinuteSummary:
        "L4 load balancing inspects only IP + Port at the Transport Layer for ultra-fast, protocol-agnostic forwarding. L7 load balancing acts as an Application Layer reverse proxy: it terminates TCP/TLS and reads HTTP URLs, headers, and cookies to route traffic smartly across microservices.",
      keyDefinitions: [
        { term: "L4 Load Balancer", definition: "Transport-layer balancer routing TCP/UDP traffic via IP and port metadata without inspecting payloads." },
        { term: "L7 Load Balancer", definition: "Application-layer reverse proxy terminating TLS and routing HTTP/gRPC requests using paths, headers, and cookies." },
        { term: "5-Tuple", definition: "Source IP, Source Port, Destination IP, Destination Port, and Protocol used to track L4 flows." }
      ],
      keyPoints: [
        "L4 = 1 end-to-end TCP connection (via NAT/DSR); L7 = 2 TCP connections (Client↔LB and LB↔Backend).",
        "L4 wins on raw speed, low CPU, and non-HTTP protocols.",
        "L7 wins on microservice path routing, TLS termination, WAF, and sticky HTTP cookies.",
        "L7 requires X-Forwarded-For (or PROXY protocol) so backends know the real client IP."
      ],
      keyDifferences: [
        "L4 vs L7 Inspection: Network addresses & ports (L4) vs URLs, headers, cookies & methods (L7).",
        "L4 vs L7 Encryption: TLS pass-through (L4) vs TLS termination at edge (L7)."
      ]
    },

    references: [
      {
        title: "RFC 9293 — Transmission Control Protocol (TCP)",
        publisher: "IETF",
        note: "Authoritative transport-layer specification defining TCP connections and ports."
      },
      {
        title: "RFC 9110 — HTTP Semantics",
        publisher: "IETF",
        note: "Authoritative application-layer specification for HTTP requests, headers, and intermediaries."
      },
      {
        title: "NGINX Documentation — HTTP Load Balancing & TCP/UDP Stream Proxy",
        publisher: "NGINX / F5",
        note: "Official documentation distinguishing `http` (Layer 7) and `stream` (Layer 4) proxying."
      },
      {
        title: "Elastic Load Balancing Documentation",
        publisher: "Amazon Web Services (AWS)",
        note: "Official comparison of Network Load Balancer (L4) and Application Load Balancer (L7)."
      }
    ]
  },

  relatedTopics: ["unit-3-5", "unit-3-3", "unit-3-1", "unit-4-7"]
};

export default unit34;
