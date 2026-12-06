const unit23 = {
  id: "unit-2-3",
  unitId: "unit-2",
  title: "Structural Design Patterns",
  difficulty: "Intermediate",
  estimatedMinutes: 40,
  keywords: ["structural", "adapter", "decorator", "proxy", "bridge", "composition"],
  syllabusAlignment: [
    "Structural design patterns",
    "Adapter, Decorator, Proxy, Bridge"
  ],

  sections: {
    introduction: {
      summary:
        "Even cleanly created objects fail if they cannot snap together flexibly. Sometimes a third-party gateway has the wrong method signatures (**Adapter**), sometimes you need to layer compression + encryption onto data without writing 16 subclasses (**Decorator**), sometimes you must intercept calls for caching or auth checks (**Proxy**), and sometimes two independent hierarchies threaten to explode into `M × N` subclasses (**Bridge**).\n\n**Structural Design Patterns** use **composition (`HAS-A`) and interfaces** to assemble classes and objects into larger, adaptable architectures.",
      learningObjectives: [
        "Explain all 4 Structural patterns in the syllabus: **Adapter, Decorator, Proxy, and Bridge**.",
        "Master the **Bridge Pattern** thoroughly—understanding Abstraction vs Implementation, why naive inheritance explodes `M × N`, and how Bridge turns it into `M + N`.",
        "Build runtime wrapping stacks using **Decorator** and access/cache gates using **Proxy**.",
        "Identify immediately whether a structural design problem calls for Adapter, Decorator, Proxy, or Bridge."
      ]
    },

    prerequisites: [
      {
        topic: "Inheritance vs Composition & All 11 Design Patterns (unit-1-1, unit-2-1)",
        reason: "Every Structural pattern showcases why 'favor object composition over class inheritance' prevents rigid hierarchies."
      }
    ],

    whyNeeded: {
      problem:
        "Inheritance compiles relationships statically. If you inherit to add compression, and inherit again for encryption, you need `CompressedEncryptedStream` and `EncryptedCompressedStream` (**Decorator** problem). Worse, if 4 Shapes (`Circle`, `Square`, `Triangle`, `Hexagon`) each support 3 Renderers (`Vector`, `Raster`, `WebGPU`), pure inheritance requires `4 × 3 = 12` classes (**Bridge** problem)!",
      solution:
        "Structural patterns replace rigid static inheritance with runtime **object composition**: wrapping objects (`Adapter`, `Decorator`, `Proxy`) or connecting two independent hierarchies through an interface (`Bridge`)."
    },

    analogy: {
      title: "Four Everyday Structural Connectors",
      story:
        "- **Adapter = Travel Power Plug Converter:** Your Indian 3-pin laptop charger does not fit a European 2-pin socket. An adapter converts the *shape/interface* without changing electricity.\n- **Decorator = Putting On Winter Layers:** T-shirt -> Hoodie -> Waterproof Jacket. Each layer wraps you dynamically and adds warmth/protection without changing your underlying identity.\n- **Proxy = A Celebrity's Security Guard / Receptionist:** Has the *same contact channel*, screens visitors (Auth Proxy), handles frequent FAQ answers directly (Caching Proxy), and only wakes the VIP when needed (Lazy Proxy).\n- **Bridge = Universal Remote Controls & TVs/Projectors:** You do not buy a *Sony-BasicRemote*, *Sony-VoiceRemote*, *Samsung-BasicRemote*, *Samsung-VoiceRemote*. Instead, every `Remote` (*Abstraction*) holds a universal infrared signal link (`HAS-A`) to any `Device` (*Implementation*)!",
      mapping:
        "**Fixes mismatched sockets** = Adapter. **Stacks runtime layers** = Decorator. **Guards/caches the door** = Proxy. **Connects Remote hierarchy to Device hierarchy (`M + N`)** = Bridge."
    },

    simpleExplanation:
      "Let's examine all **four** Structural patterns clearly, with extra depth on **Bridge**:\n\n### 1. Adapter (\"Convert Interface A -> Interface B\")\n- **What it is:** A wrapper implementing your app's `Target` interface while holding an incompatible `Adaptee` inside.\n- **How it works:** Client calls `gateway.pay(amount)` -> Adapter translates parameters (`amount * 100` paise, formats XML/JSON) and calls `legacyRazorpay.makeTxn(...)`.\n\n### 2. Decorator (\"Dynamic Behavior Stacking\")\n- **What it is:** Wrapper and wrapped object implement the **exact same interface** (`DataSource`). Each decorator adds extra logic *before or after* delegating to `wrapped.write(data)`.\n- **Why introduced:** Adding 3 optional features (Compression, Encryption, Audit Logging) via inheritance needs `2^3` subclasses; Decorator needs only 3 small wrapper classes stacked cleanly in any order!\n\n### 3. Proxy (\"Surrogate Gatekeeper\")\n- **What it is:** Stands in front of a real heavy/sensitive service using the **same interface**, deciding *whether*, *when*, or *from cache* to forward the call.\n- **Types:** Protection Proxy (role/JWT check), Virtual Proxy (lazy load 4K image only when rendered), Caching Proxy (return cached video metadata without DB hit).\n\n### 4. Bridge (\"Decouple Abstraction From Implementation — Thorough Deep Dive!\")\n- **What exactly is it?** Bridge separates two orthogonal dimensions of a class into **two separate inheritance hierarchies** linked by a single composition pointer (`HAS-A`).\n- **Dimension 1 — Abstraction:** High-level control/domain concepts (e.g., `RemoteControl` -> `BasicRemote`, `VoiceRemote`; OR `Shape` -> `Circle`, `Rectangle`).\n- **Dimension 2 — Implementation (Implementor):** Low-level platform/backend mechanism (e.g., `Device` -> `TV`, `Soundbar`; OR `Renderer` -> `VectorRenderer`, `RasterRenderer`).\n- **How it works step by step:** `RemoteControl` does NOT contain hardware code; it holds `protected Device device`. When `VoiceRemote.mute()` runs, it parses voice and delegates `device.setVolume(0)` through the bridge! Both `Remote` and `Device` can gain subclasses independently with **zero multiplicative explosion**.",

    formalDefinition:
      "**Structural Design Patterns** explain how to assemble objects and classes into larger structures while keeping these structures flexible and efficient. The syllabus covers **Adapter** (interface conversion), **Decorator** (dynamic responsibility extension), **Proxy** (access control/surrogate), and **Bridge** (decoupling an abstraction from its implementation so the two vary independently).",

    howItWorks: [
      {
        step: "Step 1 — Use Adapter When Integrating External/Legacy Code",
        detail: "Define the target interface your core code expects, create an `Adapter` class implementing it, and wrap the legacy third-party class inside."
      },
      {
        step: "Step 2 — Use Decorator for Combinatorial Runtime Add-Ons",
        detail: "Define a shared `Component` interface, make base components and `BaseDecorator` implement it, and wrap decorators recursively (`new Compression(new Encryption(fileStore))`)."
      },
      {
        step: "Step 3 — Use Proxy for Access Control, Lazy Init, or Caching",
        detail: "Implement the same `Service` interface as `RealService`, enforce permission checks or cache lookup inside Proxy, and delegate only on cache miss / authorized call."
      },
      {
        step: "Step 4 — Use Bridge Upfront When Two Independent Axes Exist",
        detail: "Identify the *Abstraction* axis (e.g., `RemoteControl`) and the *Implementation* axis (e.g., `Device`), give `Abstraction` a protected reference to `Device`, and let each hierarchy extend independently (`M + N` classes instead of `M × N`)."
      }
    ],

    diagrams: [
      {
        title: "Bridge Pattern In Depth — Remote (Abstraction) × Device (Implementation)",
        caption: "Decoupling Remote controls from Audio/Video devices eliminates M × N subclasses like VoiceTVRemote, VoiceRadioRemote, TouchTVRemote.",
        walkthrough: "Look at the diamond link (`o--`): `RemoteControl` stores a `Device` bridge pointer. `VoiceRemote` and `BasicRemote` delegate directly to `Device` primitives (`setVolume`), working seamlessly on both `TV` and `Radio`!",
        chart: `classDiagram
    class RemoteControl {
      #Device device
      +togglePower() void
      +volumeUp() void
    }
    class VoiceRemote {
      +voiceCommand(string cmd) void
    }
    class BasicRemote {
      +quickMute() void
    }
    class Device {
      <<interface>>
      +isEnabled() bool
      +enable() void
      +disable() void
      +setVolume(int pct) void
    }
    class TV {
      -int volume
      +enable() void
      +setVolume(int pct) void
    }
    class Radio {
      -int volume
      +enable() void
      +setVolume(int pct) void
    }

    RemoteControl <|-- BasicRemote
    RemoteControl <|-- VoiceRemote
    RemoteControl o-- Device : Bridge (HAS-A)
    Device <|.. TV
    Device <|.. Radio`
      },
      {
        title: "Decorator & Proxy Request Pipeline (Same-Interface Wrapping)",
        caption: "Both Proxy and Decorator share the exact same interface as the underlying RealService, forming a clean runtime pipeline.",
        walkthrough: "Client talks to `DataSink` without knowing it passes through an Auth Proxy check and two runtime Decorators (Compression + Encryption) before reaching `DiskStorage`.",
        chart: `flowchart TD
    subgraph ROW1["Request Intercept & Security"]
      direction LR
      C["Client\nwrite(data)"] --> P["1. AuthProxy\nChecks Role / Token"]
    end
    subgraph ROW2["Runtime Transform Layers -> Sink"]
      direction LR
      E["2. EncryptDecorator\nAES Cipher"] --> Z["3. CompressDecorator\nGzip Bytes"] --> R["4. DiskStorage\nPersists Bytes"]
    end
    P --> E

    classDef c fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef w fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef r fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class C c;
    class P,E,Z w;
    class R r;`
      }
    ],

    practicalExample: {
      scenario:
        "Complete working implementations of **Bridge Pattern** (Universal `RemoteControl` + `TV`/`Radio`) and **Decorator Pattern** (stackable `EncryptionDecorator` + `CompressionDecorator` around `FileDataSink`) in C++ and Python.",
      walkthrough:
        "Pay close attention to the difference: in **Bridge**, `RemoteControl` has a *different* higher-level API (`mute()`, `voiceCommand()`) talking across to `Device` (`setVolume()`); in **Decorator**, wrapper and target implement the *same* `write()` method and stack dynamically.",
      multiLangExamples: [
        {
          title: "Bridge Pattern (Remote × Device) + Decorator Stack (C++ / Python)",
          description: "Compare Bridge's cross-hierarchy delegation with Decorator's runtime layer wrapping side by side.",
          languageNote:
            "In C, Bridge holds a `DeviceVTable*` pointer inside a `Remote` struct; C++ and Python express the interface contracts directly with virtual classes / ABC.",
          languages: {
            cpp: {
              title: "bridge_and_decorator.cpp — Clean Structural Patterns",
              code: `#include <iostream>
#include <memory>
#include <string>

// ===== 1. BRIDGE PATTERN =====
// Implementor interface
class Device {
public:
  virtual ~Device() = default;
  virtual void setVolume(int v) = 0;
  virtual std::string name() const = 0;
};

class TV : public Device {
public:
  void setVolume(int v) override { std::cout << "TV volume -> " << v << "\\n"; }
  std::string name() const override { return "SmartTV"; }
};

class Radio : public Device {
public:
  void setVolume(int v) override { std::cout << "Radio volume -> " << v << "\\n"; }
  std::string name() const override { return "FM Radio"; }
};

// Abstraction holding the Bridge pointer to Device
class RemoteControl {
protected:
  std::shared_ptr<Device> device;
public:
  explicit RemoteControl(std::shared_ptr<Device> d) : device(std::move(d)) {}
  virtual ~RemoteControl() = default;
  virtual void mute() { device->setVolume(0); }
};

class VoiceRemote : public RemoteControl {
public:
  using RemoteControl::RemoteControl;
  void voiceBoost() {
    std::cout << "[Voice on " << device->name() << "] Boosting volume\\n";
    device->setVolume(80);
  }
};

// ===== 2. DECORATOR PATTERN =====
class DataSink {
public:
  virtual ~DataSink() = default;
  virtual void write(const std::string& data) = 0;
};

class FileSink : public DataSink {
public:
  void write(const std::string& data) override { std::cout << "DISK: " << data << "\\n"; }
};

class SinkDecorator : public DataSink {
protected:
  std::shared_ptr<DataSink> wrapped;
public:
  explicit SinkDecorator(std::shared_ptr<DataSink> s) : wrapped(std::move(s)) {}
};

class EncryptDecorator : public SinkDecorator {
public:
  using SinkDecorator::SinkDecorator;
  void write(const std::string& data) override {
    wrapped->write("ENC(" + data + ")");
  }
};`,
              explanation: "`RemoteControl` decouples remote features from hardware (`TV`/`Radio`) via Bridge, while `EncryptDecorator` wraps any `DataSink` transparently at runtime.",
              keyLines: [
                "Bridge: `VoiceRemote(make_shared<TV>())` works identically on `Radio` without extra subclasses.",
                "Decorator: `EncryptDecorator` shares `DataSink` base interface with `FileSink`."
              ]
            },
            python: {
              title: "bridge_and_decorator.py — Bridge + Decorator in Python",
              code: `from abc import ABC, abstractmethod


# ===== 1. BRIDGE PATTERN =====
class Device(ABC):
    @abstractmethod
    def set_volume(self, pct: int) -> None:
        pass


class TV(Device):
    def set_volume(self, pct: int) -> None:
        print(f"TV volume -> {pct}%")


class Radio(Device):
    def set_volume(self, pct: int) -> None:
        print(f"Radio volume -> {pct}%")


class RemoteControl:
    def __init__(self, device: Device):
        self._device = device  # Bridge link

    def mute(self) -> None:
        self._device.set_volume(0)


class VoiceRemote(RemoteControl):
    def voice_party_mode(self) -> None:
        self._device.set_volume(85)


# ===== 2. DECORATOR PATTERN =====
class DataSink(ABC):
    @abstractmethod
    def write(self, data: str) -> None:
        pass


class FileSink(DataSink):
    def write(self, data: str) -> None:
        print(f"DISK: {data}")


class EncryptDecorator(DataSink):
    def __init__(self, wrapped: DataSink):
        self._wrapped = wrapped

    def write(self, data: str) -> None:
        self._wrapped.write(f"ENC({data})")


remote = VoiceRemote(TV())
remote.voice_party_mode()  # Bridge works on Radio too!

sink = EncryptDecorator(FileSink())
sink.write("user-secret")`,
              explanation: "In Python, both Bridge and Decorator rely cleanly on passing an interface object via `__init__`; the difference is intent and whether caller & target share the same interface.",
              keyLines: [
                "`RemoteControl._device` bridges two separate hierarchies (`Remote` vs `Device`).",
                "`EncryptDecorator._wrapped` wraps a `DataSink` inside another `DataSink`."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Bridge vs Subclass Explosion & Decorator vs Static Combinatorial Subclasses",
        problem: "Hardcoding renderer combinations (`VectorCircle`, `RasterCircle`, `VectorSquare`, `RasterSquare`) creates M × N tight coupling.",
        languageNote: "See how injecting a `Renderer` implementor eliminates duplicate shape-renderer combinations.",
        languages: {
          cpp: {
            badTitle: "M × N Coupled Shape Subclasses",
            badCode: `class VectorCircle { void draw() {} };
class RasterCircle { void draw() {} };
class VectorSquare { void draw() {} };
class RasterSquare { void draw() {} };
// Adding Triangle + WebGPU forces 5 more classes!`,
            whyBad: "Adding either a new shape or a new GPU backend breaks across multiple existing classes.",
            goodTitle: "Bridge: Shape HAS-A Renderer",
            goodCode: `class Renderer { public: virtual void renderCircle(double r) = 0; };
class Shape {
protected:
  Renderer& renderer;
public:
  explicit Shape(Renderer& r) : renderer(r) {}
  virtual void draw() = 0;
};`,
            whyGood: "Shape defines geometry; Renderer defines pixels vs vectors. Adding `WebGPURenderer` adds just 1 class.",
            keyLines: [
              "`Renderer& renderer` turns `M × N` growth into `M + N`."
            ]
          },
          python: {
            badTitle: "Coupled Combinations",
            badCode: `class VectorCircle: pass
class RasterCircle: pass
class VectorSquare: pass
class RasterSquare: pass`,
            whyBad: "Every new backend multiplies class count.",
            goodTitle: "Bridge Shape -> Renderer",
            goodCode: `class Shape:
    def __init__(self, renderer):
        self.renderer = renderer  # Bridge`,
            whyGood: "Clean separation between domain shapes and low-level drawing backends.",
            keyLines: [
              "Geometry and graphics backend change independently."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Cross-Platform Drivers & Cloud SDKs (Bridge)",
        description: "GUI frameworks (`Window` abstraction -> Windows/macOS/Wayland driver) and payment engines (`OrderCheckout` -> Stripe/Razorpay drivers) use Bridge cleanly."
      },
      {
        context: "HTTP Middleware, Rate Limiters & ORMs (Decorator & Proxy)",
        description: "Express/FastAPI middleware stacks are **Decorators**; Hibernate lazy-loading entities & Nginx caching/auth gates are **Proxies**."
      }
    ],

    advantages: [
      "Replaces brittle inheritance trees with flexible composition.",
      "Bridge guarantees independent extensibility on two orthogonal axes (`M + N`).",
      "Decorator enables dynamic runtime feature combinations without altering core objects."
    ],

    limitations: [
      "Deep Decorator/Proxy chains can make stack traces and debugging harder to follow.",
      "Bridge adds an extra interface layer—avoid it if you only ever expect 1 implementation."
    ],

    tradeOffs: [
      "**Bridge vs Adapter Timing:** Bridge is designed *upfront* when planning two independent hierarchies; Adapter is applied *retroactively* when integrating existing incompatible code."
    ],

    comparisons: [
      {
        title: "All Four Structural Patterns Side-by-Side",
        headers: ["Pattern", "Same Interface as Target?", "What Problem It Solves", "Classic Real Example"],
        rows: [
          ["Adapter", "No — converts A -> B", "Two existing classes have incompatible interfaces", "Legacy XML Gateway -> Modern `PaymentGateway`"],
          ["Decorator", "Yes — wraps & adds features", "Dynamically stack optional features without subclass explosion", "`Buffered(Gzip(FileStream))`"],
          ["Proxy", "Yes — guards/controls access", "Enforce auth, lazy load, logging, or caching transparently", "`AuthProxy`, `CachingImageProxy`"],
          ["Bridge", "No — splits two hierarchies", "Prevent `M × N` subclasses when 2 dimensions vary independently", "`RemoteControl` -> `Device`, `Shape` -> `Renderer`"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking **Bridge** and **Adapter** are identical—Adapter wraps an incompatible *existing* class afterward; Bridge separates two entire *extensible hierarchies* upfront.",
      "Thinking a **Decorator** and **Proxy** have different structure—structurally both wrap the same interface, but Decorator *adds behavior* while Proxy *controls access/lifecycle*.",
      "Forgetting to forward calls inside a BaseDecorator (`wrapped->operation()`)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "State the core difference between the Bridge Pattern and the Adapter Pattern.",
        hint: "Bridge separates Abstraction and Implementation upfront so two hierarchies vary independently; Adapter retrofits two incompatible existing interfaces."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Design",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a Remote Control + Smart Device system using the Bridge Pattern, including a UML Class Diagram.",
        hint: "Show `RemoteControl` (`BasicRemote`, `VoiceRemote`) linked via `o--` to `Device` (`TV`, `Radio`)."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain all four Structural Design Patterns (Adapter, Decorator, Proxy, Bridge) with intuition, UML structure, concrete code/scenarios, and a comparison table.",
        hint: "Highlight how composition replaces inheritance in each, focusing carefully on Bridge's M × N -> M + N payoff."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "When should you use the Bridge Pattern?",
          answer:
            "Use **Bridge** when a class varies along two independent dimensions (e.g., `Shape × Renderer` or `Remote × Device`) and you want to extend both hierarchies independently without `M × N` subclasses."
        },
        {
          question: "Differentiate Decorator and Proxy briefly.",
          answer:
            "**Decorator** dynamically wraps an object to add extra behaviors/responsibilities, whereas **Proxy** controls access, caching, security checks, or lazy initialization of the wrapped object."
        }
      ],
      fiveMark: `**Bridge Design Pattern — Complete Breakdown:**
- **Problem:** When two dimensions vary independently—e.g., \`3\` Notification types (\`Urgent\`, \`OTP\`, \`Promo\`) and \`4\` Channels (\`Email\`, \`SMS\`, \`Push\`, \`WhatsApp\`)—inheritance demands \`3 × 4 = 12\` rigid subclasses.
- **Structure:**
  1. **Abstraction (\`Notification\`):** Defines high-level interface and stores a reference to \`MessageChannel\`.
  2. **Refined Abstractions (\`UrgentAlert\`, \`OtpAlert\`):** Extend high-level behavior.
  3. **Implementor (\`MessageChannel\`):** Low-level interface (\`deliver(body)\`).
  4. **Concrete Implementors (\`EmailChannel\`, \`SmsChannel\`):** Platform-specific transport.
- **Benefit:** Subclasses scale linearly (\`3 + 4 = 7\`), and channels can even switch at runtime.`,
      tenMark: `**1. Role of Structural Patterns:**
Structural patterns compose interfaces and objects cleanly using composition over inheritance.

**2. Detailed Patterns:**
- **Adapter:** Converts incompatible legacy interface (\`OldXmlBank\`) into expected \`PaymentGateway\` interface.
- **Decorator:** Implements same interface as target to stack runtime behaviors (\`Encrypt(Compress(FileSink))\`) instead of \`2^N\` static subclasses.
- **Proxy:** Implements same interface as \`RealService\` to intercept requests for authentication, caching, logging, or lazy initialization.
- **Bridge (Deep Dive):** Splits Abstraction (\`RemoteControl\`) from Implementor (\`Device\`) via a composition bridge (\`Remote HAS-A Device\`). Eliminates \`M × N\` combinatorial subclasses so both hierarchies extend independently (\`M + N\`).

**3. Summary Comparison:**
Adapter fixes interface mismatch; Decorator stacks runtime layers; Proxy controls/caches access; Bridge decouples two varying dimensions cleanly.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Adapter converts A -> B; Decorator stacks runtime layers; Proxy controls/caches access with the same interface; Bridge decouples Abstraction (`HAS-A`) from Implementation to eliminate M × N subclass explosion.",
      keyDefinitions: [
        { term: "Bridge Pattern", definition: "Decouples Abstraction from Implementation via composition (`HAS-A`) so both evolve linearly (`M + N`)." },
        { term: "Adapter Pattern", definition: "Translates an incompatible interface into the contract expected by clients." },
        { term: "Decorator Pattern", definition: "Dynamically attaches extra behaviors to an object via recursive same-interface wrappers." },
        { term: "Proxy Pattern", definition: "Surrogate standing in front of a service to control auth, caching, or lazy creation." }
      ],
      keyPoints: [
        "Bridge = Abstraction (`Remote`/`Shape`) + Implementor (`Device`/`Renderer`).",
        "Decorator vs Inheritance: runtime stacking beats `2^N` static subclasses."
      ],
      keyDifferences: [
        "Bridge (designed upfront for 2 independent axes) vs Adapter (retrofitted for mismatched legacy code).",
        "Decorator (adds responsibilities) vs Proxy (controls/caches/defers access)."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides",
        note: "Chapter 4: Structural Patterns (Adapter, Bridge, Decorator, Proxy)."
      }
    ]
  },

  relatedTopics: ["unit-2-1", "unit-2-6", "unit-1-1", "unit-2-0"]
};

export default unit23;
