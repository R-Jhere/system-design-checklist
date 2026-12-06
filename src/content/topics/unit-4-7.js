const unit47 = {
  id: "unit-4-7",
  unitId: "unit-4",
  title: "HTTPS and TLS",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["https", "tls", "ssl", "handshake", "certificate", "pki", "forward secrecy", "ecdhe"],
  syllabusAlignment: [
    "Transport layer web security",
    "HTTPS, TLS 1.3 Handshake & Public Key Infrastructure (PKI)"
  ],

  sections: {
    introduction: {
      summary:
        "Plain HTTP sends passwords, cookies, JSON API payloads, and credit card tokens in **unencrypted clear text** across coffee-shop Wi-Fi routers, ISPs, and cellular towers—anyone sitting along the cable can **read (eavesdrop)** AND **secretly alter (MITM inject)** your data!\n\n**HTTPS (`HTTP over TLS`)** solves three security goals simultaneously: **Encryption (Confidentiality)**, **Data Integrity (`AEAD`)**, and **Server Authentication (X.509 Certificate + CA Trust Chain)**—without forcing slow RSA math on every single web byte!",
      learningObjectives: [
        "Explain the three security guarantees of **HTTPS / TLS**: Confidentiality, Integrity, and Certificate-based Authentication.",
        "Explain **why TLS combines Asymmetric AND Symmetric Cryptography** (Hybrid Encryption: asymmetric handshake exchanges secret safely; fast AES-GCM/ChaCha20 encrypts bulk data!).",
        "Trace the modern **TLS 1.3 1-RTT Handshake** (ClientHello + key_share -> ServerHello + Certificate + Verify -> encrypted HTTP!), **PKI Certificate Chains**, and **Perfect Forward Secrecy (`ECDHE`)**."
      ]
    },

    prerequisites: [
      {
        topic: "L4 vs L7 Load Balancing & Session vs JWT (unit-3-4, unit-4-5)",
        reason: "L7 Reverse Proxies perform TLS termination while HTTPS protects cookies, Bearer JWTs, and APIs in transit."
      }
    ],

    whyNeeded: {
      problem:
        "Two naive encryption attempts both fail over the open internet: (1) using **Symmetric AES alone** means we cannot safely send the shared AES secret key across hostile Wi-Fi without attackers sniffing the key too! (2) using **Asymmetric RSA alone** for 4K video/JSON payloads is ~1,000x slower in CPU than AES! Worse, without **Certificate Authorities (`CA`)**, an attacker pretending to be `bank.com` could hand you *their* fake public key (**Man-in-the-Middle Attack**!).",
      solution:
        "**TLS 1.3** uses **PKI X.509 Certificates** signed by trusted CAs to verify server identity, runs fast **Ephemeral Diffie-Hellman (`ECDHE`)** in **1 Round-Trip (`1-RTT`)** to derive a temporary **Symmetric Session Key** (`AES-256-GCM` / `ChaCha20-Poly1305`) with **Forward Secrecy**, and encrypts all HTTP traffic at hardware speeds!"
    },

    analogy: {
      title: "Passport-Verified Briefcase Lock Exchange Before Fast Coded Talk",
      story:
        "Imagine meeting a bank courier across an untrusted crowded square:\n1. First, you inspect their **Embassy-Signed ID Badge** (`X.509 Certificate signed by Trusted CA`) checking signature + matching domain `mybank.com` (**Authentication — stops fake impersonators!**).\n2. Next, both of you mix ephemeral secret numbers (`ECDHE Key Exchange`) to compute a fresh, **single-session secret passcode (`Symmetric Key`)**—and immediately throw away the ephemeral mixing ingredients afterward (**Forward Secrecy!** Even if robbers steal HQ's long-term seal next year, past recorded chats stay unbreakable!).\n3. Finally, you speak rapidly in fast **Symmetric AES Cipher** verified by tamper-evident seals (`AEAD Auth Tag`)!",
      mapping:
        "**Embassy-stamped badge** = CA-signed X.509 Certificate. **Fresh one-meeting passcode mixing** = Ephemeral `ECDHE` handshake. **Fast tamper-proof coded talk** = Symmetric `AES-GCM`."
    },

    simpleExplanation:
      "Break TLS cleanly into four foundational concepts:\n\n1. **What HTTPS Guarantees (C-I-A Trio in Transit):**\n- **Confidentiality:** Passive sniffers on Wi-Fi/ISP see scrambled ciphertext bytes only.\n- **Integrity:** Tampering even 1 bit of ciphertext breaks the **AEAD authentication tag (`AES-GCM` / `ChaCha20-Poly1305`)** and drops the connection immediately.\n- **Authenticity:** Proves you actually reached real `github.com`, NOT an attacker's Wi-Fi spoof!\n\n2. **Why Hybrid Crypto (Asymmetric Handshake -> Symmetric Data):**\n- Asymmetric crypto (`ECDSA` / `RSA` + `ECDHE`) establishes trust and shares a secret over an insecure line (~1–2 ms once).\n- Symmetric crypto (`AES-256-GCM`) then encrypts gigabytes of HTML, video, and JSON at multi-GB/sec hardware AES-NI speed!\n\n3. **How Certificates & CA Chain of Trust Block Man-in-the-Middle (MITM):**\n- Browser ships pre-installed **Root CA certificates** (Let's Encrypt, DigiCert, Google Trust Services).\n- Server sends `Leaf Cert (example.com) -> Intermediate CA` proving its identity + Public Key AND signs handshake transcript using its matching Private Key (`CertificateVerify`) proving possession!\n\n4. **TLS 1.3 Speed + Perfect Forward Secrecy (`ECDHE`):**\n- TLS 1.2 took **2 Round-Trips** (`2-RTT`) and still permitted older static RSA key transport (*steal server private key later -> decrypt ALL recorded past traffic!*).\n- **TLS 1.3** strips weak ciphers (`RC4, 3DES, CBC, static RSA`), drops handshake latency cleanly to **1-RTT** (sending `ClientHello` + guessed `ECDHE` key shares right upfront!), and mandates **Ephemeral `ECDHE` (`Forward Secrecy`)** everywhere!",

    formalDefinition:
      "**HTTPS** runs **HTTP** over **TLS (Transport Layer Security, RFC 8446 for TLS 1.3)**—combining **PKI X.509 Certificates** (authentication), **Ephemeral ECDHE** (forward-secret symmetric key agreement in 1-RTT), and **AEAD Symmetric Ciphers** (confidentiality + integrity).",

    howItWorks: [
      {
        step: "Step 1 — TCP 3-Way Handshake Completes First",
        detail: "Client and Server establish reliable TCP stream (`SYN -> SYN-ACK -> ACK`), OR skip to TLS-integrated **QUIC (HTTP/3 over UDP)** in modern stacks."
      },
      {
        step: "Step 2 — TLS 1.3 Flight 1 (`ClientHello` + Ephemeral `key_share`)",
        detail: "Client sends supported cipher suites (`TLS_AES_256_GCM_SHA384`), **SNI hostname (`example.com`)**, and its ephemeral `ECDHE` public share in packet #1—saving a full network round trip!"
      },
      {
        step: "Step 3 — TLS 1.3 Flight 2 (`ServerHello` + Encrypted Certificate + `CertificateVerify`)",
        detail: "Server picks `ECDHE` share, derives handshake keys immediately, encrypts its Certificate chain + signature (`CertificateVerify`) + `Finished` MAC back in **1 RTT**!"
      },
      {
        step: "Step 4 — Browser Verifies Cert Chain & Begins Encrypted HTTP",
        detail: "Browser confirms Root CA trust, expiry, non-revocation, and matching hostname (`SAN`), computes identical symmetric session keys, sends `Finished`, and streams encrypted HTTPS requests!"
      }
    ],

    diagrams: [
      {
        title: "TLS 1.3 1-RTT Handshake & Hybrid Encryption Flow",
        caption: "Client and Server agree on an ephemeral forward-secret ECDHE symmetric session key and verify X.509 identity in a single round trip.",
        walkthrough: "Look closely at `ServerHello`: as soon as Server picks ECDHE share in packet #2, **even the server's Certificate message is already encrypted**, unlike legacy TLS 1.2!",
        chart: `sequenceDiagram
    participant C as Client (Browser)
    participant S as Server (TLS 1.3 Proxy)

    Note over C,S: After TCP Handshake (1-RTT TLS Setup)
    C->>S: ClientHello (SNI + Cipher Suites + Ephemeral ECDHE key_share)
    S-->>C: ServerHello (Chosen Cipher + Server key_share)
    Note over C,S: Both derive shared Symmetric Keys via Ephemeral ECDHE!
    S-->>C: {Encrypted} Certificate Chain + CertificateVerify Signature + Finished
    C->>C: Verify CA Chain, Domain SAN & Private-Key Signature
    C->>S: {Encrypted} Finished + GET /api/profile HTTP/2
    S-->>C: {Encrypted} 200 OK JSON (AES-256-GCM AEAD)`
      }
    ],

    practicalExample: {
      scenario:
        "Demonstrating **Ephemeral Key Exchange + Symmetric `AES/HMAC` Authenticated Encryption** vs checking **X.509 Certificate Hostname & Expiry Rules** safely in Python.",
      walkthrough:
        "Notice how TLS combines an **Ephemeral Handshake Secret** (used only for this connection) with **Symmetric Authenticated Encryption** AND strict certificate checks (`hostname match`, `not expired`, `valid CA trust`).",
      multiLangExamples: [
        {
          title: "TLS Hybrid Key Derivation & Certificate Verification Checklist (Python / C++)",
          description: "Illustrates how `ssl.create_default_context()` performs strict CA & hostname verification plus HKDF session-key separation.",
          languageNote:
            "Never call custom crypto primitives for live production TLS—always use OpenSSL/BoringSSL/Rustls or OS-maintained `ssl` contexts with certificate & hostname checks enabled!",
          languages: {
            python: {
              title: "tls_verify_demo.py — Strict Client Context & Anti-MITM Defaults",
              code: `import hashlib
import hmac
import ssl


def create_strict_tls_client_ctx() -> ssl.SSLContext:
    # Loads trusted system Root CAs, enforces TLS 1.2+/1.3, enables check_hostname!
    ctx = ssl.create_default_context()
    ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    ctx.check_hostname = True
    ctx.verify_mode = ssl.CERT_REQUIRED  # Blocks unsigned / MITM fake certs!
    return ctx


def derive_session_traffic_key(shared_ecdhe_secret: bytes, transcript_hash: bytes) -> bytes:
    # Simplified HKDF-style extract/expand separating each session's symmetric key
    return hmac.new(shared_ecdhe_secret, b"tls13_traffic" + transcript_hash, hashlib.sha256).digest()`,
              explanation: "Enabling `CERT_REQUIRED` + `check_hostname = True` defeats MITM attackers presenting valid certificates owned by `attacker.com` while pretending to be `mybank.com`!",
              keyLines: [
                "NEVER disable `verify_mode` or `check_hostname = False` in production HTTP clients (huge MITM bug!).",
                "`shared_ecdhe_secret` is discarded once keys derive -> **Perfect Forward Secrecy**."
              ]
            },
            cpp: {
              title: "tls_cert_policy.cpp — Certificate Validation Guard",
              code: `#include <string>

struct ServerCert { std::string sanDomain; bool caChainValid; long notAfterEpoch; };

bool verifyServerCertificate(const ServerCert& cert,
                           const std::string& requestedHost,
                           long nowEpoch) {
  if (!cert.caChainValid) return false;              // Unknown / Self-signed CA blocked
  if (cert.sanDomain != requestedHost) return false; // Blocks MITM domain impersonation
  if (cert.notAfterEpoch < nowEpoch) return false;   // Expired certificate rejected
  return true;
}`,
              explanation: "Shows the exact 3 mandatory assertions every TLS client runs on server certificates before transmitting credentials.",
              keyLines: [
                "Certificate trust requires ALL THREE: trusted Root CA signature + matching `SAN` domain + valid timestamp window."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Disabling Certificate / Hostname Verification (`verify=False`) Exposes Wide-Open MITM",
        problem: "Passing `requests.get(..., verify=False)` or `curl -k` to silence dev self-signed warnings silently ships encrypted traffic straight to ANY attacker intercepting coffee-shop Wi-Fi!",
        languageNote: "Remember: encryption WITHOUT certificate verification does NOT stop Man-in-the-Middle attacks!",
        languages: {
          python: {
            badTitle: "Disabling TLS Cert Verification (Fake Security!)",
            badCode: `# Attacker sends their OWN fake cert -> App encrypts password right to the attacker!
resp = http_client.post("https://bank.io/login", json=creds, verify=False)`,
            whyBad: "Encryption without verifying *who holds the key* lets any MITM proxy read and modify everything.",
            goodTitle: "Strict CA Trust + Check Hostname + TLS 1.3",
            goodCode: `ctx = create_strict_tls_client_ctx()  # CERT_REQUIRED + check_hostname=True
# Even better: enable HSTS headers so browsers never downgrade to plain HTTP!`,
            whyGood: "Guarantees BOTH privacy (AES-GCM) AND authentic identity (`CA + SAN` match).",
            keyLines: [
              "Always pair HTTPS with **HSTS (`Strict-Transport-Security`)** so browsers refuse plain HTTP downgrades."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Cloudflare / Let's Encrypt Edge TLS 1.3 + Internal mTLS Zero-Trust",
        description: "Modern CDNs terminate **TLS 1.3 (`1-RTT`, even `0-RTT` resumption)** cleanly at global edge PoPs, while internal service meshes (Envoy/Istio) run **mTLS (Mutual TLS)** where BOTH client and server present verified X.509 certificates!"
      }
    ],

    advantages: [
      "Protects passwords, session cookies, JWTs, and API JSON completely from passive sniffing and active MITM tampering.",
      "**TLS 1.3** cuts handshake latency cleanly in half (`2-RTT -> 1-RTT`) and enforces **Forward Secrecy** across all cipher suites.",
      "Unlocking HTTP/2 & HTTP/3 requires HTTPS in every modern browser."
    ],

    limitations: [
      "Adds tiny handshake setup CPU/latency on fresh connections (mitigated via HTTP/2 multiplexing, TLS session tickets, and edge TLS termination).",
      "Does NOT protect data *at rest* inside your database or broken application auth logic—HTTPS secures *in-transit* transport only!"
    ],

    tradeOffs: [
      "**TLS 1.3 `0-RTT` Early Data Caution:** Skipping even 1 RTT by sending HTTP payloads in packet #1 allows **Replay Attacks** across non-idempotent requests—only enable `0-RTT` on safe idempotent `GET` endpoints!"
    ],

    comparisons: [
      {
        title: "TLS 1.2 vs TLS 1.3 & Asymmetric vs Symmetric Crypto in TLS",
        headers: ["Dimension", "TLS 1.2 (Legacy)", "TLS 1.3 (Modern Standard)"],
        rows: [
          ["Handshake Latency", "**2-RTT** extra network round-trips", "**1-RTT** (50% faster setup; optional `0-RTT` replayable GET)"],
          ["Forward Secrecy (`ECDHE`)", "Optional (allowed risky static RSA key transport)", "**Mandatory** across every handshake (`ECDHE`)"],
          ["Cipher Suites", "Dozens including old vulnerable `RC4 / CBC / SHA1`", "Clean 5 **AEAD** suites only (`AES-GCM`, `ChaCha20-Poly1305`)"],
          ["Certificate Privacy", "Server cert sent in clear plaintext", "**Encrypted** immediately after `ServerHello`"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking HTTPS uses slow RSA to encrypt the whole webpage—NO! Asymmetric crypto runs ONLY during the tiny handshake (auth + key agreement); bulk traffic always uses fast **Symmetric AEAD ciphers (`AES-GCM`)**!",
      "Thinking TLS terminates inside DBs or that disabling cert checks (`verify=False`) is safe because 'it's still https://'—MITM attacks defeat `verify=False` trivially!",
      "Confusing **TLS** (encrypts *who you talk to* cleanly across the wire) with **JWT/OAuth AuthZ** (determines *which user is logged in and permitted*)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Cryptography",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why does TLS use BOTH Asymmetric cryptography and Symmetric cryptography instead of purely one?",
        hint: "Asymmetric crypto solves identity verification & safe key agreement across an untrusted network; Symmetric crypto (`AES-GCM`) encrypts bulk HTTP data ~1,000x faster afterward."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Protocol",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the TLS 1.3 1-RTT Handshake, Certificate Authority validation, and Perfect Forward Secrecy (`ECDHE`).",
        hint: "Walk through `ClientHello + key_share -> ServerHello + encrypted Cert + Verify -> AEAD session`, CA + SAN check, and why ephemeral keys prevent decrypting past traffic."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What is Perfect Forward Secrecy (PFS) in TLS?",
          answer:
            "**Forward Secrecy** (enforced via ephemeral `ECDHE` key exchange in TLS 1.3) guarantees that each connection derives an independent temporary session key—so even if a server's long-term private key is stolen later, previously recorded encrypted traffic cannot be decrypted."
        }
      ],
      fiveMark: `**HTTPS & TLS 1.3 Key Mechanics:**
1. **Security Trio:** Confidentiality (encryption), Integrity (AEAD tamper tag), and Server Authenticity (CA-signed X.509 certificate + matching SAN domain).
2. **Hybrid Crypto:** \`ECDHE + Digital Signature\` establishes a fresh symmetric session key securely in **1 Round Trip (\`1-RTT\`)**, after which fast **Symmetric \`AES-256-GCM\` / \`ChaCha20-Poly1305\`** encrypts HTTP payload bytes.
3. **TLS 1.3 Gains:** Mandatory Forward Secrecy, encrypted Server Certificates, removal of weak ciphers, and 50% faster handshake than TLS 1.2.`,
      tenMark: `**1. Need for HTTPS over Plain HTTP:**
Plain HTTP transmits credentials and cookies cleanly readable and modifiable by any Wi-Fi/router attacker (eavesdropping & MITM).

**2. PKI & X.509 Certificate Verification:**
Browsers trust built-in Root CAs -> verify Certificate signature chains -> confirm \`SAN\` matches requested domain -> check expiry & \`CertificateVerify\` private-key proof before sending sensitive payloads.

**3. TLS 1.3 Hybrid Handshake (\`1-RTT\`) Walkthrough:**
\`ClientHello\` sends cipher list + \`ECDHE key_share\` -> \`ServerHello\` returns chosen cipher + server \`key_share\`, derives handshake keys immediately, sends encrypted Certificate + \`CertificateVerify\` + \`Finished\` -> Client checks certificate & sends \`Finished\` + encrypted HTTP data using **Forward-Secret AEAD Symmetric Encryption** (\`AES-GCM\`).

**4. Production Notes:**
Enable **HSTS** to block HTTP downgrade attacks, deploy **TLS 1.3** at L7 Edge Proxies, and consider **mTLS** for zero-trust microservice authentication.`
    },

    quickRevision: {
      oneMinuteSummary:
        "HTTPS = HTTP over TLS (Confidentiality + Integrity + Authenticity). Hybrid crypto: Asymmetric CA Cert + Ephemeral `ECDHE` handshake in `1-RTT` (Forward Secrecy!) -> fast Symmetric `AES-GCM` for HTTP traffic. Never disable `verify_mode` / `check_hostname`!",
      keyDefinitions: [
        { term: "TLS 1.3 Handshake", definition: "1-RTT forward-secret encrypted negotiation establishing identity and AEAD session keys." },
        { term: "X.509 Certificate + CA", definition: "Cryptographically signed binding linking a domain's public key to a trusted Certificate Authority." },
        { term: "Perfect Forward Secrecy", definition: "Ephemeral session key derivation (`ECDHE`) ensuring leaked long-term keys cannot decrypt past traffic." }
      ],
      keyPoints: [
        "Verify BOTH Root CA chain AND hostname (`SAN`)—encryption without verification allows MITM!",
        "Use TLS 1.3 (`1-RTT` + Forward Secrecy + AEAD ciphers) paired with HSTS headers."
      ],
      keyDifferences: [
        "TLS 1.2 (`2-RTT`, RSA key exchange optional, clear cert) vs TLS 1.3 (`1-RTT`, mandatory `ECDHE` PFS, encrypted cert)."
      ]
    },

    references: [
      {
        title: "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3",
        publisher: "IETF",
        note: "Authoritative specification of the 1-RTT TLS 1.3 handshake, AEAD cipher suites, and Forward Secrecy."
      }
    ]
  },

  relatedTopics: ["unit-3-4", "unit-4-5", "unit-4-6", "unit-5-2"]
};

export default unit47;
