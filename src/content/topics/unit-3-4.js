const unit34 = {
  id: "unit-3-4",
  unitId: "unit-3",
  title: "L4 vs L7 Load Balancing",
  difficulty: "Intermediate",
  estimatedMinutes: 30,
  keywords: ["load balancer", "layer 4", "layer 7", "l4", "l7", "reverse proxy", "tls termination", "x-forwarded-for"],
  syllabusAlignment: [
    "Layer 4 load balancing",
    "Layer 7 load balancing"
  ],

  sections: {
    introduction: {
      summary:
        "Imagine your website becomes popular and one server can no longer handle all the visitors. You add ten backend servers, yet users still type a single domain name like `shop.example.com`. You place a **load balancer** in front of those servers to share incoming traffic safely and avoid single points of failure.\n\n**Layer 4 (L4)** and **Layer 7 (L7)** load balancing describe *how deeply* that load balancer inspects network traffic before choosing a backend server: L4 reads only the outer network address (fast and simple), whereas L7 opens the request message to read URLs, headers, and cookies (smart and content-aware).",
      learningObjectives: [
        "Understand what information exists at Transport Layer 4 vs Application Layer 7.",
        "Trace step-by-step how L4 packet forwarding (NAT/DSR) differs from L7 reverse proxying (TLS termination).",
        "Read and draw both routing flowcharts and TCP connection sequence diagrams for L4 vs L7.",
        "Decide when real production architectures use L4, L7, or both together."
      ]
    },

    prerequisites: [
      {
        topic: "Vertical vs Horizontal Scaling (unit-3-1)",
        reason: "Load balancers exist to distribute traffic once a service runs across multiple backend instances."
      },
      {
        topic: "IP, Port & HTTP Requests",
        reason: "Every web call carries transport addressing (IP + TCP/UDP port like `203.0.113.10:443`) wrapping an application payload (like `GET /checkout/pay`)."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose your e-commerce backend splits into two specialized server pools: 4 fast servers handling `/static/*` product images and 6 secure servers handling `/api/checkout`. If your traffic router only sees encrypted TCP packets arriving on port `443`, it cannot tell whether a packet belongs to `/static/shoe.jpg` or `/api/checkout`—everything looks like opaque bytes headed to port `443`.\n\nConversely, if you run a real-time multiplayer game or database cluster on custom binary TCP/UDP protocols, paying CPU cost to parse HTTP headers makes no sense and adds unwanted latency.",
      solution:
        "**L4 load balancing** solves the raw speed and non-HTTP problem by forwarding TCP/UDP streams purely from IP and port metadata. **L7 load balancing** solves intelligent web routing by terminating TLS, reading HTTP paths/headers/cookies, and directing each request to the right microservice pool."
    },

    analogy: {
      title: "An Office Building Mailroom Receptionist",
      story:
        "Think of a large office building mailroom receiving thousands of letters every hour.\n\nAn **L4 receptionist** only glances at the sender and destination suite number printed on the outside of the sealed envelope (`IP and Port`) and immediately drops it into an elevator going to one general backend floor—blazingly fast, minimal effort, and completely blind to what the letter says inside.\n\nAn **L7 receptionist** opens the envelope, reads the letter's subject line (`'Billing'` vs `'Catalog'`), stamps who sent it, and routes it specifically to the Billing department or Catalog department—smarter routing, at the cost of extra reading time.",
      mapping:
        "**Sealed envelope address** = IP addresses and TCP/UDP port numbers (Transport Layer 4). **Opened letter subject & headers** = HTTP URL path, Host header, and cookies (Application Layer 7). Remember the technical boundary: in real networks, an L7 balancer finishes the client's TCP and encrypted TLS connection itself and starts a second connection to the backend."
    },

    simpleExplanation:
      "Every web request travels inside wrapped layers—like an inner letter inside a sealed outer envelope:\n\n1. **Outer Envelope — Transport Layer (Layer 4: TCP/UDP):**\nContains only the source IP, source port, destination IP, destination port (for example, `443` for HTTPS), and protocol (`TCP` or `UDP`). At this layer, HTTPS content is still encrypted—the network cannot see `/api/orders` or cookies.\n\n2. **Inner Message — Application Layer (Layer 7: HTTP/gRPC/WebSocket):**\nOnce decrypted, it contains the HTTP method (`GET`, `POST`), domain (`Host: shop.example.com`), URL path (`/catalog/shoes`), headers, and cookies.\n\nNow compare what each load balancer does:\n- **Layer 4 Load Balancer (Packet/Connection Forwarder):**\nWhen a user opens a TCP connection, the L4 balancer inspects only the 5-tuple (`srcIP, srcPort, dstIP, dstPort, protocol`), picks one backend server, and stores that choice in a fast connection tracking table. Every packet in that TCP connection flows to that same server without decrypting TLS. If the user sends 50 different HTTP requests over one persistent TCP connection, *all 50 go to that one backend server*.\n- **Layer 7 Load Balancer (Application-Aware Reverse Proxy):**\nThe L7 balancer terminates the client's TCP handshake and TLS handshake itself (**TLS termination**). Because it now holds the plain HTTP request, it reads `/catalog` vs `/checkout`, checks cookies or rate limits, injects an `X-Forwarded-For` header (so the backend knows the user's real IP), and forwards the request over a separate pooled backend TCP connection.",

    formalDefinition:
      "**Layer 4 (Transport Layer) Load Balancing** distributes network packets or connection streams across backend servers using OSI Layer 4 transport metadata (IP addresses, TCP/UDP port numbers, and protocol) without inspecting or decrypting application-layer payloads.\n\n**Layer 7 (Application Layer) Load Balancing** acts as an application-layer reverse proxy at OSI Layer 7 that terminates client transport and TLS connections, parses application protocol messages (HTTP paths, Host headers, methods, cookies), and dispatches individual requests to appropriate backend pools.",

    howItWorks: [
      {
        step: "L4 Step 1 — Client SYN Arrives",
        detail: "Client sends a TCP `SYN` packet to the load balancer's virtual IP (`203.0.113.10:443`)."
      },
      {
        step: "L4 Step 2 — 5-Tuple Selection & Connection Table Entry",
        detail: "L4 picks a healthy backend (e.g., `10.0.1.12:443`) using Round Robin or a 5-tuple hash and saves `(clientIP:port -> backendIP:port)` in its state table."
      },
      {
        step: "L4 Step 3 — Packet Forwarding (NAT or DSR)",
        detail: "Using **NAT (DNAT)**, L4 rewrites destination IP to `10.0.1.12` and translates return packets back. Using **DSR (Direct Server Return)**, L4 forwards the frame by rewriting only the MAC address so the backend replies directly to the client. TLS stays end-to-end encrypted between client and backend."
      },
      {
        step: "L7 Step 1 — Client TCP & TLS Termination",
        detail: "The L7 balancer completes the TCP 3-way handshake (`SYN / SYN-ACK / ACK`) and decrypts TLS directly with the client using the site's SSL/TLS certificate."
      },
      {
        step: "L7 Step 2 — HTTP Parsing & Rule Evaluation",
        detail: "L7 parses the HTTP request line (`POST /checkout/pay`), `Host` header, cookies, and rate-limit rules, then attaches `X-Forwarded-For: <client-ip>`."
      },
      {
        step: "L7 Step 3 — Backend Proxy Request (Pooled Connection)",
        detail: "L7 picks a healthy server in the matching microservice pool (`payments-pool`), sends the request over a separate persistent backend TCP connection, and streams the response back to the client."
      }
    ],

    diagrams: [
      {
        title: "L4 vs L7 Routing Decision Flow",
        caption: "L4 branches solely on IP + Port metadata; L7 terminates TLS and routes per HTTP path/header.",
        walkthrough: "Follow left vs right paths from the load balancer: the blue L4 branch forwards raw TCP/UDP flows without opening payloads, whereas the green L7 branch decrypts TLS and inspects URLs to split traffic between specialized API and Static Media server pools.",
        chart: `flowchart TD
    C["Client Request\n203.0.113.10:443"] --> LB{"Which Load Balancer?"}

    LB -->|"L4: Transport Layer\n(IP + Port only)"| L4["Inspect 5-Tuple\nNo TLS decryption"]
    L4 -->|"DNAT / DSR"| L4A["Backend Server 1"]
    L4 -->|"DNAT / DSR"| L4B["Backend Server 2"]

    LB -->|"L7: Application Layer\n(Reverse Proxy)"| L7["Terminate TCP + TLS\nParse URL, Headers, Cookies"]
    L7 -->|"/api/checkout/*"| S1["Payments Pool"]
    L7 -->|"/static/images/*"| S2["Media / Cache Pool"]

    classDef entryNode fill:#ffe45c,stroke:#171717,stroke-width:2px,color:#171717;
    classDef l4Node fill:#cfeaff,stroke:#171717,stroke-width:2px,color:#171717;
    classDef l7Node fill:#d9f8c4,stroke:#171717,stroke-width:2px,color:#171717;
    class C,LB entryNode;
    class L4,L4A,L4B l4Node;
    class L7,S1,S2 l7Node;`
      },
      {
        title: "Connection Lifecycle: L4 Pass-Through vs L7 Two-Hop Proxy",
        caption: "L4 maintains one end-to-end TCP/TLS session straight to the backend, while L7 terminates the client connection and opens a second backend connection.",
        walkthrough: "Notice in the top group (L4) the TLS handshake passes untouched all the way to the Backend Server. In the bottom group (L7), the client completes TLS with the Load Balancer first, enabling HTTP inspection before the Load Balancer forwards to a specific microservice.",
        chart: `sequenceDiagram
    participant Client
    participant LB as Load Balancer
    participant Backend as Backend Server

    rect rgb(235, 246, 255)
      Note over Client,Backend: Layer 4 (Single End-to-End TCP/TLS Connection)
      Client->>LB: TCP SYN (IP:443)
      LB->>Backend: Forward packet via NAT/DSR (no inspection)
      Client-->>Backend: End-to-end TLS + HTTP stream (LB cannot read URL)
    end

    rect rgb(232, 250, 216)
      Note over Client,Backend: Layer 7 (Two Separate Connections + TLS Termination)
      Client->>LB: TCP + TLS Handshake terminated at LB
      Client->>LB: Encrypted HTTPS GET /api/orders
      LB->>LB: Decrypt & inspect /api/orders + add X-Forwarded-For
      LB->>Backend: Forward over pooled backend TCP connection
      Backend-->>LB: HTTP 200 JSON Response
      LB-->>Client: Encrypted HTTPS 200 Response
    end`
      }
    ],

    practicalExample: {
      scenario:
        "An e-commerce website serves both `GET /static/banner.png` (from lightweight static file servers) and `POST /api/checkout/pay` (from PCI-hardened payment servers) under `https://shop.example.com`.",
      walkthrough:
        "1. **Under L4 only:** Encrypted packets arrive on port `443`. L4 hashes the client IP/port and forwards the entire TCP connection to Server 2. Even if the user then clicks 'Checkout' over that open HTTP/2 connection, L4 *must* keep sending packets to Server 2—every backend server has to run both static media and payments code.\n2. **Under L7:** The L7 balancer terminates TLS, sees `GET /static/banner.png` and routes it to the static media/CDN pool, then sees `POST /api/checkout/pay` on the same client connection and routes *that* request to the isolated payments pool with strict rate limits.\n\nBelow is a **simplified routing simulation** illustrating the metadata difference between an L4 and L7 routing decision.",
      multiLangExamples: [
        {
          title: "Illustrative L4 vs L7 Routing Decision Logic (C / C++ / Python)",
          description:
            "Illustrative educational simulation showing why L4 only reads IP/port numbers while L7 inspects HTTP path prefixes. *(Real production proxies also handle sockets, epoll/kqueue, TLS, and health checks.)*",
          languages: {
            c: {
              title: "lb_routing.c — 5-Tuple Hash (L4) vs URL Prefix Match (L7)",
              code: `#include <stdio.h>
#include <string.h>

typedef struct {
  unsigned int src_ip;
  unsigned short src_port;
  unsigned short dst_port;
} PacketTuple;

typedef struct {
  const char *path;
  const char *host;
} HttpRequest;

// L4 only inspects network numbers (cannot see URL path!)
const char* route_l4(PacketTuple pkt, const char *backends[], int count) {
  unsigned int hash = pkt.src_ip ^ pkt.src_port ^ pkt.dst_port;
  return backends[hash % count];
}

// L7 inspects decrypted HTTP metadata
const char* route_l7(HttpRequest req) {
  if (strncmp(req.path, "/api/", 5) == 0) return "api-service-pool";
  if (strncmp(req.path, "/static/", 8) == 0) return "media-cache-pool";
  return "web-frontend-pool";
}`,
              explanation: "In C, `route_l4` takes numeric IP/port fields and hashes them across a single generic backend list, while `route_l7` reads parsed HTTP strings like `/api/`.",
              keyLines: [
                "`PacketTuple` contains zero HTTP URL or cookie information.",
                "`strncmp(req.path, \"/api/\", 5)` demonstrates content-aware L7 prefix routing."
              ]
            },
            cpp: {
              title: "lb_routing.cpp — L4 Transport Hash vs L7 Content Router",
              code: `#include <string>
#include <vector>

struct PacketTuple {
  uint32_t srcIp;
  uint16_t srcPort;
  uint16_t dstPort;
};

struct HttpRequest {
  std::string host;
  std::string path;
};

// L4: fast hash on IP + ports; blind to HTTP paths
std::string routeL4(const PacketTuple& pkt, const std::vector<std::string>& pool) {
  size_t index = (pkt.srcIp ^ pkt.srcPort ^ pkt.dstPort) % pool.size();
  return pool[index];
}

// L7: routes by parsed URL path to specialized service pools
std::string routeL7(const HttpRequest& req) {
  if (req.path.rfind("/api/", 0) == 0) return "api-service-pool";
  if (req.path.rfind("/static/", 0) == 0) return "media-cache-pool";
  return "web-frontend-pool";
}`,
              explanation: "C++ shows the exact data-structure boundary: L4 sees a lightweight `PacketTuple`, whereas L7 requires a parsed `HttpRequest` after TLS termination.",
              keyLines: [
                "`routeL4` runs in O(1) arithmetic with minimal memory.",
                "`routeL7` dispatches different URL paths to completely independent pools."
              ]
            },
            python: {
              title: "lb_routing.py — L4 Flow Hash vs L7 Path Inspection",
              code: `from dataclasses import dataclass


@dataclass(frozen=True)
class PacketTuple:
    src_ip: str
    src_port: int
    dst_port: int


@dataclass(frozen=True)
class HttpRequest:
    host: str
    path: str
    cookies: dict[str, str]


def route_l4(pkt: PacketTuple, backends: list[str]) -> str:
    # L4 never decrypts TLS or inspects URLs; picks 1 server for the whole TCP flow
    flow_hash = hash((pkt.src_ip, pkt.src_port, pkt.dst_port))
    return backends[flow_hash % len(backends)]


def route_l7(req: HttpRequest) -> str:
    # L7 parses HTTP path/cookies after TLS termination
    if req.path.startswith("/api/"):
        return "api-service-pool"
    if req.path.startswith("/static/"):
        return "media-cache-pool"
    return "web-frontend-pool"`,
              explanation: "Python contrasts the two routing inputs cleanly: `PacketTuple` cannot separate `/api/` from `/static/`, while `HttpRequest` can inspect both path and cookies.",
              keyLines: [
                "`flow_hash` keeps every packet of one TCP connection on the same backend.",
                "`HttpRequest` enables microservice path splitting and cookie affinity."
              ]
            }
          }
        }
      ]
    },

    realWorldApplications: [
      {
        context: "High-Throughput Edge, Gaming & Non-HTTP Protocols (L4)",
        description: "AWS Network Load Balancer (NLB), HAProxy TCP mode, and NGINX `stream` handle millions of packets per second, database connection proxies, VoIP, MQTT, and strict end-to-end TLS pass-through."
      },
      {
        context: "API Gateways & Microservice Web Routing (L7)",
        description: "AWS Application Load Balancer (ALB), Envoy, and NGINX `http` handle URL path routing (`/v1/orders` vs `/v1/users`), canary header splits, TLS certificate management, and Web Application Firewall (WAF) filtering."
      }
    ],

    advantages: [
      "L4: Ultra-low latency and minimal CPU/RAM overhead because payloads are never decrypted or parsed.",
      "L4: Protocol-agnostic—works for any TCP or UDP stream (HTTP, SQL, custom binary protocols, WebSockets).",
      "L4: Preserves end-to-end TLS encryption all the way to backend servers when compliance demands pass-through.",
      "L7: Smart routing by URL path, Host header, HTTP method, query parameters, or cookies.",
      "L7: Centralized TLS termination, gzip/Brotli compression, caching, and WAF security inspection.",
      "L7: Supports backend connection pooling and safe automatic retries of failed idempotent GET requests."
    ],

    limitations: [
      "L4: Blind to HTTP URLs, Host headers, cookies, and request bodies.",
      "L4: Cannot enforce HTTP-level rate limits (e.g., max 10 requests/sec per user) or inspect for malicious payloads.",
      "L4: Long-lived HTTP/2 or gRPC TCP connections stay pinned to one backend even after auto-scaling adds new servers.",
      "L7: Higher latency and CPU cost per request due to TLS termination and HTTP parsing.",
      "L7: Requires setting `X-Forwarded-For` (or PROXY protocol) so backends know the client's true IP address."
    ],

    tradeOffs: [
      "**Combined L4 + L7 Edge Pattern:** Large production architectures often place an L4 balancer at the outer edge (for stable static Anycast IPs and massive DDoS absorption) forwarding traffic into an auto-scaled L7 fleet (for TLS termination and microservice routing)."
    ],

    comparisons: [
      {
        title: "Layer 4 (L4) vs Layer 7 (L7) Load Balancing",
        headers: ["Dimension", "Layer 4 (L4)", "Layer 7 (L7)"],
        rows: [
          ["OSI Layer", "Layer 4 (Transport — TCP/UDP)", "Layer 7 (Application — HTTP/HTTPS/gRPC)"],
          ["Information Inspected", "5-tuple: Source/Dest IP, Ports, Protocol", "URL Path, Host, Headers, Cookies, Method"],
          ["TLS Handling", "Pass-through (does not decrypt)", "Typically terminates TLS at the load balancer"],
          ["TCP Connections", "One end-to-end TCP connection (NAT/DSR)", "Two TCP connections: Client↔LB and LB↔Backend"],
          ["Latency & CPU Cost", "Very low latency, minimal CPU overhead", "Slightly higher latency & CPU for parsing/TLS"],
          ["Client IP Visibility", "Preserved via DSR (or NAT translation)", "Requires `X-Forwarded-For` header or PROXY protocol"],
          ["Best Use Cases", "Ultra-high throughput TCP/UDP, DBs, gaming", "Microservice path routing, API gateways, WAF, A/B tests"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking an L4 load balancer can inspect `/api` vs `/images` to pick different backend pools—L4 never reads URLs.",
      "Assuming L7 is always slower end-to-end: L7 keep-alive connection pooling and edge TLS session resumption often deliver *faster* responses than cold handshakes directly to backends.",
      "Forgetting `X-Forwarded-For` on L7, causing backend logs and rate limiters to record the load balancer's private IP for every user.",
      "Confusing L4/L7 (which network layer is inspected) with load balancing algorithms like Round Robin, Least Connections, or Consistent Hashing (which pick *which* healthy server receives traffic)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Which fields does a Layer 4 load balancer inspect to route traffic?",
        hint: "Name the 5-tuple: source IP, source port, destination IP, destination port, and transport protocol (TCP/UDP)."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate between Layer 4 (L4) and Layer 7 (L7) load balancing with suitable examples.",
        hint: "Compare OSI layer, inspected fields, TLS handling, TCP connections, overhead, and concrete examples."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Scenario",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why can an L4 load balancer not perform URL-based or cookie-based routing, and what happens to HTTP/2 long-lived connections under L4?",
        hint: "Explain L4 stops at encrypted TCP headers and pins the entire persistent TCP connection to one chosen backend."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Diagram",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how L4 and L7 load balancers work internally. Draw neat architecture/sequence diagrams comparing both and discuss when to choose each in a scalable web system.",
        hint: "Trace L4 5-tuple + NAT/DSR flow vs L7 two-hop TLS termination + HTTP parsing + X-Forwarded-For, compare trade-offs, and explain combined L4+L7 edge."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Define Layer 4 (L4) load balancing.",
          answer:
            "**Layer 4 load balancing** operates at the OSI Transport Layer, forwarding TCP/UDP packets across backend servers using only IP addresses and port numbers without decrypting TLS or inspecting application payloads."
        },
        {
          question: "What is TLS termination in an L7 load balancer?",
          answer:
            "**TLS termination** means the L7 load balancer decrypts incoming HTTPS traffic at the edge using the server certificate so it can inspect HTTP URLs, headers, and cookies before forwarding requests to backend servers."
        }
      ],
      fiveMark: `**Definition:**
A Load Balancer spreads incoming client traffic across multiple backend servers to improve availability, scalability, and fault tolerance.

**Layer 4 (L4) Load Balancing:**
1. Operates at the **Transport Layer (OSI Layer 4)**.
2. Inspects only packet transport headers: source/destination IPs, TCP/UDP port numbers, and protocol (the 5-tuple).
3. Forwards packets directly using NAT or Direct Server Return (DSR) without decrypting TLS or parsing HTTP.
4. **Example:** Spreading raw TCP traffic on port 443 across servers, or balancing database/gaming UDP flows.

**Layer 7 (L7) Load Balancing:**
1. Operates at the **Application Layer (OSI Layer 7)** as a reverse proxy.
2. Terminates client TCP and TLS connections, then parses HTTP URL paths, Host headers, methods, and cookies.
3. Routes individual requests using content rules and forwards them over pooled backend connections with \`X-Forwarded-For\`.
4. **Example:** Sending \`/api/orders\` to the Order Service pool and \`/static/images\` to a Media/Cache pool.

**Key Trade-Off:**
L4 maximizes packet speed with minimal CPU; L7 trades small proxy/TLS overhead for smart microservice routing and application security.`,
      tenMark: `**1. Introduction:**
Modern web architectures run across multiple backend servers to eliminate single points of failure and scale horizontally. A load balancer sits in front of those servers as a single entry point. Depending on which OSI layer it inspects, it acts as a **Layer 4 (Transport)** or **Layer 7 (Application)** load balancer.

**2. Layer 4 (Transport Layer) Load Balancing:**
- **Scope:** Inspects the 5-tuple (Source IP, Source Port, Destination IP, Destination Port, Protocol).
- **Internal Working:**
  1. Client sends a TCP \`SYN\` packet to the load balancer's virtual IP.
  2. L4 picks a healthy backend (e.g., via Round Robin or 5-tuple hash) and records the flow in a connection tracking table.
  3. All packets for that connection are forwarded via **DNAT** (IP rewrite) or **DSR** (MAC rewrite) without touching encrypted payloads.
- **Advantages:** Ultra-low latency, minimal CPU usage, protocol-independent (works for TCP, UDP, databases, gaming), preserves end-to-end TLS.
- **Limitations:** Blind to HTTP paths/headers/cookies; persistent HTTP/2 connections stay pinned to one backend even after new servers scale up.

**3. Layer 7 (Application Layer) Load Balancing:**
- **Scope:** Acts as a content-aware reverse proxy for HTTP/HTTPS/gRPC traffic.
- **Internal Working:**
  1. Terminates the client's TCP and TLS connections (**TLS termination**).
  2. Parses HTTP URL paths, \`Host\` headers, methods, and cookies.
  3. Routes requests to matching pools (e.g., \`/api/*\` → API Pool, \`/static/*\` → Media Pool) and injects \`X-Forwarded-For\` to preserve client IP.
  4. Sends the request over a separate pooled backend TCP connection and relays the response.
- **Advantages:** Microservice path/host routing, centralized TLS certificates, cookie sticky sessions, WAF/rate-limiting, and safe HTTP retries.
- **Limitations:** Higher CPU/memory cost and minor proxy latency; requires re-encryption (mTLS) if backend traffic must also stay encrypted.

**4. Architecture Flow (Draw in Exam):**
- **L4:** \`Client --[Single TCP/TLS via NAT/DSR]--> LB(IP:Port) --> [Server A | Server B]\`
- **L7:** \`Client <--[TLS Terminated]--> LB(Reads /api vs /static) <--[Pooled TCP]--> [API Pool | Media Pool]\`

**5. Conclusion:**
Choose **L4** for extreme packet throughput, non-HTTP protocols, or strict TLS pass-through; choose **L7** for web microservices needing URL routing, TLS offloading, and HTTP security—or combine L4 at the outer edge feeding L7 proxies.`
    },

    quickRevision: {
      oneMinuteSummary:
        "L4 forwards TCP/UDP connections fast using only IP + Port (5-tuple) with end-to-end TLS pass-through. L7 terminates TCP/TLS at the edge and reads HTTP paths, headers, and cookies to route requests across specialized microservice pools.",
      keyDefinitions: [
        { term: "L4 Load Balancer", definition: "Transport-layer forwarder routing traffic using IP and port numbers via NAT or DSR without payload inspection." },
        { term: "L7 Load Balancer", definition: "Application-layer reverse proxy terminating TLS and routing requests using HTTP paths, headers, and cookies." },
        { term: "5-Tuple", definition: "Source IP, Source Port, Destination IP, Destination Port, and Protocol identifying a flow." },
        { term: "X-Forwarded-For", definition: "HTTP header inserted by an L7 proxy so backends know the original client IP." }
      ],
      keyPoints: [
        "L4 = 1 end-to-end TCP connection; L7 = 2 TCP connections (Client↔LB and LB↔Backend).",
        "L4 wins on raw packet speed, low CPU, and non-HTTP protocols.",
        "L7 wins on URL path routing, centralized TLS termination, WAF, and sticky cookies.",
        "L4 pins long-lived HTTP/2 connections to a single backend; L7 load-balances per individual HTTP request."
      ],
      keyDifferences: [
        "L4 vs L7 Inspection: IP + Port (L4) vs URL + Headers + Cookies (L7).",
        "L4 vs L7 Security: End-to-end TLS pass-through (L4) vs Edge TLS termination + WAF inspection (L7)."
      ]
    },

    references: [
      {
        title: "RFC 9293 — Transmission Control Protocol (TCP)",
        publisher: "IETF",
        note: "Authoritative transport-layer specification defining TCP connections, handshakes, and ports."
      },
      {
        title: "RFC 9110 — HTTP Semantics",
        publisher: "IETF",
        note: "Authoritative application-layer specification for HTTP requests, headers, and reverse proxies."
      },
      {
        title: "NGINX Documentation — HTTP Load Balancing & TCP/UDP Stream Proxy",
        publisher: "NGINX / F5",
        note: "Official documentation distinguishing `http` (Layer 7) and `stream` (Layer 4) proxying."
      },
      {
        title: "Elastic Load Balancing Documentation",
        publisher: "Amazon Web Services (AWS)",
        note: "Official architecture comparison between Network Load Balancer (L4) and Application Load Balancer (L7)."
      }
    ]
  },

  relatedTopics: ["unit-3-5", "unit-3-3", "unit-3-1", "unit-4-7"]
};

export default unit34;
