const unit46 = {
  id: "unit-4-6",
  unitId: "unit-4",
  title: "OAuth 2.0 vs OIDC",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["oauth", "oauth 2.0", "oidc", "openid connect", "pkce", "id token", "access token", "sso"],
  syllabusAlignment: [
    "Delegated authorization & federated identity",
    "OAuth 2.0 vs OpenID Connect (OIDC) & Authorization Code + PKCE"
  ],

  sections: {
    introduction: {
      summary:
        "Have you ever clicked **'Sign In With Google'** on Spotify, OR granted a third-party calendar app permission to *'Read your Google Calendar without ever giving it your Google password'*?\n\nThose two buttons look similar, yet rely on **two distinct layered protocols**: **OAuth 2.0** solves **Delegated Authorization** (*'Let App B read my Google Drive files safely via an Access Token'*), whereas **OpenID Connect (OIDC)** sits directly on top of OAuth 2.0 to add standardized **Authentication** (*'Prove who just signed in using a signed ID Token'*).",
      learningObjectives: [
        "Explain clearly why **OAuth 2.0 = Delegated Authorization** (`Access Token`) while **OIDC = Federated Authentication layer on top** (`ID Token + /userinfo`).",
        "Walk step-by-step through the modern **Authorization Code + PKCE (`code_verifier / code_challenge`)** flow replacing deprecated Implicit Flow.",
        "Understand why abusing raw OAuth 2.0 Access Tokens for login without OIDC causes serious security flaws (**Confused Deputy** bug!)."
      ]
    },

    prerequisites: [
      {
        topic: "Authentication vs Authorization & Session vs JWT (unit-4-4, unit-4-5)",
        reason: "OIDC returns signed JWT ID Tokens proving Authentication on top of OAuth 2.0's Authorization grant framework."
      }
    ],

    whyNeeded: {
      problem:
        "Years ago, apps literally asked *'Enter your Gmail username & password right here so we can import your contacts!'*—handing full account keys to strangers! When **OAuth 2.0** replaced password sharing with scoped tokens, developers tried misusing OAuth *Authorization* tokens for **User Login**, running into non-standard profile hacks and dangerous token-injection impersonation bugs!",
      solution:
        "Use **OAuth 2.0** when your app needs scoped permission to call another service's API (`calendar.readonly`), and enable **OIDC (`scope=openid profile email`)** so the identity provider issues a standardized cryptographically signed **`ID Token (JWT)`** identifying the exact logged-in user for *your* app!"
    },

    analogy: {
      title: "Valet Key Card (OAuth 2.0) vs Government Passport Check at Club Entry (OIDC)",
      story:
        "- **OAuth 2.0 = Hotel Valet Key:** You do **NOT** hand the parking valet your house keys and passport—you hand a limited **Valet Card (`Access Token`)** scoped strictly to *'start engine & park car ONLY, cannot open trunk or glovebox'*. Notice the valet card does NOT prove who the driver is in court—only *what permissions the car owner granted*!\n- **OIDC = Showing Your Embassy-Stamped Passport + Driver Badge (`ID Token`):** Now you carry a standardized, verifiable **Identity Card (`JWT ID Token`)** stating `{\"sub\": \"google-user-991\", \"name\": \"Asha\", \"aud\": \"spotify-app\"}`, letting Spotify trust exactly *who* walked in!",
      mapping:
        "**Scoped Valet Permission Key (`Access Token`)** = OAuth 2.0. **Signed Passport Identity (`ID Token` + `openid` scope)** = OIDC."
    },

    simpleExplanation:
      "Master the three things interviewers & exams test most:\n\n1. **OAuth 2.0 (`Delegated Authorization` — What Can This App Access?):**\n- **Goal:** Let a third-party app (**Client**, e.g., Notion) call a **Resource Server** (Google Calendar API) on behalf of the **Resource Owner** (You) without sharing your Google password!\n- **Artifact:** **Access Token** (sent to Resource Server APIs; often opaque or provider-specific; meant *for APIs*, NOT meant to prove user login identity to third-party apps!).\n\n2. **OIDC (`OpenID Connect` — Who Just Logged In?):**\n- **Goal:** Thin, standardized **Identity Layer** built *on top of* OAuth 2.0 (activated by including **`scope=openid`**!).\n- **Artifact:** **`ID Token` (always a signed JWT!)** + optional **`/userinfo`** endpoint.\n- **Crucial JWT Claims inside ID Token:** `iss` (Issuer = Google), `sub` (immutable unique User ID — never key accounts by mutable email alone!), `aud` (Audience = *YOUR* Client ID, blocking token replay from malicious apps!), `exp` (expiry), `nonce` (replay defense).\n\n3. **Modern Mandatory Grant Flow — Authorization Code + PKCE:**\nWhy never send tokens directly in browser URL `#fragments` (*Implicit Flow* deprecated in OAuth 2.1!)? Browser history and JS logs leak URL fragments!\nInstead, **Auth Code + PKCE**:\n1. App creates random `code_verifier` and sends `code_challenge = SHA256(code_verifier)` + `state` to Auth Server.\n2. User logs in & consents -> Auth Server redirects back with temporary 1-time `code`.\n3. App backend/client swaps `(code + client_secret/code_verifier)` directly via backchannel `POST /token` -> receives `Access Token` (+ `ID Token` if `openid` scope) cleanly!",

    formalDefinition:
      "**OAuth 2.0 (RFC 6749)** is an open **authorization delegation framework** enabling third-party clients to obtain scoped `Access Tokens` for protected APIs without credential sharing. **OpenID Connect (OIDC)** extends OAuth 2.0 with an **authentication identity layer** issuing cryptographically signed JWT **`ID Tokens`** and a standard `/userinfo` endpoint.",

    howItWorks: [
      {
        step: "Step 1 — Client Generates `state` & `PKCE` Challenge",
        detail: "Create random `state` (blocks CSRF login swap attacks) and `code_challenge = base64url(SHA256(code_verifier))` before redirecting browser to `/authorize?scope=openid+profile`."
      },
      {
        step: "Step 2 — User Authenticates & Approves Consent Scopes",
        detail: "Google/GitHub verifies user credentials (outside client app completely!) and redirects back to `callback?code=xyz&state=...`."
      },
      {
        step: "Step 3 — Secure Backchannel Code + PKCE Exchange",
        detail: "Client verifies matching `state`, sends backchannel `POST /token` with `(code, code_verifier)` -> receives signed **`id_token`**, scoped **`access_token`**, and optional **`refresh_token`**."
      },
      {
        step: "Step 4 — Validate ID Token Claims Strictly Before Signing User In",
        detail: "Verify Auth Server public key signature (from `/.well-known/jwks.json`), confirm `iss == expectedIssuer`, **`aud == YOUR_CLIENT_ID`**, `exp > now`, and `nonce` match!"
      }
    ],

    diagrams: [
      {
        title: "OIDC + OAuth 2.0 Authorization Code Flow With PKCE",
        caption: "Browser only sees short-lived authorization code (`PKCE` protected); tokens exchange securely over backchannel and ID Token authenticates the user.",
        walkthrough: "Notice the two layers working seamlessly: `code_challenge` protects step 1, `code_verifier` proves ownership in step 3, and `id_token` (OIDC) proves identity alongside `access_token` (OAuth 2.0 API scope).",
        chart: `sequenceDiagram
    participant U as User Browser
    participant C as Client App
    participant I as Identity Provider (OIDC/OAuth)

    C->>U: Redirect /authorize?scope=openid&code_challenge=H(v)&state=s1
    U->>I: Login & Approve Consent Scopes
    I-->>U: Redirect /callback?code=c123&state=s1
    U->>C: Send code=c123 & state=s1
    C->>I: Backchannel POST /token (code=c123 + code_verifier=v)
    I-->>C: Signed ID Token (OIDC AuthN) + Access Token (OAuth AuthZ)`
      }
    ],

    practicalExample: {
      scenario:
        "Generating a **PKCE Code Verifier + S256 Challenge** and **Strictly Validating OIDC `ID Token` Claims (`iss`, `aud`, `exp`, `nonce`)** in Python and C++.",
      walkthrough:
        "Look closely at `aud == my_client_id` validation—skipping `aud` check lets an attacker feed *your* app a valid Google ID Token issued for an unrelated game (**Confused Deputy** takeover!).",
      multiLangExamples: [
        {
          title: "PKCE Pair Generation + OIDC ID Token Claims Guard (Python / C++)",
          description: "Demonstrates RFC 7636 PKCE SHA-256 challenge generation and OIDC claim verification rules.",
          languageNote:
            "Every OAuth 2.1 / OIDC client (even confidential backend apps!) is strongly encouraged to send PKCE parameters.",
          languages: {
            python: {
              title: "oidc_pkce_client.py — PKCE Challenge + Claim Verifier",
              code: `import base64
import hashlib
import secrets
import time


def generate_pkce_pair() -> tuple[str, str]:
    # Random high-entropy verifier kept secret on client until /token exchange
    verifier = base64.urlsafe_b64encode(secrets.token_bytes(32)).rstrip(b"=").decode()
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode()
    return verifier, challenge


def validate_oidc_claims(claims: dict, my_client_id: str, expected_nonce: str) -> str:
    if claims.get("iss") != "https://accounts.google.com":
        raise ValueError("Invalid OIDC Issuer")
    if claims.get("aud") != my_client_id:  # Stops Confused Deputy attack!
        raise ValueError("Token audience mismatch — issued for a different app!")
    if claims.get("nonce") != expected_nonce:
        raise ValueError("Replay detected: nonce mismatch")
    if claims.get("exp", 0) < int(time.time()):
        raise ValueError("Expired ID token")
    return claims["sub"]  # Stable immutable user key (never key solely by email!)`,
              explanation: "Checks all four critical OIDC validation assertions (`iss`, `aud`, `nonce`, `exp`) and returns stable `sub` ID.",
              keyLines: [
                "`claims.get('aud') != my_client_id` prevents attackers reusing tokens stolen from another OAuth client.",
                "`claims['sub']` remains stable even if the user later changes their display email."
              ]
            },
            cpp: {
              title: "oidc_claims_guard.cpp — Mandatory ID Token Assertions",
              code: `#include <stdexcept>
#include <string>

struct OidcClaims {
  std::string iss, aud, sub, nonce;
  long exp;
};

std::string verifyOidcIdToken(const OidcClaims& claims,
                              const std::string& expectedIssuer,
                              const std::string& myClientId,
                              const std::string& expectedNonce,
                              long nowSec) {
  if (claims.iss != expectedIssuer) throw std::runtime_error("Untrusted issuer");
  if (claims.aud != myClientId)     throw std::runtime_error("Audience mismatch (Confused Deputy)");
  if (claims.nonce != expectedNonce) throw std::runtime_error("Replay nonce mismatch");
  if (claims.exp < nowSec)           throw std::runtime_error("ID token expired");
  return claims.sub;
}`,
              explanation: "Explicitly guards against cross-app token injection via `aud == myClientId`.",
              keyLines: [
                "Always check signature from JWKS endpoint FIRST, then verify all 4 claims cleanly."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Use Access Token Alone for Login OR Forget `state`/`aud` Validation",
        problem: "Accepting any raw `access_token` passed by the frontend without checking `aud` lets an attacker pass a token issued for `EvilGameApp` into `YourBankingApp`—impersonating any user who logged into `EvilGameApp`!",
        languageNote: "Use OIDC `id_token` (explicit `aud == myClientId`) exchanged via backend `Authorization Code + PKCE`.",
        languages: {
          python: {
            badTitle: "Insecure Implicit Token Acceptance Without `aud` Check",
            badCode: `# Frontend sends access_token in hash -> Backend fetches /userinfo blindly!
user = google_api.get_profile(token_from_client)  # No aud check -> Confused Deputy!`,
            whyBad: "Token could belong to a completely different third-party app!",
            goodTitle: "OIDC Auth Code + PKCE + Strict Audience Verify",
            goodCode: `tokens = idp.exchange_code_with_pkce(code, verifier)
user_sub = validate_oidc_claims(verify_jwks_sig(tokens["id_token"]), MY_CLIENT_ID, nonce)`,
            whyGood: "Code + PKCE binds client session, JWKS signature proves authenticity, and `aud` locks token strictly to your app.",
            keyLines: [
              "OAuth 2.1 officially deprecates Implicit Grant completely in favor of Auth Code + PKCE."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "'Log In With Google/GitHub' (OIDC) + 'Connect Drive/Calendar' (OAuth 2.0)",
        description: "Auth0, Keycloak, Google Sign-In, Okta, and GitHub Apps rely on **OIDC** (`openid` scope -> `ID Token`) for Enterprise SSO login AND **OAuth 2.0** (`repo`, `drive.readonly` scopes -> `Access Token`) for scoped API access!"
      }
    ],

    advantages: [
      "Users never type primary Google/GitHub passwords into third-party apps.",
      "**OAuth 2.0** enforces fine-grained least-privilege scopes (`read_calendar` instead of full inbox delete).",
      "**OIDC** standardizes identity login cleanly with signed JWTs across providers."
    ],

    limitations: [
      "OAuth 2.0 misconfigurations (`open redirect_uri`, missing `state` CSRF, missing `PKCE`, missing `aud`) cause severe vulnerabilities if coded casually—always verify exact redirect URLs and use audited SDKs!"
    ],

    tradeOffs: [
      "**Confidential Server App vs Public SPA/Mobile App:** Backend apps use both `client_secret` + `PKCE`; public browser SPAs/Mobile apps cannot keep a secret safely inside compiled JS/APK, making **`PKCE`** mandatory!"
    ],

    comparisons: [
      {
        title: "OAuth 2.0 vs OpenID Connect (OIDC)",
        headers: ["Dimension", "OAuth 2.0", "OpenID Connect (OIDC)"],
        rows: [
          ["Primary Purpose", "**Authorization** (delegated API permissions)", "**Authentication** (federated user identity / SSO)"],
          ["Question Answered", "*'May App X read this user's Google Drive?'*", "*'Who IS this user signing into App X?'*"],
          ["Core Token Produced", "**Access Token** (+ Refresh Token)", "**ID Token (always JWT!)** + `/userinfo` (+ Access Token)"],
          ["Token Format", "Not mandated (opaque OR JWT)", "**ID Token is strictly signed JWT** (`iss`, `sub`, `aud`, `exp`)"],
          ["Key Scope Trigger", "Resource scopes (`drive.readonly`, `repo`)", "Mandatory **`openid`** scope (`openid profile email`)"],
          ["Recommended Grant", "Authorization Code + **PKCE** (OAuth 2.1)", "OIDC Authorization Code + **PKCE**"]
        ]
      }
    ],

    commonMistakes: [
      "Saying *'OAuth 2.0 is an authentication login protocol'*—NO! OAuth 2.0 ONLY handles **delegated Authorization**; **OIDC** adds the **Authentication** (`ID Token`) layer on top!",
      "Keying user accounts in your database by `email` from OIDC instead of **`(iss, sub)`**—users can change emails or reuse unverified emails, whereas `sub` is immutable per issuer!",
      "Skipping exact **`redirect_uri`** allowlisting or skipping **`state` + `PKCE`** checks."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the difference between an OAuth 2.0 Access Token and an OIDC ID Token.",
        hint: "An **Access Token** grants scoped authorization for calling resource APIs (`Google Drive`), whereas an **OIDC ID Token** is always a signed JWT proving user authentication identity (`sub`, `iss`, `aud`) to the client app."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Protocol Flow",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Trace the OAuth 2.0 + OIDC Authorization Code Flow with PKCE, explaining why PKCE protects public apps and why `aud` validation prevents Confused Deputy attacks.",
        hint: "Walk through `code_verifier -> code_challenge -> auth code -> backchannel swap -> validate JWKS + iss/aud/nonce/exp`."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Differentiate OAuth 2.0 and OIDC clearly.",
          answer:
            "**OAuth 2.0** is a delegated **Authorization** framework issuing Access Tokens for third-party API permissions. **OIDC (OpenID Connect)** adds an **Authentication** layer on top of OAuth 2.0 (`scope=openid`) issuing signed JWT **ID Tokens** to prove user identity."
        }
      ],
      fiveMark: `**OAuth 2.0 vs OIDC + Auth Code PKCE:**
- **OAuth 2.0 (Delegated AuthZ):** Lets an app call APIs on a user's behalf via scoped **Access Tokens** without touching the user's password.
- **OIDC (Federated AuthN):** Built atop OAuth 2.0 via \`scope=openid\`; returns a signed **JWT ID Token** (\`iss\`, \`sub\`, \`aud\`, \`exp\`, \`nonce\`) identifying the authenticated user cleanly.
- **PKCE Security:** Client hashes a secret random \`code_verifier\` into \`code_challenge\` on redirect and proves possession on backchannel \`POST /token\`, blocking code-interception attacks cleanly without exposing secrets in the browser.`,
      tenMark: `**1. Historical Problem & Protocol Layering:**
Before OAuth, apps requested raw user passwords cleanly violating Least Privilege. OAuth 2.0 solved **Delegated Authorization** via scoped Access Tokens, while **OpenID Connect (OIDC)** standardized **Authentication** on top using signed JWT ID Tokens.

**2. Deep Contrast (\`OAuth 2.0\` vs \`OIDC\`):**
Detail Access Token vs ID Token (always JWT), scopes (\`calendar.read\` vs \`openid profile\`), identity key (\`(iss, sub)\` instead of mutable email), and security assertions.

**3. Authorization Code + PKCE Flow Walkthrough:**
Client sends \`state\` + \`code_challenge = SHA256(verifier)\` -> User logs in at IDP -> IDP returns short-lived \`code\` -> Client swaps \`code + verifier\` via secure backchannel -> validates ID Token signature (JWKS) + \`iss\`, \`aud\`, \`nonce\`, \`exp\` before creating local user session.`
    },

    quickRevision: {
      oneMinuteSummary:
        "OAuth 2.0 = Delegated Authorization (`Access Token` -> API permission). OIDC = Authentication layer on top of OAuth 2.0 (`scope=openid` -> signed JWT `ID Token` -> Who logged in?). Always use Authorization Code + PKCE and validate `iss`, `aud`, `nonce`, `exp` + key by `sub`!",
      keyDefinitions: [
        { term: "OAuth 2.0", definition: "Delegated Authorization protocol issuing scoped Access Tokens without password sharing." },
        { term: "OpenID Connect (OIDC)", definition: "Authentication identity layer atop OAuth 2.0 issuing signed JWT ID Tokens." },
        { term: "PKCE (RFC 7636)", definition: "Proof Key for Code Exchange preventing authorization-code interception on redirects." }
      ],
      keyPoints: [
        "Always identify users by `(iss, sub)`, NEVER mutable emails alone.",
        "Always check `aud == YOUR_CLIENT_ID` on ID Tokens to block Confused Deputy attacks."
      ],
      keyDifferences: [
        "Permission to access Google Drive (**OAuth 2.0**) vs Signing in with Google (**OIDC**)."
      ]
    },

    references: [
      {
        title: "OAuth 2.0 (RFC 6749), PKCE (RFC 7636) & OpenID Connect Core 1.0",
        publisher: "IETF / OpenID Foundation",
        note: "Official specifications defining Authorization Code + PKCE and OIDC ID Token validation."
      }
    ]
  },

  relatedTopics: ["unit-4-4", "unit-4-5", "unit-4-7", "unit-5-2"]
};

export default unit46;
