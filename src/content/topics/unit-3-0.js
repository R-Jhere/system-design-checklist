const unit30 = {
  id: "unit-3-0",
  unitId: "unit-3",
  title: "Monolithic vs N-tier Architecture",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["monolith", "monolithic", "n-tier", "layered", "modular monolith", "microservices"],
  syllabusAlignment: [
    "Software architecture foundations",
    "Monolithic vs N-tier vs distributed architecture"
  ],

  sections: {
    introduction: {
      summary:
        "Before splitting an application into 40 microservices over Kubernetes, engineers first learn the two foundational architectures powering almost every software product on Day 1: **Monolithic Architecture** and **N-Tier (Multi-Tier) Architecture**.\n\nUnderstanding *layered logical separation* vs *physical deployment tiers*—and knowing why a **Modular Monolith** frequently outperforms premature microservices—saves startups and engineering teams months of wasted complexity.",
      learningObjectives: [
        "Distinguish **Logical Layers** (code organization inside one binary) from **Physical Tiers** (separate deployable processes/machines).",
        "Explain Monolithic Architecture, Classic 3-Tier Web Architecture (Presentation, Application, Data), and Modular Monolith.",
        "Evaluate when a Monolith wins on simplicity, latency, and transactions vs when splitting tiers or services becomes necessary."
      ]
    },

    prerequisites: [
      {
        topic: "Clean Coding & SOLID Principles (unit-1-2, unit-2-0)",
        reason: "Clean internal module boundaries make a Monolith easy to maintain and split cleanly if traffic eventually demands it."
      }
    ],

    whyNeeded: {
      problem:
        "Putting UI HTML generation, business rules, SQL queries, and authentication directly inside single mixed script files makes teams break production on every change. Conversely, blindly rushing into 25 network-separated microservices on Day 1 adds network failures, distributed debugging, and deployment nightmares before you even have 1,000 users!",
      solution:
        "**Layered / Monolithic Architecture** enforces clean code boundaries inside one single deployable unit (fast in-process calls + single ACID database), while **N-Tier Architecture** separates Presentation, Application Logic, and Database onto independent physical servers that scale and secure separately."
    },

    analogy: {
      title: "One Integrated Food Truck vs A Commercial Restaurant Kitchen & Dining Hall",
      story:
        "- **Monolith = A Compact Food Truck:** Order window, grill, fridge, and cashier all live inside *one vehicle*. Starting up takes seconds, communication is zero-latency ('shout across 1 meter'), and driving to a new festival is a single move. Only when queues grow too huge does space run out!\n- **N-Tier (3-Tier) Architecture = Dining Room + Kitchen + Walk-In Pantry:** Customers sit cleanly in Tier 1 (Presentation), chefs cook inside Tier 2 behind fire-safe doors (Logic), and ingredients lock inside Tier 3 (Data). Nobody walks straight into the freezer from the street!",
      mapping:
        "**Single vehicle running everything** = Monolithic single deployable binary. **Separated customer dining hall, protected kitchen, and locked storage** = 3-Tier security & scaling separation."
    },

    simpleExplanation:
      "Notice one subtle distinction exams love testing:\n\n1. **Monolithic Architecture (Deployment Style):**\nAll features (`Auth`, `Catalog`, `Orders`, `Payments`) are compiled/packaged and deployed together as **one single unit/process** (1 JAR / 1 Node process / 1 binary). Function calls between modules run in-memory in nanoseconds! Note: a Monolith can STILL have clean internal folders (*Modular Monolith*).\n\n2. **Layered vs N-Tier Architecture (Physical vs Logical Separation):**\n- **Logical Layer:** Code folder separation (`Controller -> Service -> Repository`) running inside one machine (**1-Tier Monolith** or single deployable).\n- **N-Tier (e.g., 3-Tier Web System):** Separate physical/network machines:\n  - **Tier 1 — Presentation Tier:** Browser / React SPA / Mobile App / Nginx static CDN.\n  - **Tier 2 — Application (Logic) Tier:** Stateless backend servers running business rules, validation, and API handlers.\n  - **Tier 3 — Data Tier:** Dedicated PostgreSQL/MySQL cluster guarded inside a private VPC subnet with zero public internet exposure!\n\n3. **Why N-Tier Matters:**\nYou can horizontally scale 12 stateless Application servers behind a Load Balancer (Tier 2) while locking down Tier 3 database security and scaling CPU/RAM separately.",

    formalDefinition:
      "**Monolithic Architecture** packages an entire application's functionality into a single deployable codebase/unit. **N-Tier Architecture** separates responsibilities across distinct physical execution tiers—most commonly **3-Tier** (Presentation, Logic/Application, Data)—communicating across explicit network boundaries for independent scaling, security isolation, and fault containment.",

    howItWorks: [
      {
        step: "Step 1 — Request Hits Presentation Tier (Tier 1)",
        detail: "User interacts with Browser React SPA or Mobile UI, which triggers an HTTPS API request through a reverse proxy/load balancer."
      },
      {
        step: "Step 2 — Application Tier Validates & Runs Business Logic (Tier 2)",
        detail: "Backend server verifies JWT/session, applies domain rules cleanly across modular Controller -> Service -> Repository code layers."
      },
      {
        step: "Step 3 — Data Tier Executes Protected ACID Storage (Tier 3)",
        detail: "Logic server queries PostgreSQL inside a private firewall/VPC using parameterized SQL; Data Tier never exposes ports directly to users."
      },
      {
        step: "Step 4 — Upgrade Into Modular Monolith or Extracted Services Only on Bottlenecks",
        detail: "Keep low-latency modules together in one ACID transaction boundary until independent team scaling or uneven load forces extracting a specific tier/service."
      }
    ],

    diagrams: [
      {
        title: "Single-Process Monolith vs Classic 3-Tier Physical Deployment",
        caption: "A Monolith runs modules inside one process (nanosecond calls), whereas 3-Tier physically isolates Presentation, Logic, and Data.",
        walkthrough: "Look at Tier 3 firewall boundary in 3-Tier: browsers talk only to Presentation/Logic, while Data sits securely inside a private subnet and scales independently.",
        chart: `flowchart TD
    subgraph MONO["Single-Unit Monolith (1 Deployable)"]
      direction LR
      M1["UI / Routes"] --> M2["Orders + Payments + Auth\n(In-Memory Calls)"] --> M3["Single DB"]
    end

    subgraph NTIER["Classic 3-Tier Architecture (Physical Isolation)"]
      direction LR
      T1["Tier 1: Presentation\nBrowser / CDN / App"] -->|HTTPS| T2["Tier 2: Logic Servers\nStateless API Cluster"] -->|Private VPC| T3["Tier 3: Data\nPostgreSQL Cluster"]
    end

    MONO ~~~ NTIER

    classDef m fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef t1 fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef t2 fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef t3 fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class M1,M2,M3 m;
    class T1 t1;
    class T2 t2;
    class T3 t3;`
      }
    ],

    practicalExample: {
      scenario:
        "Structuring a **Modular 3-Layer Backend** cleanly (`Controller -> Service -> Repository`) so Logic stays decoupled from HTTP framework and SQL driver cleanly.",
      walkthrough:
        "Even before splitting into microservices, enforcing strict layer boundaries prevents SQL strings from leaking into HTTP handlers or React UI code.",
      multiLangExamples: [
        {
          title: "Clean 3-Layer Separation Inside a Modular App (C++ / Python)",
          description: "Shows clean separation between Presentation (HTTP/CLI Handler), Logic (OrderService), and Data Access (OrderRepository).",
          languageNote:
            "This layered separation works identically whether deployed inside one Monolith binary or scaled separately across 3 physical tiers.",
          languages: {
            cpp: {
              title: "layered_order_app.cpp — Strict Presentation / Logic / Data Split",
              code: `#include <iostream>
#include <string>

// DATA TIER INTERFACE (Repository)
class OrderRepository {
public:
  virtual ~OrderRepository() = default;
  virtual void insertOrder(const std::string& item, double total) = 0;
};

// BUSINESS LOGIC LAYER (Pure domain rules — zero SQL, zero HTTP!)
class OrderService {
  OrderRepository& repo;
public:
  explicit OrderService(OrderRepository& r) : repo(r) {}
  double placeOrder(const std::string& item, int qty, double price) {
    if (qty <= 0) return -1.0;
    double total = qty * price * 1.18; // Add 18% GST cleanly
    repo.insertOrder(item, total);
    return total;
  }
};

// PRESENTATION LAYER (Parses request, delegates to Logic, formats response)
void handleHttpCheckout(OrderService& svc, const std::string& item, int qty) {
  double total = svc.placeOrder(item, qty, 500.0);
  if (total < 0) std::cout << "HTTP 400 Invalid Qty\\n";
  else std::cout << "HTTP 201 Total: " << total << "\\n";
}`,
              explanation: "Notice `OrderService` never imports SQL libraries or HTTP headers—letting logic stay testable in isolation and easy to move between tiers.",
              keyLines: [
                "Presentation validates transport format; Logic owns GST calculation; Repository owns DB writes."
              ]
            },
            python: {
              title: "layered_order_app.py — Clean Tier Separation",
              code: `class OrderRepository:
    def save(self, item: str, total: float) -> None:
        print(f"DB INSERT orders(item={item}, total={total:.2f})")


class OrderService:  # Logic tier: testable without DB or HTTP server
    def __init__(self, repo: OrderRepository):
        self._repo = repo

    def place_order(self, item: str, qty: int, unit_price: float) -> float:
        if qty <= 0:
            raise ValueError("Quantity must be positive")
        total = round(qty * unit_price * 1.18, 2)
        self._repo.save(item, total)
        return total


def http_checkout_handler(service: OrderService, body: dict) -> tuple[int, dict]:
    try:
        total = service.place_order(body["item"], body["qty"], 500.0)
        return (201, {"total": total})
    except ValueError as err:
        return (400, {"error": str(err)})`,
              explanation: "Keeping SQL in `OrderRepository`, domain rules in `OrderService`, and HTTP status codes in `http_checkout_handler` maintains crisp N-tier boundaries.",
              keyLines: [
                "`OrderService` works identically inside a Monolith or behind an N-Tier API Gateway."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Mix SQL Directly Inside Presentation Routes",
        problem: "Putting raw SQL queries and tax calculations inside UI/route handlers couples database schema directly to frontend forms and prevents tier scaling.",
        languageNote: "Keep SQL in Data Access Repositories and GST/discount math in Logic Services.",
        languages: {
          cpp: {
            badTitle: "Mixed All-In-One Handler (Monolithic Spaghetti)",
            badCode: `void onBuyClick(std::string item, int qty) {
  if (qty <= 0) { showAlert("Bad qty"); return; }
  double total = qty * 500 * 1.18;
  db.exec("INSERT INTO orders VALUES ('" + item + "', " + std::to_string(total) + ")");
}`,
            whyBad: "Mixes UI alerts, tax formulas, and unsafe raw SQL in one function; impossible to unit test or deploy separately.",
            goodTitle: "Strict 3-Layer Delegation",
            goodCode: `double total = orderService.placeOrder(item, qty, 500.0); // Service calls Repository`,
            whyGood: "Separates presentation, domain rules, and persistent SQL cleanly.",
            keyLines: [
              "Makes unit testing `OrderService` instant with an in-memory mock repository."
            ]
          },
          python: {
            badTitle: "Coupled Script Handler",
            badCode: `def handle_click(req, db_conn):
    total = req["qty"] * 500 * 1.18
    db_conn.execute(f"INSERT INTO orders VALUES ('{req['item']}', {total})")`,
            whyBad: "SQL injection risk, untested logic, and zero tier separation.",
            goodTitle: "Decoupled Handler -> Service -> Repo",
            goodCode: `total = order_service.place_order(req["item"], req["qty"], 500.0)`,
            whyGood: "Clean separation across Presentation, Logic, and Data tiers.",
            keyLines: [
              "Allows adding a mobile client alongside web using the exact same Logic tier."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Shopify, Stack Overflow & Classic 3-Tier Enterprise Web Apps",
        description: "Shopify famously runs one of the largest **Modular Monoliths** in the world inside a 3-tier deployment (React/Web Presentation -> Scaled Rails App Tier -> Sharded MySQL Data Tier), proving you do not need 500 microservices for massive scale!"
      }
    ],

    advantages: [
      "**Monolith:** Single codebase, atomic ACID database transactions across modules, zero inter-service network latency, trivial local debugging.",
      "**N-Tier (3-Tier):** Protects the database inside a private network tier, lets UI and API servers scale independently, enforces separation of concerns."
    ],

    limitations: [
      "**Single-Node Monolith:** A crash or memory leak in one module (e.g., PDF export) can crash the whole process; cannot deploy one module without redeploying the entire binary.",
      "**Deep N-Tier (>4 tiers):** Excessive network hops across Presentation -> Gateway -> BFF -> Domain Tier -> Data Access Tier add latency."
    ],

    tradeOffs: [
      "**Modular Monolith vs Microservices on Day 1:** Almost every system should start as a clean **3-Tier Modular Monolith** and extract separate microservices only when clear scaling bottlenecks or independent team ownership justify network overhead."
    ],

    comparisons: [
      {
        title: "Monolithic vs 3-Tier vs Microservices Comparison",
        headers: ["Dimension", "Single-Process Monolith", "3-Tier Architecture", "Microservices"],
        rows: [
          ["Deployment Units", "1 single deployable unit", "3 physical tiers (UI, App Server cluster, DB)", "Dozens of independent service binaries + DBs"],
          ["Inter-Module Latency", "Nanoseconds (in-process function calls)", "Milliseconds across tiers (Client -> App -> DB)", "Multiple network RPC/REST hops + serialization"],
          ["Transactions", "Simple single ACID DB transaction", "Simple single ACID DB transaction on Data Tier", "Complex Sagas / 2PC eventual consistency"],
          ["Security Isolation", "Minimal if all on 1 box", "**Strong** (DB isolated inside private subnet)", "Requires zero-trust mTLS + API Gateway"],
          ["Ideal Stage", "Early MVPs, small-to-medium teams", "Most production web/mobile backends", "Massive orgs with independent scaling teams"]
        ]
      }
    ],

    commonMistakes: [
      "Equating *Monolith* automatically with *Spaghetti Code*—a **Modular Monolith** has clean internal packages and interfaces while avoiding distributed network pain!",
      "Confusing logical *Layers* (folder structure inside 1 process) with physical *Tiers* (Presentation, Application, Data running on separate servers/subnets).",
      "Exposing the Tier 3 Database directly to browsers or mobile apps from Tier 1 (bypassing Tier 2 breaks validation, auth, and security)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What is the key difference between a logical 'Layer' and a physical 'Tier'?",
        hint: "A Layer is code/module organization inside one codebase (Controller/Service/Repo), while a Tier is a physically separated deployment boundary across network machines (Web/App/DB)."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Architecture",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the 3-Tier Web Architecture and list why separating Presentation, Application, and Data tiers improves security and scalability.",
        hint: "Describe Tier 1 (Browser/CDN), Tier 2 (Stateless API servers), Tier 3 (Private DB), independent horizontal scaling of Tier 2, and subnet isolation of Tier 3."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Monolithic Architecture, N-Tier Architecture, and Microservices across deployment, latency, transactions, fault isolation, and when to choose each.",
        hint: "Highlight Modular Monolith + 3-Tier advantages on Day 1, clear table comparing all dimensions, and criteria for extracting services later."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Differentiate Monolithic and N-Tier Architecture.",
          answer:
            "A **Monolith** packages and deploys all application features as one single unit/process, whereas **N-Tier Architecture** splits Presentation, Business Logic, and Data across separate physical machines/network boundaries for security and independent scaling."
        }
      ],
      fiveMark: `**Three-Tier Architecture Explained:**
1. **Tier 1 (Presentation):** Browser SPA / Mobile UI / CDN rendering views and capturing input.
2. **Tier 2 (Application / Logic):** Stateless backend servers running business logic, auth, and validation (scaled horizontally behind a load balancer).
3. **Tier 3 (Data):** Dedicated PostgreSQL/MySQL cluster stored in a private subnet inaccessible from the public internet.
- **Why Separate:** Enables independent scaling of Tier 2 servers, blocks direct internet attacks on Tier 3 data, and allows web + mobile apps to share one Logic Tier.`,
      tenMark: `**1. Core Concepts (Layers vs Tiers & Monoliths):**
A **Monolith** deploys one unified codebase; **N-Tier Architecture** separates code into physically isolated runtime tiers—typically Presentation (Tier 1), Logic (Tier 2), and Data (Tier 3).

**2. Deep Comparison:**
- **Communication:** Monolith modules talk via fast in-memory calls; N-Tier crosses network boundaries cleanly between browser -> app -> DB.
- **Data Consistency:** Both Monolith and standard 3-Tier share a single ACID relational DB cleanly.
- **Fault Isolation & Scaling:** Monolith scales by cloning the whole process; 3-Tier lets static Tier 1 CDN, stateless Tier 2 servers, and Tier 3 DB scale with different hardware.
- **Modular Monolith:** Organizes a single deployable cleanly into decoupled modules (\`OrderService -> OrderRepo\`), giving 90% of microservice maintainability without distributed network failure modes.

**3. Decision Guideline:**
Start every project with a clean **3-Tier Modular Monolith**; split out independent services later only when clear load or organizational bottlenecks demand it.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Monolith = 1 deployable unit (fast in-process calls, single ACID DB). N-Tier (3-Tier) = physically separated Presentation, Logic, and Data tiers for subnet security and independent scaling. Modular Monoliths stay simple until scale justifies splitting.",
      keyDefinitions: [
        { term: "Monolithic Architecture", definition: "All application components packaged and deployed together as a single unit." },
        { term: "3-Tier Architecture", definition: "Physical split of Presentation Tier (UI), Application Tier (Logic), and Data Tier (Private DB)." },
        { term: "Modular Monolith", definition: "Single deployable binary organized internally into strictly encapsulated domain modules." }
      ],
      keyPoints: [
        "Logical Layers = code organization; Physical Tiers = network/process deployment boundaries.",
        "Never expose Tier 3 databases directly to Tier 1 clients."
      ],
      keyDifferences: [
        "Monolith (1 binary, nanosecond internal calls) vs 3-Tier (3 network boundaries, independent tier scaling & DB firewall isolation)."
      ]
    },

    references: [
      {
        title: "Fundamentals of Software Architecture",
        publisher: "Mark Richards & Neal Ford (O'Reilly)",
        note: "Layered, Modular Monolith, N-Tier, and distributed architecture trade-offs."
      }
    ]
  },

  relatedTopics: ["unit-3-1", "unit-3-4", "unit-3-10", "unit-2-0"]
};

export default unit30;
