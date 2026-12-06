const unit22 = {
  id: "unit-2-2",
  unitId: "unit-2",
  title: "Creational Design Patterns",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["creational", "singleton", "factory method", "abstract factory", "builder"],
  syllabusAlignment: [
    "Creational design patterns",
    "Singleton, Factory Method, Abstract Factory, Builder"
  ],

  sections: {
    introduction: {
      summary:
        "In small programs, writing `new MySQLConnection()` or passing 9 parameters into `new Order(...)` feels harmless. In real systems, scattered `new` calls and giant constructors turn into maintenance nightmares: you cannot swap databases without editing 40 files, you accidentally spawn 12 conflicting configuration objects, or you pass `true, false, null` in the wrong order.\n\n**Creational Design Patterns** take control over *how and when objects are created*, hiding messy construction details behind clean factories, builders, and controlled instance managers.",
      learningObjectives: [
        "Implement thread-safe **Singleton** (Meyer's singleton in C++ / thread lock in Python) and understand why global singletons must be used sparingly.",
        "Apply **Factory Method** so subclasses decide which concrete product to instantiate without changing client code.",
        "Build **Abstract Factory** to guarantee matching families of related products (e.g., Dark vs Light UI kits or AWS vs GCP cloud drivers).",
        "Use **Builder** to construct complex objects with many optional attributes step by step."
      ]
    },

    prerequisites: [
      {
        topic: "SOLID Principles (OCP & DIP) & All 11 Patterns Overview (unit-2-0, unit-2-1)",
        reason: "Creational patterns directly apply Dependency Inversion by keeping callers dependent on interfaces while factories construct concrete types."
      }
    ],

    whyNeeded: {
      problem:
        "Three classic creation bugs hit growing codebases: (1) creating expensive objects like DB pools or AppConfig repeatedly causes conflicting configs or exhausted sockets, (2) scattering `if (type == \"UPI\") ... else if (type == \"CARD\") ...` inside every controller violates OCP, and (3) constructors like `UserProfile(\"A\", \"\", 25, true, false, \"India\", null)` become unreadable and error-prone.",
      solution:
        "Creational patterns isolate instantiation cleanly: **Singleton** ensures 1 shared instance, **Factory Method** & **Abstract Factory** centralize polymorphic `new`, and **Builder** gives a readable step-by-step Fluent API."
    },

    analogy: {
      title: "Four Ways to Acquire Things in Real Life",
      story:
        "- **Singleton = A Country's Central Bank:** Everyone shares one official Reserve Bank rather than each citizen printing money in their living room.\n- **Factory Method = A Vending Machine Slot:** You push \"Beverage\"; the specific machine model decides whether to drop a Soda Can or Water Bottle—you just receive a `Drink`.\n- **Abstract Factory = IKEA Room Collection Packages:** Choose the \"Minimalist Scandinavian Suite\" or \"Industrial Suite\", and the store guarantees the desk, chair, and lamp all match each other.\n- **Builder = Custom Subway Sandwich Counter:** You pick bread -> cheese -> veggies -> sauce step by step; no need to pass `\"Wheat\", null, true, false, true, \"Mayo\"` in a single cryptic shout!",
      mapping:
        "**One shared authority** = Singleton. **Polymorphic single-item creator** = Factory Method. **Matching furniture kit creator** = Abstract Factory. **Step-by-step custom assembly** = Builder."
    },

    simpleExplanation:
      "Each of the 4 Creational patterns solves one exact creation headache:\n\n1. **Singleton (\"Strictly 1 Instance\"):**\nPrivate constructor + static `getInstance()` method. In multi-threaded systems, initialization MUST be thread-safe (`static` local Meyer's Singleton in C++11+, or double-checked locking with `threading.Lock` in Python).\n\n2. **Factory Method (\"Delegate Single-Object Creation to Subclasses\"):**\nDefines an abstract method `createNotification()` or `createTransport()` inside a Creator base class. Subclasses (`RoadLogistics`, `SeaLogistics`) override it to return `Truck` or `Ship` implementing a shared `Transport` interface.\n\n3. **Abstract Factory (\"Create Families of Matching Objects\"):**\nInstead of creating just *one* product, an Abstract Factory declares multiple factory methods (`createButton()`, `createCheckbox()`) so `DarkUIFactory` never accidentally pairs a `DarkButton` with a `LightCheckbox`.\n\n4. **Builder (\"Readable Step-by-Step Construction\"):**\nSolves the **telescoping constructor** problem (6–12 optional parameters). A `Builder` collects optional settings via chainable methods (`.setTimeout(3000).enableRetries(3)`) and validates everything inside `.build()` before returning an immutable target object.",

    formalDefinition:
      "**Creational Design Patterns** abstract the instantiation process so a system remains independent of how its objects are created, composed, and represented—encompassing **Singleton**, **Factory Method**, **Abstract Factory**, and **Builder**.",

    howItWorks: [
      {
        step: "Step 1 — Centralize Singleton Initialization Safely",
        detail: "Hide constructors (`private` / `_instance`) and guarantee thread-safe one-time initialization (C++11 guarantees thread-safe static locals in Meyer's Singleton; Python uses `threading.Lock` double-checked locking)."
      },
      {
        step: "Step 2 — Extract `new` Behind Factory Method / Abstract Factory",
        detail: "Move concrete class construction out of business services into dedicated creator classes returning interfaces."
      },
      {
        step: "Step 3 — Enforce Multi-Product Consistency With Abstract Factory",
        detail: "Group matching products (`createButton` + `createCheckbox`, or `createPayment` + `createRefund`) behind one factory contract."
      },
      {
        step: "Step 4 — Replace Long Constructors With Builder + Validation",
        detail: "Have Builder store default/optional attributes fluently and validate invariants inside `.build()` before constructing the immutable final object."
      }
    ],

    diagrams: [
      {
        title: "Builder & Abstract Factory — Architecture Flow",
        caption: "Choosing between Singleton (1 shared instance), Factory Method (1 polymorphic product), Abstract Factory (matching family), and Builder (complex optional assembly).",
        walkthrough: "Follow the decision question from left to right: how many instances (1?), how many products (1 vs family?), or how complex are constructor fields (Builder?).",
        chart: `flowchart LR
    NEED{"What is your creation pain?"} -->|Need 1 shared global instance| S["Singleton\nprivate ctor + getInstance()"]
    NEED -->|Need 1 polymorphic product| FM["Factory Method\nsubclass overrides create()"]
    NEED -->|Need matching product family| AF["Abstract Factory\nButton + Checkbox kit"]
    NEED -->|Too many optional params| B["Builder\n.setHost().setPort().build()"]

    classDef q fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef p fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    class NEED q;
    class S,FM,AF,B p;`
      }
    ],

    practicalExample: {
      scenario:
        "Configuring an HTTP Client using **Builder Pattern** (handling optional headers, timeout, retries cleanly) paired with a thread-safe **Singleton** AppConfig.",
      walkthrough:
        "Notice how `HttpRequest` exposes a fluent `Builder` that validates the URL inside `.build()`, while `AppConfig::instance()` guarantees exactly one config object across threads.",
      multiLangExamples: [
        {
          title: "Thread-Safe Singleton + Fluent Builder (C / C++ / Python)",
          description: "Shows step-by-step Builder construction and thread-safe Singleton across C++ and Python, plus C struct-builder initialization.",
          languageNote:
            "C++11 guarantees static local initialization inside `getInstance()` is thread-safe; Python uses explicit `threading.Lock` double-checked locking.",
          languages: {
            c: {
              title: "builder_singleton.c — Static Config Singleton & Fluent Config Builder",
              code: `#include <stdio.h>
#include <string.h>

typedef struct {
  const char* url;
  int timeout_ms;
  int retries;
} HttpRequest;

// C Builder Pattern using designated struct helper + builder functions
typedef HttpRequest HttpRequestBuilder;

HttpRequestBuilder request_builder(const char* url) {
  HttpRequestBuilder b = { url, 3000, 1 }; // safe defaults
  return b;
}
HttpRequestBuilder with_timeout(HttpRequestBuilder b, int ms) { b.timeout_ms = ms; return b; }
HttpRequestBuilder with_retries(HttpRequestBuilder b, int r)  { b.retries = r; return b; }

// Meyer-style Singleton equivalent in single-init C
typedef struct { const char* env; } AppConfig;
const AppConfig* get_app_config(void) {
  static const AppConfig instance = { "PRODUCTION" };
  return &instance;
}`,
              explanation: "In C, defaults + chainable helper functions give safe Builder construction, while `static const` inside `get_app_config()` guarantees one read-only instance.",
              keyLines: [
                "`request_builder(url)` sets safe defaults so callers never pass partial garbage.",
                "`static const AppConfig instance` creates one shared config address."
              ]
            },
            cpp: {
              title: "creational_patterns.cpp — Meyer's Singleton + Fluent Builder",
              code: `#include <iostream>
#include <stdexcept>
#include <string>

// 1. Thread-safe Meyer's Singleton (C++11 guarantees thread safety)
class AppConfig {
  std::string env = "production";
  AppConfig() = default;
public:
  AppConfig(const AppConfig&) = delete;
  AppConfig& operator=(const AppConfig&) = delete;
  static AppConfig& instance() {
    static AppConfig cfg;
    return cfg;
  }
  const std::string& environment() const { return env; }
};

// 2. Fluent Builder for immutable HttpRequest
class HttpRequest {
public:
  const std::string url;
  const int timeoutMs;
  const int retries;

  class Builder {
    std::string url_;
    int timeoutMs_ = 3000;
    int retries_ = 1;
  public:
    explicit Builder(std::string url) : url_(std::move(url)) {}
    Builder& timeout(int ms) { timeoutMs_ = ms; return *this; }
    Builder& retries(int r)  { retries_ = r;   return *this; }
    HttpRequest build() const {
      if (url_.empty()) throw std::invalid_argument("URL required");
      return HttpRequest(url_, timeoutMs_, retries_);
    }
  };
private:
  HttpRequest(std::string u, int t, int r) : url(std::move(u)), timeoutMs(t), retries(r) {}
};`,
              explanation: "Deleting copy constructor/assignment protects `AppConfig` Singleton, and `HttpRequest::Builder` guarantees validation inside `.build()`.",
              keyLines: [
                "`AppConfig(const AppConfig&) = delete;` stops accidental cloning of Singleton.",
                "`HttpRequest::Builder` keeps constructor private and validates `url_` inside `build()`."
              ]
            },
            python: {
              title: "creational_patterns.py — Locked Singleton + Fluent Builder",
              code: `import threading


class AppConfig:
    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        if cls._instance is None:  # Fast path without lock
            with cls._lock:
                if cls._instance is None:  # Double-checked locking
                    cls._instance = super().__new__(cls)
                    cls._instance.env = "production"
        return cls._instance


class HttpRequest:
    def __init__(self, url: str, timeout_ms: int, retries: int):
        self.url = url
        self.timeout_ms = timeout_ms
        self.retries = retries


class HttpRequestBuilder:
    def __init__(self, url: str):
        self._url = url
        self._timeout_ms = 3000
        self._retries = 1

    def timeout(self, ms: int) -> "HttpRequestBuilder":
        self._timeout_ms = ms
        return self

    def retries(self, count: int) -> "HttpRequestBuilder":
        self._retries = count
        return self

    def build(self) -> HttpRequest:
        if not self._url:
            raise ValueError("URL cannot be empty")
        return HttpRequest(self._url, self._timeout_ms, self._retries)`,
              explanation: "Python uses double-checked locking inside `__new__` for Singleton and returns `self` from `HttpRequestBuilder` methods for crisp method chaining.",
              keyLines: [
                "`with cls._lock:` prevents two threads racing to initialize `AppConfig`.",
                "`return self` enables `.timeout(5000).retries(3).build()` chaining."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Builder Pattern vs Telescoping Constructor Anti-Pattern",
        problem: "Passing 7 boolean/numeric parameters into one giant constructor causes silent bugs when two parameters get swapped (e.g., swapping `retries` and `timeoutMs`).",
        languageNote: "Compare an unreadable positional constructor call with a self-documenting Fluent Builder.",
        languages: {
          cpp: {
            badTitle: "Cryptic 6-Arg Constructor",
            badCode: `// What do 3000, 3, true, false even mean here?!
HttpRequest req("https://api.shop.io", 3000, 3, true, false);`,
            whyBad: "Swapping two adjacent integers or booleans compiles silently and corrupts behavior in production.",
            goodTitle: "Self-Documenting Fluent Builder",
            goodCode: `HttpRequest req = HttpRequest::Builder("https://api.shop.io")
    .timeout(3000)
    .retries(3)
    .build();`,
            whyGood: "Every optional setting is named explicitly, required params go in Builder constructor, and defaults handle everything else.",
            keyLines: [
              "Eliminates silent boolean/integer positional swaps."
            ]
          },
          python: {
            badTitle: "Long Positional Constructor Call",
            badCode: `req = HttpRequest("https://api.shop.io", 3000, 3, True, False)`,
            whyBad: "Impossible to verify correctness at call site without opening class definition.",
            goodTitle: "Fluent Builder Call",
            goodCode: `req = (
    HttpRequestBuilder("https://api.shop.io")
    .timeout(3000)
    .retries(3)
    .build()
)`,
            whyGood: "Readable, validated inside `.build()`, and produces a clean immutable request.",
            keyLines: [
              "Validates required invariants before returning `HttpRequest`."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Database Connection Pools & Loggers (Singleton)",
        description: "Pools manage finite TCP sockets cleanly when shared centrally rather than recreated per HTTP handler."
      },
      {
        context: "SQL Query Builders & HTTP Clients (Builder)",
        description: "`StringBuilder`, Java `HttpRequest.newBuilder()`, and ORM query builders use Builder for safe multi-step construction."
      }
    ],

    advantages: [
      "Decouples business code from concrete class names (`new` stays inside factories).",
      "Eliminates invalid partially-constructed states via `.build()` validation.",
      "Guarantees consistent product families via Abstract Factory."
    ],

    limitations: [
      "**Singleton acts like hidden global state:** Makes parallel unit testing painful unless injected via Dependency Injection.",
      "**Abstract Factory rigidity:** Adding a brand-new product (`createSlider()`) requires updating the base Abstract Factory and every concrete factory."
    ],

    tradeOffs: [
      "**Singleton vs Dependency Injection Container:** Classic `getInstance()` couples callers statically; DI containers give Singleton *scope* while still allowing mock injection in tests."
    ],

    comparisons: [
      {
        title: "Comparing All Four Creational Design Patterns",
        headers: ["Pattern", "Creates What?", "Primary Mechanism", "Best Use Case"],
        rows: [
          ["Singleton", "Strictly 1 shared instance", "Private constructor + static accessor", "Logger, Config, Thread/DB Pool"],
          ["Factory Method", "1 product from a hierarchy", "Subclass overrides `createProduct()`", "Logistics (`Truck` vs `Ship`), Notifications"],
          ["Abstract Factory", "Multiple matching products (family)", "Interface with `createA()` + `createB()`", "Cross-platform UI themes, Multi-cloud SDKs"],
          ["Builder", "1 complex object step-by-step", "Fluent setter chain + `.build()`", "`HttpRequest`, `PizzaOrder`, `QueryBuilder`"]
        ]
      }
    ],

    commonMistakes: [
      "Writing naive Singleton without locking (`if (!instance) instance = new Singleton();`)—two concurrent threads can both pass the check and create TWO instances!",
      "Forgetting `= delete` on C++ copy constructor & assignment operator in Singleton.",
      "Confusing **Builder** (builds *one* complex object step-by-step) with **Abstract Factory** (creates *families* of distinct objects immediately)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why is naive Singleton broken in multi-threaded applications, and how do you fix it?",
        hint: "Race condition between checking `instance == null` and allocating it; fix with double-checked locking or Meyer's static local."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the Builder Design Pattern and show how it solves the telescoping constructor problem.",
        hint: "Use `HttpRequest` or `Computer` with required vs optional attributes and `.build()` validation."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare all four Creational Design Patterns (Singleton, Factory Method, Abstract Factory, Builder) with intent, structure, real-world scenarios, and limitations.",
        hint: "Give a clear side-by-side comparison table plus code or UML sketches for at least Singleton + Builder + Factory."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What problem does the Builder Pattern solve?",
          answer:
            "**Builder** eliminates unreadable telescoping constructors with many optional parameters by constructing complex objects cleanly step-by-step before validating and returning them via `.build()`."
        },
        {
          question: "How do you prevent Singleton cloning in C++?",
          answer:
            "Make the constructor `private` AND delete the copy constructor and copy assignment operator (`Singleton(const Singleton&) = delete;`)."
        }
      ],
      fiveMark: `**Builder Pattern Explained:**
- **Problem:** Complex objects with many optional attributes (\`timeout\`, \`retries\`, \`headers\`, \`tls\`) force messy constructors with 8+ parameters where callers swap booleans or integers silently.
- **Solution:** Move construction into a dedicated \`Builder\` class storing defaults, returning \`this/self\` from each setter method, and validating invariants inside \`.build()\`.
- **Example:** \`HttpRequest::Builder("https://api.example.com").timeout(3000).retries(2).build()\`.
- **Benefits:** Immutable final object, named readable fields, centralized validation.`,
      tenMark: `**1. Purpose of Creational Patterns:**
Creational patterns decouple client logic from direct \`new\` instantiation.

**2. The Four Patterns:**
1. **Singleton:** Ensures strictly 1 instance via private constructor + static thread-safe \`getInstance()\` (Meyer's static local or double-checked locking). Limitation: complicates unit tests due to global state.
2. **Factory Method:** Creator class defines \`createProduct()\` overridden by subclasses (\`RoadLogistics -> Truck\`, \`SeaLogistics -> Ship\`). Applies OCP cleanly.
3. **Abstract Factory:** Interface creates matching families (\`GUIFactory -> createButton() + createCheckbox()\`), guaranteeing UI/driver compatibility across variants.
4. **Builder:** Separates construction of complex objects from representation via fluent setters and \`.build()\` validation.

**3. Comparison Summary:**
Singleton controls *count* (1); Factory Method varies *one type*; Abstract Factory varies *matched families*; Builder handles *multi-step optional complexity*.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Singleton = 1 thread-safe instance; Factory Method = subclass picks 1 product; Abstract Factory = creates matching product family; Builder = step-by-step optional construction ending in `.build()`.",
      keyDefinitions: [
        { term: "Singleton", definition: "Restricts class to a single shared instance with thread-safe lazy/eager access." },
        { term: "Factory Method", definition: "Virtual creator method overridden by subclasses to choose concrete product." },
        { term: "Abstract Factory", definition: "Factory interface producing families of related products without concrete coupling." },
        { term: "Builder", definition: "Fluent step-by-step builder creating validated complex objects cleanly." }
      ],
      keyPoints: [
        "Use C++11 static local (Meyer's) or double-checked lock for thread-safe Singleton.",
        "Always check whether DI scope makes Singleton unnecessary in modern apps."
      ],
      keyDifferences: [
        "Factory Method (1 method, 1 product) vs Abstract Factory (multiple methods, matching family).",
        "Builder (multi-step assembly of 1 object) vs Abstract Factory (immediate creation of related objects)."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides (Addison-Wesley)",
        note: "Canonical Creational pattern catalog: Singleton, Factory Method, Abstract Factory, Builder."
      }
    ]
  },

  relatedTopics: ["unit-2-1", "unit-2-5", "unit-2-0", "unit-2-9"]
};

export default unit22;
