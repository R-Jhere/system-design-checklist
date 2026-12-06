const unit25 = {
  id: "unit-2-5",
  unitId: "unit-2",
  title: "Factory Method vs Abstract Factory",
  difficulty: "Intermediate",
  estimatedMinutes: 25,
  keywords: ["factory method", "abstract factory", "creational", "comparison", "product family"],
  syllabusAlignment: [
    "Creational design patterns comparison",
    "Factory Method vs Abstract Factory"
  ],

  sections: {
    introduction: {
      summary:
        "One of the most frequently tested 5-mark and 10-mark exam comparisons in Low-Level Design is **Factory Method vs Abstract Factory**. Beginners often assume Abstract Factory is just a bigger name for the same thing.\n\nIn reality, they operate at **two different scales**: **Factory Method** creates *one* product via subclass inheritance (`createTransport()`), whereas **Abstract Factory** creates **entire matching families** of related products (`createButton()` + `createCheckbox()`) via object composition!",
      learningObjectives: [
        "Pinpoint the exact structural and intent difference between Factory Method and Abstract Factory.",
        "Recognize when a problem needs a *single product* override (Factory Method) vs *guaranteed family compatibility* (Abstract Factory).",
        "Avoid the classic Light-Button-on-Dark-Background mismatch bug using Abstract Factory.",
        "Answer 2/5/10-mark comparison questions crisply with UML diagrams and code."
      ]
    },

    prerequisites: [
      {
        topic: "Creational Design Patterns (unit-2-2)",
        reason: "Familiarity with basic Factory and interface contracts helps isolate the exact structural jump between single factory methods and multi-product factories."
      }
    ],

    whyNeeded: {
      problem:
        "Imagine building a UI toolkit with `Button`, `Checkbox`, and `Modal` across Windows, macOS, and Linux—or an e-commerce checkout supporting India GST (`IndianTaxCalc` + `RazorpayGateway` + `InvoiceHindi`) vs US Sales Tax (`UsTaxCalc` + `StripeGateway`). Using separate single Factory Methods for Button and Checkbox separately makes it embarrassingly easy to render a **DarkButton** alongside a **LightCheckbox**!",
      solution:
        "**Factory Method** solves single-item polymorphism cleanly inside subclasses; **Abstract Factory** bundles an entire compatible product suite under one factory interface so mismatched combinations become impossible at compile time."
    },

    analogy: {
      title: "Custom Bakery Oven vs Complete Meal-Kit Subscription Box",
      story:
        "- **Factory Method = A Specialty Logistics Franchise Dispatch Door:** Both `RoadCourier` and `AirCourier` follow the exact same delivery workflow (`packParcel() -> dispatchVehicle() -> track()`), except each franchise subclass decides its *one* transport type (`Truck` vs `CargoPlane`).\n- **Abstract Factory = Japanese vs Italian Dinner Table Set:** You do not order a single dish—you ask an Abstract Table Factory for a complete compatible dining kit (`getMainPlate() + getDrinkCup() + getCutlery()`). Asking `JapaneseFactory` guarantees ceramic ramen bowl + sake cup + chopsticks, never a pasta fork mixed with a sake cup!",
      mapping:
        "**One virtual creation hook inside a shared workflow** = Factory Method. **One factory object dispensing a matched family of items** = Abstract Factory."
    },

    simpleExplanation:
      "Think of **Factory Method** as *1 dimension (many variants of 1 product)* and **Abstract Factory** as *2 dimensions (many variants of a matching family of products)*:\n\n1. **Factory Method (`createOneProduct()`):**\n- **Focus:** Creating **ONE** product type (`Transport` -> `Truck` or `Ship`; `Parser` -> `JsonParser` or `CsvParser`).\n- **How:** Uses **Inheritance** (`RoadLogistics extends Logistics` and overrides `createTransport()`).\n- **Easy to extend with:** New concrete *variants* of that single product (`RailLogistics -> Train`).\n\n2. **Abstract Factory (`createProductA() + createProductB()`):**\n- **Focus:** Creating a **FAMILY** of related, compatible products (`Button + Checkbox + TextInput`; `Connection + Command + Transaction`).\n- **How:** Uses **Composition** (`Application` holds an injected `GUIFactory` instance like `DarkUIFactory` or `LightUIFactory`).\n- **Guaranteed Invariant:** Products from one factory always match each other.\n- **Catch:** Adding a brand-new product slot (`createSlider()`) requires changing the base `GUIFactory` interface and *every* concrete factory!",

    formalDefinition:
      "**Factory Method** defines an interface for creating a single object while letting subclasses decide which class to instantiate. **Abstract Factory** provides an interface for creating families of related or dependent objects without specifying their concrete classes.",

    howItWorks: [
      {
        step: "Step 1 — Count the Independent Product Types Required",
        detail: "If client workflows only instantiate 1 polymorphic type (e.g., `PaymentProcessor`), Factory Method suffices."
      },
      {
        step: "Step 2 — Check Compatibility Constraints Across Products",
        detail: "If a screen or regional flow needs `Button` AND `Checkbox` AND `Dialog` to strictly match theme or region, upgrade to Abstract Factory."
      },
      {
        step: "Step 3 — Override vs Compose",
        detail: "Factory Method subclasses override one creator hook (`virtual createTransport()`); Abstract Factory composes a whole factory object (`GUIFactory`) often built internally out of multiple Factory Methods!"
      },
      {
        step: "Step 4 — Evaluate Extensibility Direction",
        detail: "Ask what changes more often: adding new themes/regions (easy in Abstract Factory) or adding new widget types across themes (painful in Abstract Factory!)."
      }
    ],

    diagrams: [
      {
        title: "Structural Contrast — Factory Method (1 Product) vs Abstract Factory (Family)",
        caption: "Factory Method subclasses override 1 creation method; Abstract Factory groups multiple creation methods into a compatible kit.",
        walkthrough: "Left side shows single-product Logistics (`Truck` / `Ship`). Right side shows `DarkUIFactory` vs `LightUIFactory` producing matching `Button` + `Checkbox` families.",
        chart: `flowchart TD
    subgraph FM["Factory Method (1 Product via Inheritance)"]
      L["Logistics::deliver()\ncalls createTransport()"] --> R["RoadLogistics -> Truck"]
      L --> S["SeaLogistics -> Ship"]
    end

    subgraph AF["Abstract Factory (Matching Family via Composition)"]
      GF["GUIFactory Interface\ncreateButton() + createCheckbox()"] --> DF["DarkFactory\nDarkBtn + DarkChk"]
      GF --> LF["LightFactory\nLightBtn + LightChk"]
    end

    classDef fm fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef af fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    class L,R,S fm;
    class GF,DF,LF af;`
      }
    ],

    practicalExample: {
      scenario:
        "Refactoring a cross-theme Login Form where **Factory Method** handles single notification alerts, while **Abstract Factory** guarantees `Button` and `Checkbox` always share Dark or Light theme.",
      walkthrough:
        "Observe how `renderLoginPanel(UIFactory& factory)` never writes a single `if (isDark)` check and cannot mix Dark/Light widgets.",
      multiLangExamples: [
        {
          title: "Abstract Factory Family Guarantee vs Factory Method (C++ / Python)",
          description: "Demonstrates Abstract Factory ensuring theme consistency across Button + Checkbox alongside single-product Factory Method.",
          languageNote:
            "In C, Abstract Factory maps cleanly to a table struct of constructor function pointers (`struct UIFactoryVTable { Button* (*createBtn)(); Checkbox* (*createChk)(); }`).",
          languages: {
            cpp: {
              title: "factory_comparison.cpp — Abstract Factory Theme Family",
              code: `#include <iostream>
#include <memory>

// Products in a matching family
class Button { public: virtual ~Button() = default; virtual void paint() = 0; };
class Checkbox { public: virtual ~Checkbox() = default; virtual void paint() = 0; };

class DarkButton : public Button { void paint() override { std::cout << "[Dark Button]\\n"; } };
class DarkCheckbox : public Checkbox { void paint() override { std::cout << "[Dark Checkbox]\\n"; } };
class LightButton : public Button { void paint() override { std::cout << "[Light Button]\\n"; } };
class LightCheckbox : public Checkbox { void paint() override { std::cout << "[Light Checkbox]\\n"; } };

// Abstract Factory guarantees ALL created parts belong to the SAME family
class UIFactory {
public:
  virtual ~UIFactory() = default;
  virtual std::unique_ptr<Button> createButton() = 0;
  virtual std::unique_ptr<Checkbox> createCheckbox() = 0;
};

class DarkUIFactory : public UIFactory {
public:
  std::unique_ptr<Button> createButton() override { return std::make_unique<DarkButton>(); }
  std::unique_ptr<Checkbox> createCheckbox() override { return std::make_unique<DarkCheckbox>(); }
};

void renderPanel(UIFactory& factory) {
  auto btn = factory.createButton();
  auto chk = factory.createCheckbox();
  btn->paint();
  chk->paint();
}`,
              explanation: "`renderPanel` receives one `UIFactory` object and creates both `Button` and `Checkbox` safely—guaranteed to match the active theme.",
              keyLines: [
                "`DarkUIFactory` binds `DarkButton` and `DarkCheckbox` together as a coherent family.",
                "`renderPanel` relies only on abstract `UIFactory`, `Button`, and `Checkbox`."
              ]
            },
            python: {
              title: "factory_comparison.py — Abstract Factory Theme Kit",
              code: `from abc import ABC, abstractmethod


class Button(ABC):
    @abstractmethod
    def paint(self) -> None:
        pass


class Checkbox(ABC):
    @abstractmethod
    def paint(self) -> None:
        pass


class DarkButton(Button):
    def paint(self) -> None:
        print("[Dark Button]")


class DarkCheckbox(Checkbox):
    def paint(self) -> None:
        print("[Dark Checkbox]")


class LightButton(Button):
    def paint(self) -> None:
        print("[Light Button]")


class LightCheckbox(Checkbox):
    def paint(self) -> None:
        print("[Light Checkbox]")


class UIFactory(ABC):
    @abstractmethod
    def create_button(self) -> Button:
        pass

    @abstractmethod
    def create_checkbox(self) -> Checkbox:
        pass


class DarkUIFactory(UIFactory):
    def create_button(self) -> Button:
        return DarkButton()

    def create_checkbox(self) -> Checkbox:
        return DarkCheckbox()


def render_login_panel(factory: UIFactory) -> None:
    factory.create_button().paint()
    factory.create_checkbox().paint()`,
              explanation: "Inside `render_login_panel(DarkUIFactory())`, both UI widgets come from the same coherent family with zero scattered `if theme == 'dark'` checks.",
              keyLines: [
                "Switching the entire UI theme means passing one different factory instance at startup."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Preventing Incompatible Family Mismatches",
        problem: "Calling independent standalone factory helpers for Button and Checkbox separately allows mismatched UI components or region-specific tax/gateway errors.",
        languageNote: "See how grouping factory methods into one Abstract Factory prevents mismatches.",
        languages: {
          cpp: {
            badTitle: "Separate Uncoordinated Factories (Mismatch Bug)",
            badCode: `auto btn = buttonFactory.create("DARK");
auto chk = checkboxFactory.create("LIGHT"); // Oops! Dark button next to Light checkbox!`,
            whyBad: "Nothing ties `buttonFactory` and `checkboxFactory` to the same theme/region configuration.",
            goodTitle: "Single Coherent Abstract Factory",
            goodCode: `std::unique_ptr<UIFactory> factory = std::make_unique<DarkUIFactory>();
auto btn = factory->createButton();     // Guaranteed Dark
auto chk = factory->createCheckbox();   // Guaranteed Dark`,
            whyGood: "Coherence across related products is structurally enforced in one place.",
            keyLines: [
              "Theme/region selection happens ONCE at composition root."
            ]
          },
          python: {
            badTitle: "Split Factory Lookups",
            badCode: `btn = make_button(theme="dark")
chk = make_checkbox(theme="light")  # Bug! Mixed themes`,
            whyBad: "Duplicates theme string flags everywhere widgets are created.",
            goodTitle: "Abstract Factory Parameter",
            goodCode: `factory = DarkUIFactory()
btn = factory.create_button()
chk = factory.create_checkbox()`,
            whyGood: "Impossible for callers using `factory` to mix mismatched variants.",
            keyLines: [
              "Eliminates repeated theme conditionals across screens."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Cloud Providers & Database Drivers",
        description: "Multi-cloud infrastructure kits use Abstract Factory (`AwsFactory -> S3Storage + SqsQueue` vs `GcpFactory -> GcsStorage + PubSubQueue`), while logging frameworks use Factory Method (`createLogger()`)."
      },
      {
        context: "E-Commerce Country Packs",
        description: "Abstract Factory groups `IndiaCheckoutFactory` (`GstCalculator` + `UpiGateway` + `InrFormatter`) vs `EuCheckoutFactory` (`VatCalculator` + `SepaGateway` + `EurFormatter`)."
      }
    ],

    advantages: [
      "**Factory Method:** Minimal boilerplate when extending a single product hierarchy.",
      "**Abstract Factory:** Guarantees strict product-family consistency cleanly via composition."
    ],

    limitations: [
      "**Factory Method:** Cannot enforce compatibility across two separate product families by itself.",
      "**Abstract Factory:** Adding a *new product method* (`createTooltip()`) breaks all existing concrete factories."
    ],

    tradeOffs: [
      "**Easy New Family vs Easy New Product:** Abstract Factory makes adding a new *family* (`HighContrastUIFactory`) trivial, but makes adding a new *product* (`Tooltip`) expensive."
    ],

    comparisons: [
      {
        title: "Factory Method vs Abstract Factory — Exam Comparison Matrix",
        headers: ["Dimension", "Factory Method", "Abstract Factory"],
        rows: [
          ["Number of Products", "Creates **1 product**", "Creates a **family of multiple related products**"],
          ["Primary Mechanism", "**Inheritance** (subclass overrides factory hook)", "**Composition** (client holds injected factory object)"],
          ["Abstraction Level", "One virtual method (`createTransport()`)", "Whole factory interface grouping multiple factory methods"],
          ["Product Compatibility", "Does not coordinate multiple product types", "Guarantees all produced objects belong to the same family"],
          ["Hardest Change", "Coordinating multiple dependent object types", "Adding a brand-new product slot across all factories"],
          ["Classic Example", "`Logistics -> Truck / Ship`", "`GUIFactory -> Button + Checkbox` (Dark vs Light)"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking every Factory with 2 `if/else` branches ('Simple Factory' static function) is the full GoF **Factory Method** pattern—true Factory Method uses subclassing/polymorphic creators.",
      "Writing Abstract Factory when only ONE product exists—creating an unnecessary extra factory hierarchy.",
      "Putting mixed region or theme strings everywhere instead of composing one Abstract Factory once at app startup."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Give the single most important difference between Factory Method and Abstract Factory.",
        hint: "Factory Method delegates creation of ONE product to subclasses; Abstract Factory creates entire FAMILIES of matching products via composition."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Factory Method and Abstract Factory using at least 5 comparison points and concrete examples.",
        hint: "Compare product count (1 vs family), inheritance vs composition, compatibility guarantee, hardest extension axis, and Logistics vs UI/Cloud examples."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Differentiate Factory Method and Abstract Factory in two lines.",
          answer:
            "**Factory Method** uses inheritance to let subclasses instantiate a *single* concrete product (`createTransport()`). **Abstract Factory** uses composition to create *matching families* of related products (`createButton()` + `createCheckbox()`) cleanly."
        }
      ],
      fiveMark: `**Factory Method vs Abstract Factory:**
1. **Scope:** Factory Method creates **1 product** (\`Truck\` vs \`Ship\`); Abstract Factory creates **multiple compatible products** (\`DarkButton\` + \`DarkCheckbox\`).
2. **Mechanism:** Factory Method relies on **inheritance** (subclass overrides \`create()\`); Abstract Factory relies on **composition** (client receives a \`UIFactory\` interface).
3. **Compatibility:** Abstract Factory prevents incompatible combinations across product families; Factory Method handles one independent object at a time.
4. **Relationship:** Internally, each method inside an Abstract Factory is often implemented as a Factory Method.
5. **Best Use:** Use Factory Method when adding product variants; use Abstract Factory when entire themed/regional suites must match.`,
      tenMark: `**1. Core Difference:**
Both patterns hide concrete \`new\` calls, but **Factory Method** handles *one product* via subclassing while **Abstract Factory** handles *coherent families of products* via composition.

**2. Factory Method Walkthrough:**
Base \`Logistics\` class runs \`planDelivery()\` and calls abstract \`createTransport()\`. Subclasses \`RoadLogistics\` and \`SeaLogistics\` return \`Truck\` and \`Ship\`.

**3. Abstract Factory Walkthrough:**
\`GUIFactory\` declares \`createButton()\` and \`createCheckbox()\`. \`DarkFactory\` creates matching Dark widgets; \`LightFactory\` creates matching Light widgets. Mixing mismatched widgets becomes impossible.

**4. Trade-Offs & Selection Rule:**
Start with Factory Method for simplicity. Upgrade to Abstract Factory when multiple related objects must stay consistent across themes, clouds, or countries.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Factory Method = 1 product chosen by subclass inheritance (`RoadLogistics -> Truck`). Abstract Factory = matching family of related products created by an injected factory (`DarkFactory -> DarkButton + DarkCheckbox`).",
      keyDefinitions: [
        { term: "Factory Method", definition: "Creational pattern letting subclasses decide which single concrete class to instantiate." },
        { term: "Abstract Factory", definition: "Creational pattern producing families of related/compatible products cleanly." }
      ],
      keyPoints: [
        "Factory Method = Inheritance + 1 product; Abstract Factory = Composition + product family.",
        "Abstract Factory is often implemented using multiple Factory Methods internally."
      ],
      keyDifferences: [
        "Cannot mix LightButton with DarkCheckbox under Abstract Factory (`UIFactory` guarantees coherence)."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides",
        note: "Direct structural contrast of Factory Method vs Abstract Factory."
      }
    ]
  },

  relatedTopics: ["unit-2-2", "unit-2-1", "unit-2-0", "unit-2-6"]
};

export default unit25;
