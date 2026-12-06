const unit26 = {
  id: "unit-2-6",
  unitId: "unit-2",
  title: "Adapter vs Decorator vs Proxy",
  difficulty: "Intermediate",
  estimatedMinutes: 25,
  keywords: ["adapter", "decorator", "proxy", "structural", "comparison", "wrapper"],
  syllabusAlignment: [
    "Structural design patterns comparison",
    "Adapter vs Decorator vs Proxy"
  ],

  sections: {
    introduction: {
      summary:
        "All three patterns—**Adapter**, **Decorator**, and **Proxy**—look almost identical at first glance! Every single one is a *wrapper class* that holds a reference to another object inside it and forwards calls.\n\nExam questions love asking how they differ because their *code shape* looks similar while their **architectural intent** is completely different: **Adapter changes the interface**, **Decorator enhances behavior dynamically**, and **Proxy controls access or lifecycle**!",
      learningObjectives: [
        "Distinguish Adapter, Decorator, and Proxy by **interface change**, **caller awareness**, and **stackability**.",
        "Trace concrete examples wrapping the exact same service (e.g., `CloudStorage` / `PaymentGateway`) using all three patterns.",
        "Explain clearly why Decorator and Proxy share the wrapped object's interface while Adapter translates between two different interfaces.",
        "Compare all three alongside Bridge cleanly in exam answers."
      ]
    },

    prerequisites: [
      {
        topic: "Structural Design Patterns (unit-2-3)",
        reason: "Knowing how each pattern individually wraps an inner object makes comparing their intents effortless."
      }
    ],

    whyNeeded: {
      problem:
        "Students frequently confuse which Structural wrapper to apply during LLD interviews or write exams claiming 'Decorator and Proxy are basically the same wrapper'. Choosing the wrong wrapper breaks contracts (e.g., putting auth enforcement inside a stackable Decorator where it could accidentally be omitted, or trying to stack incompatible Adapters).",
      solution:
        "A crisp 3-question test separates them instantly: (1) **Does the outside interface change?** Yes = **Adapter**, (2) **Do we layer extra optional features flexibly?** Yes = **Decorator**, (3) **Do we guard, cache, or lazy-load the same service?** Yes = **Proxy**."
    },

    analogy: {
      title: "Three Doorways Around a Singer's Recording Booth",
      story:
        "- **Adapter = Live Language Translator:** The singer only understands Japanese, while the producer speaks English. The translator changes the *interface* (`English <-> Japanese`) so two incompatible parties understand each other.\n- **Decorator = Sound Effects Rack (Reverb + Echo + AutoTune):** Takes a clean vocal audio signal and *outputs an audio signal* enriched with optional stacked effects—you can chain Reverb -> Echo -> Compression freely!\n- **Proxy = Studio Gatekeeper / Security Bouncer:** Stands outside with the same reception desk interface. Checks your VIP pass first (Protection), hands you yesterday's recorded demo if unchanged (Caching), or only calls the singer out of the lounge when actually needed (Virtual Proxy).",
      mapping:
        "**Interface Translator** = Adapter (`A -> B`). **Stackable Effect Layer** = Decorator (`A -> enriched A`). **Access/Cache Gatekeeper** = Proxy (`A -> controlled A`)."
    },

    simpleExplanation:
      "Compare the three wrappers using 3 quick rules:\n\n1. **Adapter (\"Different Interface In -> Target Interface Out\"):**\n- Inner object has a **different** interface (`LegacyBankXml.sendXmlTxn()`).\n- Wrapper exposes your app's **Target** interface (`PaymentGateway.pay()`).\n- Usually applied **once**, NOT stacked.\n\n2. **Decorator (\"Same Interface — Additive Layers\"):**\n- Inner object and wrapper share the **exact same interface** (`Storage`).\n- **Stackable:** `new Encrypt(new Compress(new S3Storage()))`.\n- Caller *explicitly chooses* which decorators to stack for extra responsibilities.\n\n3. **Proxy (\"Same Interface — Gatekeeper / Surrogate\"):**\n- Inner object and proxy ALSO share the **exact same interface** (`Storage`).\n- Usually **1 proxy**, instantiated transparently by factory/DI rather than stacked freely by callers.\n- Focuses on **non-functional control**: authentication, rate limiting, caching, logging, or lazy initialization of an expensive real object.",

    formalDefinition:
      "Although **Adapter**, **Decorator**, and **Proxy** all rely on object composition (wrapping an inner object), **Adapter** converts one interface into an expected interface, **Decorator** dynamically adds responsibilities while preserving the same interface, and **Proxy** provides a surrogate with the same interface to control access, caching, or instantiation lifecycle.",

    howItWorks: [
      {
        step: "Step 1 — Check Input/Output Interfaces",
        detail: "If inner class method signatures mismatch client expectations (`makeXmlPayment` vs `pay`), wrap it in an **Adapter**."
      },
      {
        step: "Step 2 — Check Runtime Stackability",
        detail: "If callers dynamically compose optional behavior combinations (`Gzip` + `AES Encryption` + `Checksum`), wrap with **Decorators**."
      },
      {
        step: "Step 3 — Check Control / Surrogate Concerns",
        detail: "If callers should remain unaware of permission checks, remote RPC calls, Redis cache hits, or deferred loading, front the service with a **Proxy**."
      }
    ],

    diagrams: [
      {
        title: "Adapter vs Decorator vs Proxy — Interface Comparison",
        caption: "Adapter converts interface A to B; Decorator stacks behavior on the same interface; Proxy gates/caches access on the same interface.",
        walkthrough: "Look closely at the shapes: Adapter translates `pay()` into `sendXml()`; Decorator adds `[Compress -> Encrypt]` onto `write()`; Proxy intercepts `read()` with `[Auth + Cache Check]` before hitting RealService.",
        chart: `flowchart TD
    A["ADAPTER\npay() --> translates --> sendXml()\n(Different Interface)"]
    D["DECORATOR (Stackable)\nwrite() --> Encrypt --> Compress --> write()\n(Same Interface, Adds Features)"]
    P["PROXY (Gatekeeper)\nread() --> Auth / Cache Hit? --> read()\n(Same Interface, Controls Access)"]

    classDef ad fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef dc fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef px fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class A ad;
    class D dc;
    class P px;`
      }
    ],

    practicalExample: {
      scenario:
        "Wrapping a File/Cloud Storage service cleanly with all three patterns side by side: adapting a legacy `OldFtpClient` (**Adapter**), stacking **Encryption Decorator**, and gating deletions behind **AdminProxy**.",
      walkthrough:
        "Compare how `OldFtpAdapter` adapts legacy `uploadBytes` into `save()`, `EncryptDecorator` transforms data inside `save()`, and `AdminProxy` checks role permissions before delegating `save()`.",
      multiLangExamples: [
        {
          title: "One Domain — Adapter vs Decorator vs Proxy (C++ / Python)",
          description: "Shows the exact structural contrast between changing interfaces (Adapter), adding features (Decorator), and controlling access (Proxy).",
          languageNote:
            "In C, all three wrap an inner struct pointer (`void* inner`), differing only by exposed vtable contract and guard/transform logic.",
          languages: {
            cpp: {
              title: "three_wrappers.cpp — Adapter, Decorator & Proxy Compared",
              code: `#include <iostream>
#include <memory>
#include <stdexcept>
#include <string>

// Target interface expected by our application
class CloudStorage {
public:
  virtual ~CloudStorage() = default;
  virtual void save(const std::string& key, const std::string& data) = 0;
};

// Incompatible third-party legacy class (Adapter target)
class LegacyFtpClient {
public:
  void putBlob(const std::string& path, const std::string& rawBytes) {
    std::cout << "[FTP] " << path << " => " << rawBytes << "\\n";
  }
};

// 1. ADAPTER: Converts incompatible LegacyFtpClient -> CloudStorage
class FtpStorageAdapter : public CloudStorage {
  LegacyFtpClient& ftp;
public:
  explicit FtpStorageAdapter(LegacyFtpClient& client) : ftp(client) {}
  void save(const std::string& key, const std::string& data) override {
    ftp.putBlob("/legacy/" + key, data);
  }
};

// 2. DECORATOR: Same interface, stacks extra transformation behavior
class EncryptDecorator : public CloudStorage {
  std::shared_ptr<CloudStorage> wrapped;
public:
  explicit EncryptDecorator(std::shared_ptr<CloudStorage> next) : wrapped(std::move(next)) {}
  void save(const std::string& key, const std::string& data) override {
    wrapped->save(key, "AES[" + data + "]");
  }
};

// 3. PROXY: Same interface, enforces access control before delegating
class AdminStorageProxy : public CloudStorage {
  std::shared_ptr<CloudStorage> real;
  std::string role;
public:
  AdminStorageProxy(std::shared_ptr<CloudStorage> target, std::string r)
      : real(std::move(target)), role(std::move(r)) {}
  void save(const std::string& key, const std::string& data) override {
    if (role != "ADMIN") throw std::runtime_error("Forbidden: ADMIN role required");
    real->save(key, data);
  }
};`,
              explanation: "`FtpStorageAdapter` bridges a mismatched method name (`putBlob -> save`), `EncryptDecorator` enriches data cleanly, and `AdminStorageProxy` blocks unauthorized callers.",
              keyLines: [
                "Adapter inner type (`LegacyFtpClient`) != outer type (`CloudStorage`).",
                "Decorator & Proxy inner type (`CloudStorage`) == outer type (`CloudStorage`)."
              ]
            },
            python: {
              title: "three_wrappers.py — Adapter vs Decorator vs Proxy",
              code: `from abc import ABC, abstractmethod


class CloudStorage(ABC):
    @abstractmethod
    def save(self, key: str, data: str) -> None:
        pass


class LegacyFtpClient:
    def put_blob(self, path: str, raw_bytes: str) -> None:
        print(f"[FTP] {path} => {raw_bytes}")


# 1. ADAPTER (changes interface)
class FtpAdapter(CloudStorage):
    def __init__(self, ftp: LegacyFtpClient):
        self._ftp = ftp

    def save(self, key: str, data: str) -> None:
        self._ftp.put_blob(f"/legacy/{key}", data)


# 2. DECORATOR (adds runtime behavior, stackable)
class EncryptDecorator(CloudStorage):
    def __init__(self, wrapped: CloudStorage):
        self._wrapped = wrapped

    def save(self, key: str, data: str) -> None:
        self._wrapped.save(key, f"AES[{data}]")


# 3. PROXY (enforces permission / caching / lazy init)
class AdminProxy(CloudStorage):
    def __init__(self, real: CloudStorage, role: str):
        self._real = real
        self._role = role

    def save(self, key: str, data: str) -> None:
        if self._role != "ADMIN":
            raise PermissionError("ADMIN access required")
        self._real.save(key, data)`,
              explanation: "Wrapping all three cleanly composes: `AdminProxy(EncryptDecorator(FtpAdapter(ftp)), role='ADMIN')`!",
              keyLines: [
                "Notice how all three compose cleanly because they expose `CloudStorage` outward."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Right Wrapper for the Right Job",
        problem: "Hardcoding encryption + authorization + FTP format translation inside one monolithic `StorageWrapper` class mixes three unrelated reasons to change (SRP violation).",
        languageNote: "Compare a tangled 'do-everything wrapper' against clean single-purpose Adapter, Decorator, and Proxy.",
        languages: {
          cpp: {
            badTitle: "Mixed Responsibilities Wrapper",
            badCode: `class MegaFtpWrapper : public CloudStorage {
  void save(std::string k, std::string d) override {
    if (userRole != "ADMIN") throw std::runtime_error("Denied"); // Proxy concern
    std::string enc = aesEncrypt(d);                            // Decorator concern
    ftp.putBlob("/legacy/" + k, enc);                           // Adapter concern
  }
};`,
            whyBad: "Cannot reuse encryption with S3, cannot disable FTP cleanly, and violates SRP.",
            goodTitle: "Single-Purpose Composable Wrappers",
            goodCode: `auto base = std::make_shared<FtpStorageAdapter>(ftp);
auto encrypted = std::make_shared<EncryptDecorator>(base);
AdminStorageProxy secure(encrypted, currentUserRole);`,
            whyGood: "Each class has one job: translate FTP, encrypt payload, or enforce admin access.",
            keyLines: [
              "`EncryptDecorator` now works identically over S3, Disk, OR FTP!"
            ]
          },
          python: {
            badTitle: "Monolithic Wrapper",
            badCode: `class MegaWrapper:
    def save(self, key, data, role):
        # Mixes auth + encryption + FTP translation all at once
        ...`,
            whyBad: "Ties auth and encryption forever to legacy FTP.",
            goodTitle: "Focused Wrapper Composition",
            goodCode: `pipeline = AdminProxy(EncryptDecorator(FtpAdapter(ftp)), role="ADMIN")
pipeline.save("report.pdf", "secret")`,
            whyGood: "Swappable, reusable, and respects SRP.",
            keyLines: [
              "Swap `FtpAdapter` for `S3Storage` with zero changes to Proxy or Decorator."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Clean Microservice Gateways",
        description: "Auth/Rate-Limit Gateway = **Proxy**; Compression/Tracing Middleware = **Decorator**; Legacy SOAP-to-REST Connector = **Adapter**."
      }
    ],

    advantages: [
      "Makes wrapper intent unmistakable across teams and architecture reviews.",
      "Allows independent testing of interface translation (Adapter), feature layers (Decorator), and security/caching (Proxy)."
    ],

    limitations: [
      "Over-wrapping trivial helper methods adds call-stack indirection."
    ],

    tradeOffs: [
      "**Transparent vs Explicit Wrapping:** Proxies are generally hidden from the caller by DI/Factories; Decorators are often stacked intentionally by callers configuring behavior."
    ],

    comparisons: [
      {
        title: "Adapter vs Decorator vs Proxy (Complete Comparison)",
        headers: ["Feature", "Adapter", "Decorator", "Proxy"],
        rows: [
          ["Core Intent", "Convert incompatible interface `A -> B`", "Dynamically add responsibilities to object", "Control access, cache, or lazy-load target"],
          ["Same Interface?", "**No** (Target != Adaptee)", "**Yes** (Decorator == Target)", "**Yes** (Proxy == RealSubject)"],
          ["Can Be Stacked?", "Normally no (1 conversion layer)", "**Yes** (`Encrypt(Gzip(File))`)", "Normally no (single gatekeeper per concern)"],
          ["Instantiation", "Wraps an existing third-party object passed in", "Caller builds desired chain dynamically", "Often creates/manages `RealSubject` lifecycle itself"],
          ["Also Known As", "Wrapper / Translator", "Smart Wrapper / Filter", "Surrogate / Gatekeeper"],
          ["Classic Example", "Stripe SDK -> `PaymentGateway`", "`Buffered(Gzip(Stream))`", "`AuthProxy`, `CachingImageProxy`"]
        ]
      }
    ],

    commonMistakes: [
      "Writing in exams that 'Adapter keeps the exact same interface'—NO! Adapter's whole point is converting an **incompatible** interface; Decorator and Proxy keep the **same** interface.",
      "Putting security authorization inside an optional Decorator instead of a Proxy.",
      "Confusing **Bridge** with **Adapter** (Bridge plans two abstract/impl hierarchies upfront; Adapter fixes incompatible existing code)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "State which of Adapter, Decorator, and Proxy changes an object's interface vs preserves it.",
        hint: "Adapter changes the interface (Adaptee -> Target); both Decorator and Proxy preserve the exact same interface."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Adapter, Decorator, and Proxy with intent, interface contract, stacking behavior, and concrete examples.",
        hint: "Use the CloudStorage example (FTP Adapter, Encrypt Decorator, Admin/Caching Proxy) and a 5-row comparison table."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How does Proxy differ from Decorator?",
          answer:
            "Both implement the same interface as the wrapped object, but **Decorator** dynamically attaches extra functional responsibilities (`Encrypt`, `Compress`), whereas **Proxy** acts as a surrogate controlling access, caching, or lazy initialization."
        }
      ],
      fiveMark: `**Adapter vs Decorator vs Proxy:**
1. **Adapter (Compatibility):** Exposes a *different* interface expected by the client, translating calls to an incompatible legacy/3rd-party class (e.g., \`OldFtpClient -> CloudStorage\`).
2. **Decorator (Enhancement):** Implements the *same* interface as the wrapped object to stack additional runtime behaviors dynamically (e.g., \`Encrypt(Compress(FileSink))\`).
3. **Proxy (Access Control & Lifecycle):** Implements the *same* interface to act as a gatekeeper—enforcing permissions, caching expensive reads, or delaying object creation (\`AdminStorageProxy\`, \`LazyImageProxy\`).`,
      tenMark: `**1. Common Thread & Core Difference:**
Adapter, Decorator, and Proxy all wrap an inner object using composition, yet solve three distinct structural problems.

**2. Deep Comparison:**
- **Adapter:** Solves *interface mismatch*. Wrapped interface != Exposed interface. Used retroactively for external libraries or legacy systems.
- **Decorator:** Solves *combinatorial runtime extension*. Wrapped interface == Exposed interface. Stackable layers wrap core behavior cleanly without \`2^N\` subclasses.
- **Proxy:** Solves *controlled access, caching, or lazy instantiation*. Wrapped interface == Exposed interface. Often hides whether the real heavy object even exists yet.

**3. Shared Domain Demonstration:**
Wrap \`LegacyFtpClient\` in \`FtpAdapter\`, stack \`EncryptDecorator\` for AES encryption, and expose through \`AdminStorageProxy\` so unauthorized saves fail cleanly.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Adapter changes the interface (compatibility); Decorator keeps the same interface and stacks extra behaviors; Proxy keeps the same interface and guards/caches/lazy-loads access.",
      keyDefinitions: [
        { term: "Adapter", definition: "Translates incompatible interface A into expected interface B." },
        { term: "Decorator", definition: "Same-interface wrapper stacking dynamic responsibilities cleanly." },
        { term: "Proxy", definition: "Same-interface surrogate controlling access, caching, logging, or lazy initialization." }
      ],
      keyPoints: [
        "Only Adapter changes the outer interface signature.",
        "Decorator is built for dynamic stacking; Proxy guards or manages lifecycle."
      ],
      keyDifferences: [
        "Intent test: Fix mismatch -> Adapter; Stack feature -> Decorator; Guard/Cache/Defer -> Proxy."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides",
        note: "Chapter 4: Discussion comparing Structural wrappers (Adapter, Decorator, Proxy)."
      }
    ]
  },

  relatedTopics: ["unit-2-3", "unit-2-1", "unit-2-5", "unit-2-7"]
};

export default unit26;
