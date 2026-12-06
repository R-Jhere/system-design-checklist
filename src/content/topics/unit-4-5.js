const unit45 = {
  id: "unit-4-5",
  unitId: "unit-4",
  title: "Session vs JWT",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["session", "jwt", "token", "stateless", "cookie", "refresh token", "revocation"],
  syllabusAlignment: [
    "Stateful vs stateless authentication",
    "Server-side Sessions vs JSON Web Tokens (JWT)"
  ],

  sections: {
    introduction: {
      summary:
        "Once a user enters the right password at `POST /login`, HTTP has zero memory of who they are 2 seconds later on `GET /profile`! How do we keep the user authenticated safely across every request?\n\nTwo dominant designs compete in interviews and real systems: **Server-Side Sessions** (random opaque Session ID stored in Redis, sent via `HttpOnly` cookie) vs **Stateless JWTs** (signed JSON claims verified mathematically with zero database lookup)—and knowing **JWT's hidden trap (Revocation + Base64 != Encrypted!)** makes your security design bulletproof.",
      learningObjectives: [
        "Contrast **Stateful Server-Side Sessions (Redis + Opaque Cookie)** vs **Stateless Signed JWTs (`Header.Payload.Signature`)**.",
        "Explain the crucial misconception: **Standard JWTs are Base64URL-encoded (readable by anyone!), NOT encrypted!**",
        "Design the industry-standard hybrid: **Short-Lived Access JWT (`5–15m`) + Stateful Rotating Refresh Token**, knowing exact revocation vs horizontal scaling trade-offs.",
        "Protect cookies with **`HttpOnly; Secure; SameSite=Lax/Strict`** against XSS token theft and CSRF."
      ]
    },

    prerequisites: [
      {
        topic: "Authentication vs Authorization & Vertical vs Horizontal Scaling (unit-4-4, unit-3-1)",
        reason: "Externalized Redis sessions enable horizontal scaling, while JWT removes Redis lookups on every read."
      }
    ],

    whyNeeded: {
      problem:
        "Beginner backends make two opposite security mistakes: (1) storing Sessions in local server RAM (logs everyone out during auto-scaling/restarts!), OR (2) issuing **30-day Stateless JWTs** stored in `localStorage`—meaning when a user clicks **'Log Out All Devices'** or gets hacked via XSS, **you literally CANNOT revoke their stolen 30-day JWT until next month!**",
      solution:
        "For single web/mobile backends already running fast **Redis**, **Stateful Opaque Sessions** give instant revocation and minimal cookie bytes! For decoupled multi-service **Zero-Hop API Gateways / Microservices**, use **Short-Lived JWTs (`10–15 min`) paired with Revocable Stateful Refresh Tokens**!"
    },

    analogy: {
      title: "Hotel Valet Claim Ticket vs Tamper-Proof VIP Wristband",
      story:
        "- **Server Session (`Redis + Opaque ID`) = Valet Coat-Check Ticket `#8841`:** The paper ticket holds **zero personal info**—just a random unguessable ID. Every time you enter the VIP lounge, staff glance in the **Hotel Ledger (`Redis`)**. Need to ban a troublemaker instantly? Cross `#8841` off the ledger and security blocks them **1 second later**!\n- **JWT (`Signed Self-Contained Token`) = Embossed Hologram Passport Signed by HQ:** Reads `{\"user\": \"Asha\", \"role\": \"PRO\", \"exp\": 18:00}` stamped with HQ's unforgeable cryptographic seal (**HMAC/RSA Signature**). Guards at remote Festival Booths verify the stamp mathematically **without phoning HQ**! *Catch:* Once handed out, HQ cannot yank the embossed paper out of someone's pocket before `18:00` expires!",
      mapping:
        "**Random ledger lookup ticket** = Session ID. **Cryptographically stamped self-contained pass** = JWT."
    },

    simpleExplanation:
      "Compare every structural detail cleanly:\n\n1. **How Stateful Session Auth Works (Redis):**\n- Server generates a 128-bit cryptographically random `sid = csprng_bytes(32)`, stores `{ userId, role, expiresAt }` in **Redis**, and sends `Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax`.\n- **Pros:** **Instant 1-click logout/revocation** (`DEL sess:sid`), tiny 32-byte cookie, zero user JSON exposed to browsers.\n- **Cons:** Every authenticated API request makes one `0.5 ms` Redis lookup (completely fast for 99% of apps, slight coupling if 50 separate third-party microservices must call Auth!).\n\n2. **How JWT (`Header.Payload.Signature`) Works:**\n- Consists of 3 Base64URL parts separated by dots: `eyJhbGci... . eyJzdWIi... . SflKxwRJ...`.\n- **WARNING #1 — Base64 Is NOT Encryption:** Anyone holding the JWT can decode the middle Payload (`user_id`, `role`, `email`) in 1 millisecond! **NEVER put secrets, SSNs, or passwords inside a JWT payload!** (Encrypted tokens require separate **JWE**).\n- **Pros:** Any downstream microservice holding the Auth server's **Public Key (`RS256` / `EdDSA`)** validates signature & expiry **statelessly in CPU** with zero Redis call!\n- **Cons & The Revocation Solution:** You cannot easily delete a live stateless JWT! Therefore **always keep Access JWT short-lived (`5–15 minutes`)** and store a stateful **Refresh Token** in DB/Redis so revoking/banning blocks future refreshes within minutes!\n\n3. **Storage Safety (`HttpOnly Cookie` vs `localStorage`):**\nNever store sensitive long-lived tokens in browser `localStorage` where malicious third-party JavaScript (XSS) steals them effortlessly—prefer **`HttpOnly; Secure; SameSite`** cookies!",

    formalDefinition:
      "**Session-Based Authentication** issues an opaque random identifier backed by server/Redis state supporting immediate revocation. **JSON Web Token (JWT — RFC 7519)** is a compact, URL-safe, digitally signed (`JWS`) self-contained token encoding claims verifiable statelessly without a central store lookup.",

    howItWorks: [
      {
        step: "Step 1 — Session Flow (Login -> Redis Store -> HttpOnly Cookie)",
        detail: "Generate 256-bit random `sid` -> `SET sess:<sid> userData EX 86400` in Redis -> send `HttpOnly; Secure; SameSite=Lax` cookie -> lookup on subsequent requests."
      },
      {
        step: "Step 2 — JWT Flow (`Sign -> Verify Signature & Expiry`)",
        detail: "Auth signs `base64url(header) + '.' + base64url(payload)` using secret (`HS256`) or private key (`RS256`). API services verify signature in constant time (`hmac.compare_digest` / `EdDSA`) + validate `exp > now`."
      },
      {
        step: "Step 3 — Hybrid Pattern (Best of Both Worlds!)",
        detail: "Issue `10-min Access JWT` for fast stateless microservice verification + `14-day Refresh Token` saved in DB/Redis with **Refresh Token Rotation** (`use once -> replace -> revoke family on reuse theft!`)"
      }
    ],

    diagrams: [
      {
        title: "Session (Redis Lookup) vs Stateless JWT Verification",
        caption: "Sessions trade a fast Redis lookup for instant revocation; JWT verifies locally via signature/public key while keeping expiration short.",
        walkthrough: "Look closely at revocation: deleting from Redis locks out stolen Session tokens instantaneously; Access JWT waits out its short TTL (`~10m`) while revoking the Refresh Token stops renewals.",
        chart: `flowchart TD
    subgraph SES["Server-Side Session (Instant Revocation)"]
      direction LR
      C1["Browser Cookie\n(Opaque sid=a8f9...)"] --> G1["API Server"] --> R1["Redis Lookup\nDEL = Instant Logout!"]
    end

    subgraph JWT["Stateless Signed JWT + Refresh Token"]
      direction LR
      C2["Client\nBearer Header.Payload.Sig"] --> G2["Any Microservice\nVerifies RS256 Signature\n(Zero Redis Hop!)"] --> RT["10m TTL Expiry +\nRevocable DB Refresh Token"]
    end

    SES ~~~ JWT

    classDef b fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef s fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef o fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class C1,C2 b;
    class G1,G2 s;
    class R1,RT o;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing **HMAC-Signed JWT Creation & Verification (rejecting `'alg': 'none'` attacks & expired tokens!)** vs **Opaque Session Store** cleanly in Python and C++.",
      walkthrough:
        "Look closely at why `verify_jwt()` explicitly restricts allowed algorithm (`HS256`), validates cryptographic HMAC in constant time, and rejects expired `exp` claims!",
      multiLangExamples: [
        {
          title: "HMAC-SHA256 JWT Sign & Verify + Session Store (Python / C++)",
          description: "Shows the exact 3-part `header.payload.sig` construction, Base64URL transparency, and timing-safe validation.",
          languageNote:
            "Production systems use mature audited libraries (`PyJWT`, `jose`, `jsonwebtoken`) pinning `algorithms=['RS256']` or `['HS256']`—never allow `'alg': 'none'`!",
          languages: {
            python: {
              title: "session_vs_jwt.py — Timing-Safe JWT & Revocable Session",
              code: `import base64
import hashlib
import hmac
import json
import secrets
import time


def b64u_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def b64u_decode(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


# 1. STATELESS JWT SIGN + CONSTANT-TIME VERIFY
def sign_hs256_jwt(payload: dict, secret: bytes, ttl_sec: int = 600) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    claims = {**payload, "exp": int(time.time()) + ttl_sec}
    signing_input = f"{b64u_encode(json.dumps(header).encode())}.{b64u_encode(json.dumps(claims).encode())}"
    sig = hmac.new(secret, signing_input.encode(), hashlib.sha256).digest()
    return f"{signing_input}.{b64u_encode(sig)}"


def verify_hs256_jwt(token: str, secret: bytes) -> dict | None:
    parts = token.split(".")
    if len(parts) != 3:
        return None
    signing_input, sig_b64 = f"{parts[0]}.{parts[1]}", parts[2]
    header = json.loads(b64u_decode(parts[0]))
    if header.get("alg") != "HS256":  # Blocks infamous 'alg: none' bypass!
        return None
    expected_sig = b64u_encode(hmac.new(secret, signing_input.encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(expected_sig, sig_b64):
        return None
    claims = json.loads(b64u_decode(parts[1]))
    return claims if claims["exp"] >= time.time() else None`,
              explanation: "Notice `header.get('alg') != 'HS256'` prevents signature-stripping attacks, while `hmac.compare_digest` blocks timing side channels.",
              keyLines: [
                "`b64u_decode(parts[1])` proves anyone can read JWT claims without the secret—never store secrets in JWT!",
                "Keep `ttl_sec` short (`600s` = 10 min) since stateless JWTs remain valid until `exp`."
              ]
            },
            cpp: {
              title: "session_store.cpp — Revocable CSPRNG Session Manager",
              code: `#include <unordered_map>
#include <string>

struct SessionData { std::string userId; std::string role; long expiresAt; };

// Stateful Redis-backed Session Manager: zero PII in cookie + instant revocation!
class SessionManager {
  std::unordered_map<std::string, SessionData> redisStore;
public:
  void createSession(const std::string& randomSid, SessionData data) {
    redisStore[randomSid] = std::move(data);
  }
  const SessionData* validate(const std::string& sid, long nowSec) {
    auto it = redisStore.find(sid);
    if (it == redisStore.end() || it->second.expiresAt < nowSec) return nullptr;
    return &it->second;
  }
  void revokeImmediately(const std::string& sid) {
    redisStore.erase(sid); // Compromised device kicked out within 1ms!
  }
};`,
              explanation: "Opaque random `sid` reveals zero user metadata to interceptors and revokes instantly upon logout or breach.",
              keyLines: [
                "`revokeImmediately(sid)` kicks compromised sessions out instantly unlike stateless JWTs."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Store Passwords/Secrets Inside JWT or Keep Long-Lived Unrevocable JWTs",
        problem: "Putting `{ \"passwordHash\": ..., \"creditCard\": ... }` in a 30-day JWT exposes sensitive PII (since Base64 decodes trivially!) AND leaves compromised accounts open for 30 days even after clicking 'Change Password'!",
        languageNote: "Keep JWT claims minimal (`sub`, `role`, `exp`), short-lived (`10m`), and pair with revocable Refresh Tokens or opaque Sessions.",
        languages: {
          python: {
            badTitle: "Long-Lived Sensitive JWT in localStorage (Broken Security)",
            badCode: `# Base64 decodes openly! Plus 30-day expiry CANNOT be revoked after password reset!
token = sign_hs256_jwt({"email": e, "ssn": ssn, "pwd": h}, secret, ttl_sec=86400 * 30)`,
            whyBad: "Exposes sensitive data cleanly to XSS and prevents emergency user logout.",
            goodTitle: "Minimal Short-Lived JWT + HttpOnly Cookie Session / Refresh",
            goodCode: `# Opaque Redis session in HttpOnly cookie OR 10-min minimal JWT + rotating refresh token!
access_jwt = sign_hs256_jwt({"sub": user_id, "role": role}, secret, ttl_sec=600)`,
            whyGood: "No sensitive secrets inside payload, short breach window, and instant revocation via Redis session / refresh token revocation.",
            keyLines: [
              "Minimal claims + short TTL + HttpOnly cookie flags (`HttpOnly; Secure; SameSite`)."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Banks, B2C Web Apps vs Multi-Service Cloud Platforms",
        description: "Banks and SaaS web portals strongly favor **Redis Opaque Sessions (`HttpOnly` cookies)** for instant single-click revocation and minimal cookie bytes; federated identity providers (**Google OIDC, Auth0**) issue **short-lived `RS256/EdDSA` JWT Access/ID Tokens** across microservices paired with revocable Refresh Tokens!"
      }
    ],

    advantages: [
      "**Session:** Instant 1-click logout/revocation, opaque ID leaks zero PII, keeps HTTP headers tiny (~40 bytes).",
      "**JWT:** Stateless CPU verification across microservices (`RS256`), natural fit for cross-domain OIDC SSO and native mobile API headers."
    ],

    limitations: [
      "**Session:** Requires fast shared Redis/DB hop on authenticated API reads and explicit CSRF defense (`SameSite` / CSRF token) when using browser cookies.",
      "**JWT:** **Hard to revoke before expiry**, larger network payload (`500–2000 bytes` in every request header!), and payload claims stay readable unless encrypted (`JWE`)."
    ],

    tradeOffs: [
      "**Note on JWT Blocklists:** If you put a Redis blacklist in front of JWTs to check revocation on *every* API call, you just re-invented **Stateful Sessions** with bigger cookies! That's why standard practice keeps Access JWT TTL very short (`5–15 min`) and puts revocation ONLY on **Refresh Tokens**!"
    ],

    comparisons: [
      {
        title: "Server-Side Session vs JWT — Complete Matrix",
        headers: ["Dimension", "Server-Side Session (Redis)", "JWT (Stateless Access Token)"],
        rows: [
          ["Where State Lives", "**Server RAM / Redis Cluster**", "**Self-contained in signed client token** (`Header.Payload.Sig`)"],
          ["Payload Visibility", "**Completely opaque** random ID (`ZERO leak`)", "**Base64URL readable!** (Never store secrets inside!)"],
          ["Verification Cost", "1 fast Redis lookup (`< 1 ms`)", "CPU crypto signature verify (no Redis hop)"],
          ["Immediate Revocation", "**Instant** (`redis.del(sid)` kicks user out immediately)", "**Hard** — valid until short `exp` (pair w/ revocable Refresh Token)"],
          ["Payload Size", "Tiny (~32–64 byte cookie)", "Larger (~500–1500+ byte `Authorization` header)"],
          ["Best Fit For", "Web apps, Fintech/Banking, Admin portals (Single Redis domain)", "Multi-service SSO, OIDC federated APIs, Mobile APIs (`Short Access + Refresh`)"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking **JWT** encrypts your JSON payload—Standard JWT (`JWS`) is **signed, NOT encrypted**! Anyone can Base64-decode it without knowing the secret!",
      "Storing JWTs inside browser **`localStorage`**—vulnerable to any third-party analytics/XSS JS reading `localStorage.getItem('token')` (prefer **`HttpOnly` cookies** on web apps!).",
      "Adding a Redis JWT blocklist checked on every request while bragging your auth is 'stateless'—you're doing Redis lookups anyway with 10x larger tokens!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Security Myth",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why should you never store sensitive secrets (like passwords or SSNs) inside a standard signed JWT payload?",
        hint: "A standard JWT (`JWS`) only Base64URL-encodes its Header and Payload—anyone holding the token can decode and read all JSON claims without the secret signing key!"
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Server-Side Sessions and JWTs across revocation, scalability, security, and explain the Short-Lived JWT + Refresh Token hybrid.",
        hint: "Cover Redis instant revocation vs stateless microservice CPU verification, `HttpOnly` cookies vs Bearer size, and why short 10m JWT + DB Refresh Token balances revocation with scale."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What is the biggest operational drawback of stateless JWTs compared to Server Sessions?",
          answer:
            "**Stateless JWTs cannot be easily revoked before their `exp` timestamp** if a device is stolen or a user clicks Log Out—whereas **Server Sessions** revoke instantaneously by deleting the `sid` from Redis."
        }
      ],
      fiveMark: `**Session vs JWT Comparison:**
1. **Sessions (Redis + Opaque Cookie):** Client holds only a random CSPRNG \`sid\`; Redis stores user data. Supports **instant 1-click revocation** and zero PII exposure at the cost of a sub-ms Redis lookup per call.
2. **JWT (\`Header.Payload.Signature\`):** Self-contained signed claims verified by CPU public-key crypto across services without central Redis hops. **Watch out:** Base64URL payload is **readable by anyone** (never put secrets!) and cannot be revoked early.
3. **Production Hybrid:** Use short-lived Access JWT (\`5–15 min\`) paired with a revocable Refresh Token stored in Redis/DB inside \`HttpOnly; Secure; SameSite\` cookies.`,
      tenMark: `**1. Mechanics & Architecture:**
- **Server-Side Sessions:** Issue opaque ID backed by Redis, transported via \`HttpOnly; Secure; SameSite\` cookies.
- **JWT (RFC 7519):** Signed \`Header.Payload.Signature\` verifiable statelessly by any microservice holding the signing/public key.

**2. Deep Trade-Off Matrix:**
Compare state location, network header overhead, Base64 readability myth, XSS/CSRF storage risks (\`HttpOnly Cookie\` > \`localStorage\`), and revocation latency.

**3. Hybrid Industry Architecture:**
Pair \`10-minute Access JWTs\` (fast stateless downstream verification) with **stateful rotating Refresh Tokens** in Redis/DB so compromised sessions stop renewing cleanly and stolen refresh reuse revokes the entire session family.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Session = opaque CSPRNG ID in `HttpOnly` cookie + Redis state (tiny, zero PII leak, instant logout!). JWT = signed Base64URL claims (NOT encrypted, stateless verify across services, hard to revoke -> keep TTL 5–15m + stateful Refresh Token!).",
      keyDefinitions: [
        { term: "Session ID", definition: "Cryptographically random opaque handle indexing server/Redis session state." },
        { term: "JWT (JWS)", definition: "Signed `Header.Payload.Signature` token encoding claims verifiable without central DB hops." },
        { term: "HttpOnly Cookie", definition: "Browser cookie flag blocking JavaScript (`XSS`) from reading tokens via `document.cookie`." }
      ],
      keyPoints: [
        "Standard JWTs are Base64URL-encoded (publicly decodable!), NOT encrypted.",
        "Always mitigate CSRF with `SameSite=Lax/Strict` + CSRF tokens when using cookies."
      ],
      keyDifferences: [
        "Instant Revocation + Redis lookup (Session) vs Stateless Verify + Short TTL + Refresh Token (JWT)."
      ]
    },

    references: [
      {
        title: "RFC 7519 (JSON Web Token) & OWASP Session Management Cheat Sheet",
        publisher: "IETF / OWASP",
        note: "Official specifications for JWT structure, `alg` pinning, cookie security flags, and token revocation."
      }
    ]
  },

  relatedTopics: ["unit-4-4", "unit-4-6", "unit-4-7", "unit-3-1"]
};

export default unit45;
