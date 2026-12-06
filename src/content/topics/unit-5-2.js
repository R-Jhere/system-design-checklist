const unit52 = {
  id: "unit-5-2",
  unitId: "unit-5",
  title: "Payment System",
  difficulty: "Advanced",
  estimatedMinutes: 45,
  keywords: ["payment", "idempotency", "double entry ledger", "stripe", "razorpay", "webhook", "reconciliation", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: Payment System",
    "Idempotency keys, Double-Entry Ledger, PSP integration & reconciliation"
  ],

  sections: {
    introduction: {
      summary:
        "Suppose a user taps **Pay ₹2,500**, the mobile internet briefly drops right as the response travels back, so the app retries **3 times**—and simultaneously the external card network fires duplicate callback webhooks while a worker restarts!\n\nIn a **Payment System** (like Stripe, Razorpay, or PayPal), throughput is modest compared to social media, yet **data correctness has ZERO margin for error**. Losing ₹1, double-charging a customer, or letting ledger totals drift fails financial audits instantly!",
      learningObjectives: [
        "Eliminate double charges completely using client **Idempotency Keys** combined with atomic state checkpoints.",
        "Model financial state using an **Immutable Append-Only Double-Entry Ledger (`Debits == Credits`)** rather than error-prone `UPDATE balance = balance - 100`.",
        "Integrate flaky external PSP banks/card networks safely using **Circuit Breakers, Outbox Async Webhooks + HMAC Signature Verification, and Nightly T+1 Reconciliation**."
      ]
    },

    prerequisites: [
      {
        topic: "ACID vs BASE, CAP Theorem & Backpressure/DLQ (unit-3-8, unit-3-9, unit-4-3)",
        reason: "Financial ledgers demand strict ACID CP correctness, idempotent retries, and resilient PSP webhook ingestion."
      }
    ],

    whyNeeded: {
      problem:
        "Three classic bugs destroy naive payment systems: (1) overwriting `balance = 500` with `UPDATE` erases audit trails and races under concurrent payouts, (2) skipping **Idempotency Keys** charges users twice when cellular networks drop ACKs, and (3) trusting unverified webhook JSON or letting PSP timeouts hang without nightly **Reconciliation** leaves orders marked `FAILED` even though the customer's bank DID deduct money!",
      solution:
        "Build payments around **strict Idempotency Keys**, an **Immutable Double-Entry Ledger (`SUM(debit) == SUM(credit)`)**, **PSP Adapters** with `PENDING -> SUCCEEDED/FAILED` state guards, **HMAC-verified Webhooks**, and **Automated Settlement Reconciliation**!"
    },

    analogy: {
      title: "An Accountant's Ink Ledger Book (Zero Eraser Allowed!)",
      story:
        "- **Immutable Double-Entry Ledger:** Real accountants NEVER erase yesterday's ink entry with white-out (`UPDATE balance = 500`). Every single ₹100 payment writes **two balancing lines in permanent ink**: `Debit Customer Wallet ₹100` AND `Credit Merchant Payable ₹100`. Need a refund later? Append a *new compensating entry*! Every night, total Debits across the entire bank MUST equal total Credits (`₹0 imbalance`)!\n- **Idempotency Key = Numbered Cheque Slip `#chk-991`:** Even if a courier drops off photocopies of `#chk-991` three times because of rain, the bank honors Cheque `#chk-991` **strictly once** and simply hands back the exact same stamped receipt!",
      mapping:
        "**Permanent two-sided ink lines** = Double-Entry Ledger. **Unique stamped cheque ID** = Idempotency Key."
    },

    simpleExplanation:
      "Master these **5 Non-Negotiable Rules** of Payment Architecture:\n\n1. **Idempotency Keys (Zero Double Charges!):**\nClient generates `idempotency_key = UUID()` *when checkout opens* (NOT inside retry loops!). Server stores `(key, request_hash, status, saved_response)` inside a unique DB constraint (`UNIQUE(merchant_id, idempotency_key)`). Retrying the same key returns the exact cached result (`409 Conflict` if payload amounts differ!)—never hits the card network twice!\n\n2. **Immutable Double-Entry Accounting Ledger (`Debit == Credit`):**\nNever store balances solely as mutable numbers! Store immutable `ledger_entries`: every money movement writes paired positive/negative balanced rows across accounts (`User_Wallet -> Escrow -> Merchant_Account + Platform_Fee`). Summing entries proves exact audit accuracy down to the single paise/cent!\n\n3. **Finite Payment State Machine:**\n`INITIATED -> PENDING_PSP -> AUTHORIZED -> CAPTURED` (or `FAILED -> REFUNDED`). Illegal transitions (`FAILED -> CAPTURED` or `CAPTURED -> CAPTURED`) fail atomically via conditional SQL (`WHERE status = 'PENDING_PSP'`).\n\n4. **PSP Adapter Integration + Signed Webhooks:**\nExternal banks (Visa/NPCI/Razorpay) can take 2–10 seconds or crash. Do NOT hold open DB locks while waiting over HTTP for external card networks! Commit `PENDING_PSP` first, call external PSP, then settle state cleanly when PSP replies or delivers an **HMAC-SHA256 signed Webhook**.\n\n5. **Automated Reconciliation Engine:**\nNetworks drop packets even with webhooks! Every hour / T+1 settlement file, Reconciliation compares *our internal Ledger* against *the Bank/PSP settlement report*—flagging & auto-healing orphan mismatches cleanly!",

    formalDefinition:
      "A **Payment System HLD** is an **ACID/CP-consistent financial transaction architecture** built on **idempotent request deduplication**, an **append-only Double-Entry Accounting Ledger**, a strictly guarded **Payment State Machine**, **PCI-DSS tokenized PSP integration**, and **automated ledger-to-bank reconciliation**.",

    howItWorks: [
      {
        step: "Step 1 — PCI-DSS Card Tokenization (Keep Raw PAN Off Core Servers)",
        detail: "Browser/App sends card numbers straight to PCI-vaulted SDK (`Stripe.js`), receiving a harmless opaque `pm_token`—so core Checkout servers never touch raw card numbers!"
      },
      {
        step: "Step 2 — Atomic Idempotency Check & `PENDING_PSP` DB Checkpoint",
        detail: "Insert `(idempotency_key, payment_id, status='PENDING_PSP')` inside ACID DB *before* calling external bank; duplicates immediately hit the existing row!"
      },
      {
        step: "Step 3 — External PSP Charge -> Double-Entry Ledger Settlement",
        detail: "Call external PSP adapter -> on clear response (or HMAC-verified Webhook), update `PENDING_PSP -> SUCCEEDED` conditionally AND insert balanced Debit/Credit ledger rows inside one ACID transaction."
      },
      {
        step: "Step 4 — Nightly Settlement Reconciliation & Outbox Order Alert",
        detail: "Outbox publishes `PaymentSucceeded` to Kafka for downstream Order Fulfillment while hourly/nightly Reconciliation cross-checks PSP settlement CSVs against Ledger sums."
      }
    ],

    diagrams: [
      {
        title: "Payment System Architecture — Idempotency, Double-Entry Ledger & Reconciliation",
        caption: "Isolates PCI tokenization, enforces idempotency BEFORE calling external PSPs, settles balanced double-entry rows in ACID SQL, and reconciles via signed webhooks.",
        walkthrough: "Look closely at DB timing: DB locks are NEVER held open across slow external PSP HTTP calls; instead, we commit `PENDING_PSP`, invoke PSP, and reconcile via signed Webhook + hourly audit.",
        chart: `flowchart TD
    subgraph TOP["Client & Edge Safety"]
      direction LR
      UI["Checkout App\n(Tokenized Card + UUID Key)"] --> GW["API Gateway\n(TLS 1.3 + Rate Limit)"] --> PS["Payment Service\n(Idempotency Check)"]
    end

    subgraph LEDGER["Financial Core & External PSPs"]
      direction LR
      DB["Double-Entry Ledger\n(ACID SQL + Outbox)"] --> PSP["PSP Adapters\n(Visa / UPI / Bank)"]
      PSP -->|"HMAC Webhook"| PS
      RECON["Hourly Reconciliation\nBank Statement vs Ledger"] --> DB
    end

    PS --> DB
    PS --> PSP

    classDef t fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef c fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef p fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    class UI,GW,PS t;
    class DB,RECON c;
    class PSP p;`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "Execute Customer Pay-In (Card/UPI/Wallet) and Merchant Payout with strict single-charge **Idempotency**.",
        "Maintain immutable auditable accounting records (no silent overwrites) supporting partial/full Refunds & Platform fee splits.",
        "Ingest asynchronous Bank/PSP webhooks safely and notify Order/Checkout downstream via events."
      ],
      nonFunctionalRequirements: [
        "**Zero Money Loss / Double Charge (`100% Exact Consistency — CP`):** Strong ACID invariants (`Debits == Credits`) across all transfers.",
        "**High Availability Under PSP Outages:** Failover / degrade cleanly across backup PSPs (e.g., Razorpay -> Stripe fallback) without corrupting transactions.",
        "**Strict PCI-DSS Security:** Never store plaintext CVV/PAN inside general app logs or regular SQL tables."
      ],
      assumptionsAndScope: [
        "*Illustrative design scale assumption:* `1,000,000 payment transactions/day (~12 TPS avg, ~100–250 TPS sale spike)`—modest raw QPS compared to social media, where strict correctness dominates every design choice!"
      ],
      capacityEstimation: [
        "**Payment Write Rate (Illustrative Estimate):** `1M txns/day ≈ 12 txns/sec` average; peak flash sale `~250 txns/sec` (plus ~2–3 balanced ledger rows/txn = ~750 ACID SQL inserts/sec—well within primary PostgreSQL!).",
        "**Immutable Ledger Storage:** `1M txns/day × 3 ledger rows × 200 B ≈ 600 MB/day` (~220 GB/year); kept compact & fast with integer paise/cents (`BIGINT`)—never floating-point `float`/`double`!",
        "**Webhook Rate:** `~2x` txn volume (~25–500 HMAC-verified callbacks/sec)."
      ],
      apiDesign: [
        { method: "POST", endpoint: "/v1/payments (Header: Idempotency-Key)", purpose: "Initiate or fetch idempotent payment; returns `PENDING`, `SUCCEEDED`, or `FAILED`." },
        { method: "POST", endpoint: "/v1/payments/{id}/refund", purpose: "Append compensating reverse ledger entries for full or partial refund." },
        { method: "POST", endpoint: "/v1/webhooks/psp/{provider}", purpose: "Receive HMAC-SHA256 verified async settlement outcome from card network/UPI." }
      ],
      databaseSchema: [
        { entity: "payments (PostgreSQL ACID)", fields: "payment_id PK, idempotency_key UK, req_hash, amount_minor BIGINT, currency, status, psp_txn_id", notes: "Integer `amount_minor` (paise/cents) eliminates IEEE-754 floating-point rounding bugs!" },
        { entity: "ledger_entries (Append-Only ACID)", fields: "entry_id PK, txn_group_id, account_id, direction (DEBIT|CREDIT), amount_minor BIGINT, created_at", notes: "CHECK constraint & app logic enforce `SUM(DEBIT) == SUM(CREDIT)` per `txn_group_id`." },
        { entity: "idempotency_records", fields: "key PK, locked_until, response_status, response_json", notes: "Prevents concurrent parallel double taps racing the exact same key." }
      ],
      components: [
        { name: "Idempotency & State Guard", responsibility: "Acquires atomic row lock on `(merchant_id, idempotency_key)` and validates identical payload hash." },
        { name: "PSP Router & Circuit Breaker", responsibility: "Calls tokenized PSP APIs with strict timeouts; trips circuit breaker toward secondary PSP during bank brownouts." },
        { name: "Double-Entry Ledger Service", responsibility: "Commits balanced Debit/Credit entry pairs inside single ACID transactions without floats." },
        { name: "Webhook Verifier & Reconciler", responsibility: "Verifies HMAC signatures constantly, updates ambiguous `PENDING` payments, and audits T+1 bank CSV files." }
      ],
      requestFlows: [
        {
          flowName: "Idempotent Charge + Double-Entry Ledger Settlement",
          steps: [
            "1. Client submits tokenized payment with stable UUID `Idempotency-Key`.",
            "2. DB checks `idempotency_key`: if completed -> return saved response immediately; if new -> insert `payments(status='PENDING_PSP')` cleanly.",
            "3. Payment Service calls PSP outside DB lock; PSP settles and responds (or triggers HMAC-signed Webhook).",
            "4. Inside ACID DB TXN: update `PENDING_PSP -> SUCCEEDED`, insert balanced Ledger entries (`Debit Buyer -> Credit Escrow + PlatformFee`), and insert Outbox event."
          ]
        }
      ],
      scalingStrategy: [
        "Partition `payments` & `ledger_entries` cleanly by `merchant_id` or `account_id` only once billions of rows accumulate; optimize read-only reporting on dedicated Read Replicas so heavy merchant dashboards never block live charges!"
      ],
      cachingStrategy: [
        "Cache PSP health / Circuit Breaker state and Idempotency short-TTL fast-locks in Redis, *while always keeping authoritative financial ledger & final idempotency records durable in ACID PostgreSQL*."
      ],
      failureHandling: [
        "**Ambiguous Network Timeout After Calling PSP (`Unknown State`):** NEVER blindly retry with a NEW payment ID—mark `PENDING_RECON`, pass the *exact same* `psp_idempotency_key` to PSP status query, or wait for Webhook + Reconciliation!",
        "**Duplicate / Out-of-Order Webhooks:** Conditional state machine ignores already settled transitions cleanly (`if status != 'PENDING_PSP' return 200 OK`)."
      ],
      bottlenecks: [
        "**Hot System Account Contention (Single `Platform_Fee_Account` Row!):** Every checkout crediting 1 single platform-revenue balance row serializes all writes on 1 DB row lock! **Fix:** Shard system fee collection across `100` sub-buckets (`fee_bucket_0..99`) summed periodically!"
      ],
      securityAndReliability: [
        "TLS 1.3 everywhere + **HMAC-SHA256 Webhook verification** (`constant-time compare`) + Timestamp replay protection.",
        "Zero floating-point currency math—store integer minor units (`BIGINT paise/cents`) exclusively + strict PCI-DSS scope minimization via tokenization."
      ],
      futureImprovements: [
        "Add Automated Smart PSP Failover scoring bank success rates live by card BIN & UPI handle."
      ]
    },

    practicalExample: {
      scenario:
        "Implementing **Idempotent Double-Entry Transfer With Integer Minor-Unit Math** cleanly in Python.",
      walkthrough:
        "Notice three financial safeguards working together: integer `amount_paise` (`> 0`), `idempotency_key` deduplication (plus payload tamper check!), and balanced `[DEBIT, CREDIT]` ledger pairs summing strictly to zero net creation!",
      codeExamples: [
        {
          title: "double_entry_payment.py — Safe Idempotent Integer Ledger",
          language: "python",
          caption: "Eliminates double charges, float rounding drift, and silent mutations cleanly.",
          code: `class LedgerPaymentEngine:
    def __init__(self):
        self.idempotency_cache: dict[str, dict] = {}
        self.ledger: list[dict] = []

    def charge(self, idem_key: str, buyer_acc: str, merchant_acc: str,
               amount_paise: int, fee_paise: int) -> dict:
        if amount_paise <= 0 or fee_paise < 0 or fee_paise >= amount_paise:
            raise ValueError("Invalid minor-unit monetary amount")

        # 1. Exact Idempotency Guard
        if idem_key in self.idempotency_cache:
            cached = self.idempotency_cache[idem_key]
            if cached["amount_paise"] != amount_paise:
                raise ValueError("Idempotency-Key reused with mismatched amount!")
            return cached

        # 2. Balanced Double-Entry Ledger Lines (Sum of Debits == Sum of Credits!)
        merchant_net = amount_paise - fee_paise
        self.ledger.extend([
            {"txn": idem_key, "acc": buyer_acc, "type": "DEBIT", "amt": amount_paise},
            {"txn": idem_key, "acc": merchant_acc, "type": "CREDIT", "amt": merchant_net},
            {"txn": idem_key, "acc": "PLATFORM_FEE_BUCKET_3", "type": "CREDIT", "amt": fee_paise},
        ])
        res = {"status": "SUCCEEDED", "amount_paise": amount_paise, "net": merchant_net}
        self.idempotency_cache[idem_key] = res
        return res`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Never Use Floating Point (`float`/`double`) for Money!",
        problem: "In IEEE-754 binary floats, `0.1 + 0.2 == 0.30000000000000004`! Across millions of splits, floating-point rounding drift triggers failed nightly financial audits!",
        languageNote: "Always store integer minor units (`BIGINT paise` or `cents`) or fixed `DECIMAL(18, 4)`.",
        languages: {
          python: {
            badTitle: "Float Money Math + Direct Row Overwrite",
            badCode: `balance = balance - 19.99  # IEEE-754 drift! No audit trail if overwritten!`,
            whyBad: "Accumulates rounding errors and destroys double-entry traceability.",
            goodTitle: "Integer Minor Units + Immutable Ledger Rows",
            goodCode: `# Store ₹19.99 strictly as integer 1999 paise inside immutable Debit/Credit pairs!
amount_paise = 1999`,
            whyGood: "Exact arithmetic + full SOX/financial auditability down to 1 paise.",
            keyLines: [
              "Every financial API (`Stripe`, `Razorpay`) uses integer minor units (`amount: 1999`)."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Stripe, Razorpay, Adyen & Modern TigerBeetle Financial Ledgers",
        description: "Stripe famously enforces `Idempotency-Key` headers across API endpoints, persists balanced double-entry accounting ledgers, separates raw card data into isolated PCI vaults, and runs multi-stage bank file reconciliation."
      }
    ],

    advantages: [
      "Zero double-charges under flaky client mobile retries.",
      "Mathematically verifiable ledger accuracy (`SUM(DEBIT) == SUM(CREDIT)`)."
    ],

    limitations: [
      "Strict ACID CP safety and external PSP handshakes inherently limit per-row concurrency (mitigated cleanly via sharded fee/escrow buckets)."
    ],

    tradeOffs: [
      "**Hot System Account Sharding:** Splitting `Platform_Fee_Account` into `100` sub-accounts eliminates lock contention across parallel checkouts cleanly while reporting sums the 100 buckets easily!"
    ],

    comparisons: [
      {
        title: "Payment Design Anti-Patterns vs Industry Standards",
        headers: ["Area", "Fragile Implementation", "Production Standard"],
        rows: [
          ["Money Type", "`float / double` (`0.1 + 0.2` drift!)", "**Integer `BIGINT` paise/cents** or `DECIMAL`"],
          ["Account Balance", "Mutable `UPDATE bal = bal - amt`", "**Append-only Double-Entry Ledger (`DEBIT/CREDIT`)**"],
          ["Network Retries", "Re-charge on button spam / timeout", "**Stable UUID `Idempotency-Key` + State Lock**"],
          ["External PSP Wait", "Hold SQL DB lock during HTTP call", "Commit `PENDING_PSP` first -> call PSP -> settle asynchronously"],
          ["Callback Safety", "Trust raw `POST /webhook` blindly", "**Verify HMAC-SHA256 signature** + conditional transition"]
        ]
      }
    ],

    commonMistakes: [
      "Holding an **ACID database lock open** while calling an external bank/PSP HTTP API over the network (a 5s bank lag freezes DB connection pools globally!).",
      "Using `float` instead of integer minor units (`paise/cents`).",
      "Generating a fresh `idempotency_key` inside the client's retry loop instead of **once** when the checkout screen creates the payment intent!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Financial Systems",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why should a Payment System use an Append-Only Double-Entry Ledger instead of updating a single `balance` column directly?",
        hint: "Append-only Debit/Credit pairs create a tamper-evident audit trail ensuring total Debits always equal total Credits (`zero missing cents`) and preventing lost concurrent overwrites."
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a resilient Payment System (Stripe/Razorpay Lite): cover Idempotency Keys, Double-Entry Ledger schema, PCI tokenization, PSP timeouts/webhooks, hot-account sharding, and Reconciliation.",
        hint: "Walk through `Idempotency-Key`, `PENDING_PSP` checkpoint before HTTP PSP calls, balanced `DEBIT/CREDIT` SQL entries in integer minor units, HMAC webhook verify, and T+1 reconciliation."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How does an Idempotency Key prevent duplicate credit card charges?",
          answer:
            "The client generates one unique UUID (`Idempotency-Key`) per checkout attempt. The server stores this key uniquely in PostgreSQL; if a network retry resends the identical request, the server detects the existing key and returns the saved outcome without calling the card network twice."
        }
      ],
      fiveMark: `**Core Pillars of Payment System HLD:**
1. **PCI Tokenization:** Browser sends card numbers directly to PCI vault SDK, giving core checkout servers harmless opaque tokens.
2. **Idempotency + Checkpoint:** Persist unique \`Idempotency-Key\` + \`PENDING_PSP\` in ACID DB *before* calling external bank APIs (never hold DB locks across slow PSP HTTP calls!).
3. **Immutable Double-Entry Ledger:** Store integer minor units (\`BIGINT paise/cents\`) in paired \`DEBIT\` and \`CREDIT\` rows summing to zero net imbalance.
4. **HMAC Webhooks + Reconciliation:** Verify async bank webhooks cryptographically and run T+1 settlement reconciliation to catch missed network callbacks.`,
      tenMark: `**1. Core Invariants & CP Priority:**
Unlike social feeds, Payment Systems enforce strict **ACID / CP** correctness: zero double charges, zero float drift, and full financial auditability.

**2. High-Level Architecture & Data Model:**
- **\`payments\` table:** \`UNIQUE(idempotency_key)\`, integer \`amount_minor BIGINT\`, guarded state transitions (\`PENDING_PSP -> SUCCEEDED/FAILED/REFUNDED\`).
- **\`ledger_entries\` table:** Append-only balanced \`DEBIT\` & \`CREDIT\` rows (sharding hot system fee buckets cleanly).

**3. Safe Execution & Failure Recovery:**
Client obtains PCI token + UUID key -> DB commits \`PENDING_PSP\` cleanly -> external PSP called outside DB locks -> signed HMAC webhook or status check commits final Ledger + Outbox \`PaymentSucceeded\` -> T+1 automated Reconciliation compares Bank settlement CSVs against internal Ledger rows.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Payment HLD: Integer minor units (`paise/cents`), UUID `Idempotency-Key` BEFORE calling PSP (never hold DB locks over HTTP!), append-only Double-Entry Ledger (`DEBIT == CREDIT`), HMAC-verified Webhooks, sharded hot fee buckets & T+1 Reconciliation.",
      keyDefinitions: [
        { term: "Double-Entry Ledger", definition: "Immutable accounting record pairing equal Debits and Credits for every money transfer." },
        { term: "Idempotency Key", definition: "Client-generated unique token ensuring retried payment calls execute strictly once." },
        { term: "Reconciliation", definition: "Automated periodic cross-check comparing internal ledger entries against external bank settlement files." }
      ],
      keyPoints: [
        "NEVER use `float`/`double` for currency; always use integer minor units (`BIGINT`).",
        "NEVER hold SQL transaction locks while waiting on slow external bank HTTP calls."
      ],
      keyDifferences: [
        "Mutable Balance Column (loses history, lock races) vs Immutable Double-Entry Ledger (auditable `SUM(D) == SUM(C)`)."
      ]
    },

    references: [
      {
        title: "Stripe Engineering: Designing Robust Payment APIs & Double-Entry Ledgers",
        publisher: "Stripe / Brandur Leach",
        note: "Industry reference on Idempotency keys, PCI tokenization, immutable ledgers, and state checkpoints."
      }
    ]
  },

  relatedTopics: ["unit-3-8", "unit-4-3", "unit-4-7", "unit-5-0"]
};

export default unit52;
