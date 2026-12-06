const unit44 = {
  id: "unit-4-4",
  unitId: "unit-4",
  title: "Authentication vs Authorization",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["authentication", "authorization", "authn", "authz", "rbac", "abac", "401", "403", "idor"],
  syllabusAlignment: [
    "Security fundamentals",
    "Authentication (AuthN) vs Authorization (AuthZ), RBAC & ABAC"
  ],

  sections: {
    introduction: {
      summary:
        "Every secure API gateway must answer two distinct security questions in strict order before letting code execute:\n\n1. **'Who are you, and can you prove it?'** -> **Authentication (`AuthN`)**\n2. **'Now that we know who you are, are you actually allowed to perform this action on this exact resource?'** -> **Authorization (`AuthZ`)**\n\nConfusing the two—returning valid login tokens to every employee and forgetting to check object ownership (`IDOR`) or admin roles—is behind some of the biggest data breaches on the internet!",
      learningObjectives: [
        "Distinguish **Authentication (`AuthN`)** vs **Authorization (`AuthZ`)** including exact HTTP status semantics (**`401 Unauthorized`** vs **`403 Forbidden`**).",
        "Compare **RBAC (Role-Based Access Control)** vs **ABAC (Attribute-Based Access Control)** with concrete permission checks.",
        "Prevent the #1 authorization bug: **IDOR / BOLA (Insecure Direct Object Reference / Broken Object Level Authorization)**."
      ]
    },

    prerequisites: [
      {
        topic: "REST vs RPC & N-tier Architecture (unit-3-3, unit-3-0)",
        reason: "API middleware applies AuthN before AuthZ on every incoming route before hitting business data."
      }
    ],

    whyNeeded: {
      problem:
        "Teams routinely stop security right after *'user logged in successfully!'*. Result: User #104 changes `/api/invoices/104` to `/api/invoices/105` in their browser and downloads someone else's private tax receipt because the backend verified **Authentication** (valid token) while forgetting **Authorization** (*'does User #104 own Invoice #105?'*)!",
      solution:
        "Enforce a strict two-stage security pipeline on every endpoint: **AuthN** validates cryptographic credentials first (rejects with `401`), followed immediately by fine-grained **AuthZ** checks verifying role AND resource ownership via **Principle of Least Privilege** (rejects with `403`)."
    },

    analogy: {
      title: "Airport Passport Check vs Boarding Zone & Cockpit Clearance",
      story:
        "- **Authentication (`AuthN`) = Passport & Biometric Gate:** Proves *you really are Priya Sharma* using government-issued cryptographic ID + face match. Without valid ID -> stopped at the door (**`401`**).\n- **Authorization (`AuthZ`) = Boarding Pass & Staff Badge Permissions:** Even though security 100% knows you are *Priya Sharma*, your Economy ticket lets you board Seat `14A`, blocks you from **First Class Lounge (`RBAC`)**, and blocks you from entering the **Pilot Cockpit (`403 Forbidden`)**!",
      mapping:
        "**Proving WHO you are** = Authentication (`AuthN`, 401 on fail). **Checking WHAT you may touch** = Authorization (`AuthZ`, 403 on fail)."
    },

    simpleExplanation:
      "Lock down the exact order, status codes, and access models:\n\n1. **Order of Execution (Always `AuthN` -> `AuthZ`!):**\nYou cannot decide what permissions someone holds until you know *who* they are! First verify password/OTP/MFA/JWT (**AuthN**), *then* evaluate permissions (**AuthZ**).\n\n2. **Exact HTTP Status Codes (Classic Exam Question!):**\n- **`401 Unauthorized` (Poorly named historically — really means *Unauthenticated*!):** Identity missing, expired, or invalid (no/bad token -> prompt user to log in).\n- **`403 Forbidden` (*Authenticated, Not Authorized*!):** We know *who* you are (`user_id = 42`), and you are **banned** from deleting another user's order or calling `/admin/refunds`!\n\n3. **Authorization Models (`RBAC` vs `ABAC`):**\n- **RBAC (Role-Based Access Control):** Users inherit static **Roles** (`STUDENT`, `INSTRUCTOR`, `ADMIN`), and roles grant **Permissions** (`READ_COURSE`, `GRADE_SUBMISSION`). Simple, fast, fits 85% of systems.\n- **ABAC (Attribute-Based Access Control):** Dynamic policies combine User + Resource + Environment attributes (`allow IF user.dept == doc.dept AND doc.status == 'DRAFT' AND time IN 9AM..6PM`). Solves complex enterprise rules (`ReBAC / Ownership`) without exploding into 500 roles!",

    formalDefinition:
      "**Authentication (`AuthN`)** is the process of verifying a claimed identity (via knowledge, possession, or biometric factors). **Authorization (`AuthZ`)** determines which operations and resources an authenticated principal is permitted to access under policies such as **RBAC** or **ABAC**, following the **Principle of Least Privilege**.",

    howItWorks: [
      {
        step: "Step 1 — Verify Identity Safely (AuthN Middleware -> `401`)",
        detail: "Extract session cookie or `Authorization: Bearer <token>`, verify hash/signature & expiry, attach trusted `req.user` (never trust client-supplied `userId` query param!)."
      },
      {
        step: "Step 2 — Check Coarse Role Permissions (RBAC -> `403`)",
        detail: "Verify `req.user.role` permits the endpoint action (e.g., `INSTRUCTOR` can post assignments; `STUDENT` gets `403 Forbidden`)."
      },
      {
        step: "Step 3 — Enforce Object-Level Ownership (BOLA/IDOR Defense -> `403`)",
        detail: "Query `WHERE id = :orderId AND owner_id = :authUserId` so authenticated User A cannot read User B's record simply by guessing ID `105`!"
      }
    ],

    diagrams: [
      {
        title: "Two-Stage Request Security Pipeline (AuthN -> AuthZ)",
        caption: "Requests pass Authentication (`401` on unknown identity) first, then Authorization (`403` on forbidden role or unowned object ID).",
        walkthrough: "Notice why BOTH `Role Check` AND `Resource Owner Check` sit cleanly inside Authorization before DB execution!",
        chart: `flowchart LR
    REQ["HTTP Request"] --> AN{"1. AuthN Check\nValid Token / Session?"}
    AN -->|No / Expired| E401["401 Unauthorized\n(Log In Required)"]
    AN -->|Yes: User=42| AZ{"2. AuthZ Check\nRole + Owner Match?"}
    AZ -->|No Permission| E403["403 Forbidden\n(Access Denied)"]
    AZ -->|Allowed| OK["200 OK Execute\nBusiness Logic"]

    classDef q fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef e fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    classDef o fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class REQ q;
    class AN,AZ q;
    class E401,E403 e;
    class OK o;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing **RBAC + Object-Level ABAC Ownership Guard** that blocks IDOR tampering cleanly in Python and C++.",
      walkthrough:
        "Trace `view_invoice(auth_user, invoice)`: anonymous callers fail `401`, another customer gets `403` (IDOR blocked!), while either the **invoice owner** OR a `SUPPORT_ADMIN` passes cleanly!",
      multiLangExamples: [
        {
          title: "AuthN Middleware + RBAC/ABAC Ownership Guard (Python / C++)",
          description: "Demonstrates exact `401` vs `403` branching and preventing IDOR attacks.",
          languageNote:
            "Never query/mutate user resources by raw `invoice_id` alone without asserting `invoice.owner_id == current_user.id` (or explicit admin override).",
          languages: {
            python: {
              title: "authn_authz_guard.py — Stopping IDOR With Least Privilege",
              code: `def view_invoice(current_user: dict | None, invoice: dict) -> tuple[int, str]:
    # Stage 1: Authentication (Who are you?)
    if current_user is None or not current_user.get("authenticated"):
        return (401, "Unauthorized: valid session or token required")

    # Stage 2: Authorization (RBAC Role OR ABAC Resource Ownership)
    is_owner = invoice["owner_id"] == current_user["id"]
    is_billing_admin = current_user.get("role") == "BILLING_ADMIN"
    if not (is_owner or is_billing_admin):
        return (403, "Forbidden: you cannot access another customer's invoice")

    return (200, f"Invoice #{invoice['id']} amount: {invoice['amount']}")`,
              explanation: "Checks `authenticated` first (`401`) and object-level policy second (`403`), stopping horizontal IDOR privilege escalation cleanly.",
              keyLines: [
                "Distinguishes `401` (unknown identity) from `403` (known user, lacks rights).",
                "`is_owner or is_billing_admin` enforces object-level authorization."
              ]
            },
            cpp: {
              title: "authn_authz_guard.cpp — Two-Step Security Policy",
              code: `#include <string>

struct UserCtx { bool authenticated; std::string id; std::string role; };
struct Invoice { std::string id; std::string ownerId; };

std::pair<int, std::string> authorizeInvoiceRead(const UserCtx& user, const Invoice& inv) {
  if (!user.authenticated) {
    return {401, "Unauthorized: Missing or invalid credentials"};
  }
  bool allowed = (inv.ownerId == user.id) || (user.role == "BILLING_ADMIN");
  if (!allowed) {
    return {403, "Forbidden: Insufficient privileges for this invoice"};
  }
  return {200, "Access granted to invoice " + inv.id};
}`,
              explanation: "Returns exact HTTP semantics `(401 vs 403)` cleanly in a single pure authorization policy helper.",
              keyLines: [
                "Centralizing authorization rules prevents endpoints from accidentally omitting ownership checks."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "IDOR / BOLA Vulnerability vs Ownership-Scoped Queries",
        problem: "Querying `SELECT * FROM invoices WHERE id = ?` solely because the user has a valid login token lets ANY authenticated user loop `id = 1..100000` and scrape every customer's private PDFs!",
        languageNote: "Always bind `owner_id = auth_user_id` directly inside database queries or central policy guards.",
        languages: {
          python: {
            badTitle: "Broken Object Level Authorization (IDOR Bug)",
            badCode: `@require_login  # AuthN ran, AuthZ completely missing!
def get_order(order_id, current_user):
    return db.query("SELECT * FROM orders WHERE id = %s", (order_id,))`,
            whyBad: "Any logged-in attacker can change `order_id` to steal other users' addresses and orders!",
            goodTitle: "AuthN + Object Ownership Scope (Safe)",
            goodCode: `@require_login
def get_order(order_id, current_user):
    row = db.query(
        "SELECT * FROM orders WHERE id = %s AND user_id = %s",
        (order_id, current_user.id),
    )
    if not row:
        raise ForbiddenOrNotFound()  # 403 / 404 cleanly`,
            whyGood: "Database lookup enforces both identity authentication AND exact ownership authorization simultaneously.",
            keyLines: [
              "OWASP API Security Top 10 #1 vulnerability is Broken Object Level Authorization (BOLA/IDOR)."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "AWS IAM (ABAC + RBAC) & GitHub Repository Permissions (ReBAC)",
        description: "AWS IAM evaluates rich **ABAC** JSON policy conditions (`aws:SourceIp`, `ResourceTag`, `MFA present`); enterprise SaaS apps combine **RBAC** (`Owner`, `Editor`, `Viewer`) with **ReBAC / Ownership** checks cleanly."
      }
    ],

    advantages: [
      "Separating AuthN from AuthZ keeps identity middleware reusable while isolating business authorization policies.",
      "Applying **Principle of Least Privilege** shrinks blast radius cleanly if one token leaks."
    ],

    limitations: [
      "**RBAC Role Explosion:** Pure RBAC gets messy when organizations create 50 bespoke roles (`Finance_EU_ReadOnly_Q3`)—solved smoothly by upgrading complex cases to **ABAC / ReBAC**."
    ],

    tradeOffs: [
      "**`404` vs `403` on Secret Resources:** Returning `403 Forbidden` reveals a private ID exists; returning `404 Not Found` (`WHERE id=? AND owner_id=?`) hides existence cleanly for ultra-sensitive multi-tenant data!"
    ],

    comparisons: [
      {
        title: "Authentication (`AuthN`) vs Authorization (`AuthZ`)",
        headers: ["Dimension", "Authentication (`AuthN`)", "Authorization (`AuthZ`)"],
        rows: [
          ["Core Question", "**'Who are you?'**", "**'What are you allowed to do?'**"],
          ["Order", "Runs **First**", "Runs **Second** (uses verified identity)"],
          ["Typical Factors / Models", "Passwords (Argon2/bcrypt), OTP, Passkeys, OIDC ID Tokens", "RBAC (Roles), ABAC (Attributes), ReBAC (Ownership/Graph)"],
          ["Failure HTTP Status", "**`401 Unauthorized`** (missing/invalid/expired auth)", "**`403 Forbidden`** (known user lacks permission)"],
          ["Common Threat", "Credential stuffing, weak hashes, phishing", "IDOR / BOLA (accessing another user's ID), privilege escalation"]
        ]
      }
    ],

    commonMistakes: [
      "Mixing up **`401`** and **`403`**! Remember: `401` = not authenticated yet; `403` = authenticated, but denied permission!",
      "Trusting a client-sent `userId` in JSON body/URL after login instead of extracting `sub`/`user_id` strictly from the verified server session or signed token.",
      "Storing plaintext passwords or fast MD5/SHA256 hashes instead of slow salted password hashes (**Argon2id / bcrypt**)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Concepts",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate HTTP `401 Unauthorized` and `403 Forbidden` with concrete scenarios.",
        hint: "`401` triggers when authentication credentials are missing or invalid; `403` triggers when an authenticated user lacks role/ownership permission for that action."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Security",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare RBAC and ABAC, and explain what an IDOR (BOLA) vulnerability is and how to stop it.",
        hint: "Explain static Roles (RBAC) vs dynamic User+Resource+Context Attributes (ABAC), and enforcing `owner_id == auth_user.id` inside object queries."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Differentiate Authentication and Authorization.",
          answer:
            "**Authentication (`AuthN`)** verifies *who the user is* (returns `401` on failure), whereas **Authorization (`AuthZ`)** verifies *what actions/resources* that authenticated user may access (returns `403` on failure)."
        }
      ],
      fiveMark: `**Authentication vs Authorization & Access Models:**
1. **Authentication (\`AuthN\`):** Proves identity first via passwords (hashed with Argon2/bcrypt), MFA, or OIDC tokens; fails with \`401 Unauthorized\`.
2. **Authorization (\`AuthZ\`):** Checks permissions second; fails with \`403 Forbidden\`.
3. **RBAC vs ABAC:** **RBAC** maps Permissions -> Roles -> Users (simple, e.g., Admin vs Student); **ABAC** evaluates dynamic attributes (\`user.dept == doc.dept && time < 18:00\`), avoiding role explosion.
4. **Object-Level Safety:** Always verify \`resource.ownerId == currentUser.id\` to block IDOR/BOLA tampering.`,
      tenMark: `**1. Two Distinct Security Phases:**
Secure backends run **AuthN** (*identity proof -> \`401\`*) before **AuthZ** (*permission evaluation -> \`403\`*).

**2. Deep Comparison Table & Threat Defenses:**
- **AuthN Threats & Defenses:** Defend against brute force with rate limits, MFA/Passkeys, and memory-hard salted hashing (\`Argon2id\`, \`bcrypt\`).
- **AuthZ Threats & Defenses:** Prevent **IDOR / BOLA** by scoping DB lookups to the verified server-side user principal rather than trusting client-supplied IDs blindly.

**3. RBAC vs ABAC:**
Start cleanly with **RBAC** for clear roles (\`Admin\`, \`Customer\`, \`Support\`), layering **ABAC** rules where ownership, region, or time-of-day conditions apply.`
    },

    quickRevision: {
      oneMinuteSummary:
        "AuthN = Who are you? (runs 1st, fails `401`). AuthZ = What may you touch? (runs 2nd, fails `403`). Use RBAC for roles, ABAC for dynamic attribute/context rules, and ALWAYS verify object ownership (`IDOR` defense)!",
      keyDefinitions: [
        { term: "Authentication (AuthN)", definition: "Cryptographic or factor-based identity verification (`401` on failure)." },
        { term: "Authorization (AuthZ)", definition: "Permission enforcement on an authenticated identity (`403` on failure)." },
        { term: "IDOR / BOLA", definition: "Tampering object IDs (`/orders/999`) to view unauthorized data without ownership checks." }
      ],
      keyPoints: [
        "Always check AuthN BEFORE AuthZ.",
        "Never trust client-supplied `user_id` fields without deriving identity from server-verified tokens/sessions."
      ],
      keyDifferences: [
        "Identity check + `401` (`AuthN`) vs Role/Ownership permission check + `403` (`AuthZ`)."
      ]
    },

    references: [
      {
        title: "OWASP API Security Top 10 & NIST Digital Identity Guidelines",
        publisher: "OWASP / NIST",
        note: "Authoritative coverage of AuthN vs AuthZ, BOLA/IDOR, RBAC, and ABAC."
      }
    ]
  },

  relatedTopics: ["unit-4-5", "unit-4-6", "unit-4-7", "unit-3-3"]
};

export default unit44;
