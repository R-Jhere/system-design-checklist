const unit14 = {
  id: "unit-1-4",
  unitId: "unit-1",
  title: "UML Sequence Diagram",
  difficulty: "Beginner",
  estimatedMinutes: 25,
  keywords: ["uml", "sequence diagram", "lifeline", "activation bar", "synchronous", "asynchronous", "alt", "loop"],
  syllabusAlignment: [
    "UML sequence diagrams",
    "Runtime interaction modeling"
  ],

  sections: {
    introduction: {
      summary:
        "A UML Class Diagram shows *which* classes exist in your system, like looking at actors standing still for a group photo. It does **not** tell you what happens step by step when a user clicks 'Place Order'.\n\nA **UML Sequence Diagram** shows the movie of your system in action—tracing which object calls which method, in exact chronological order from top to bottom, including return values, conditional branches (`alt`), and loops (`loop`).",
      learningObjectives: [
        "Read actors, participant boxes, vertical dashed lifelines, and activation bars.",
        "Distinguish synchronous requests, return messages, asynchronous events, and self-calls.",
        "Model conditional branching (`alt` / `opt`) and repetition (`loop`) cleanly.",
        "Draw complete Sequence Diagrams for real flows like Online Checkout or ATM Withdrawal."
      ]
    },

    prerequisites: [
      {
        topic: "UML Class Diagram (unit-1-3)",
        reason: "Sequence diagrams show runtime interactions between the classes and services defined in a class diagram."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose a student designs an Online Checkout system with `CartController`, `InventoryService`, `PaymentGateway`, and `NotificationService`. On paper, all classes look fine—until runtime exposes a race condition: `NotificationService` sends an order confirmation *before* `PaymentGateway` finishes charging the card, or two users buy the last item simultaneously because inventory reservation ran after payment!",
      solution:
        "Drawing a **UML Sequence Diagram** forces you to trace exact step-by-step message ordering, blocking waits vs async events, and failure paths (`alt [Payment Failed]`) *before* writing code."
    },

    analogy: {
      title: "A Play Script With Actors and Timed Lines",
      story:
        "Think of a theater script where character columns appear across the top (`Customer`, `Waiter`, `Chef`, `Cashier`), and lines of dialogue read strictly **top-to-bottom** as time moves forward.\n\nEach line tells you who speaks to whom, who waits silently for an answer (synchronous request), who drops off a kitchen ticket and keeps walking (asynchronous message), and what happens if the kitchen runs out of ingredients (`alt` branch).",
      mapping:
        "**Characters across the top** = Actors & Participant objects. **Vertical dashed line** = Lifeline (existence over time). **Reading down the page** = Chronological execution time. **Thick vertical rectangle** = Activation bar (object is actively running work)."
    },

    simpleExplanation:
      "Every UML Sequence Diagram uses five straightforward visual pieces:\n\n1. **Actors & Participants (Top Row):**\nAn **Actor** (stick figure or `User`) is an external person/system; **Participants** are internal objects/services (`OrderService`, `PaymentGateway`).\n\n2. **Lifelines (Vertical Dashed Lines):**\nDrop straight down under each participant. Time flows **downward**—anything lower on the page happens *later* in time.\n\n3. **Activation Bars (Vertical Rectangles on Lifelines):**\nShow the exact interval when a participant is actively executing a method or waiting for a nested call to finish.\n\n4. **Message Arrows (Horizontal Arrows Between Lifelines):**\n- **Synchronous Call (`──▶` solid line, filled arrowhead):** Caller sends a request and *waits* until a reply returns (like `reserveStock()`).\n- **Return Message (`- - >` dashed arrow):** Sends result back to caller (`true` / `reservationId`).\n- **Asynchronous Message (`──>` open stick arrowhead / async note):** Caller fires a message and moves on immediately without waiting (like publishing `OrderConfirmed` email event to a queue).\n- **Self-Call (arrow looping back to same lifeline):** An object calls one of its own helper methods (like `validateCart()`).\n\n5. **Combined Fragments (`alt`, `opt`, `loop`):**\n- **`alt` (Alternative — `if / else`):** Shows mutually exclusive paths (e.g., `[Payment Approved]` vs `[Payment Declined]`).\n- **`opt` (Optional — `if`):** Runs only when a guard condition holds.\n- **`loop` (Iteration — `for / while`):** Repeats a block (e.g., `[for each item in cart]`).",

    formalDefinition:
      "A **UML Sequence Diagram** is a behavioral interaction diagram that captures object collaboration arranged along a chronological vertical timeline, depicting lifelines, execution specifications (activation bars), synchronous/asynchronous/return messages, and control-flow combined fragments (`alt`, `opt`, `loop`).",

    howItWorks: [
      {
        step: "Step 1 — List Participating Actors & Services Across the Top",
        detail: "Order participants left-to-right roughly matching the call flow (`Customer` → `OrderAPI` → `InventoryService` → `PaymentGateway` → `EmailQueue`)."
      },
      {
        step: "Step 2 — Trace the Happy Path Top-to-Bottom",
        detail: "Draw solid synchronous calls for blocking operations (`reserveStock`, `chargeCard`) and dashed return arrows (`reservationOk`, `paymentReceipt`)."
      },
      {
        step: "Step 3 — Mark Self-Calls, Loops & Asynchronous Offloads",
        detail: "Wrap per-item checks inside a `loop` box and use async arrows for background tasks like sending emails or analytics."
      },
      {
        step: "Step 4 — Add `alt` Fragments for Failure Paths",
        detail: "Show what happens when payment fails (e.g., call `releaseStock()` to roll back inventory and return `402 Payment Failed` to the user)."
      }
    ],

    diagrams: [
      {
        title: "Online Order Checkout — UML Sequence Diagram",
        caption: "Shows activation bars, self-call validation, loop over cart items, alt success/failure branching, and async email notification.",
        walkthrough: "Time flows downward from Customer clicking Checkout. Notice how OrderService validates locally (self-call), checks inventory in a loop, then runs an alt block: on payment success it fires an async email event without blocking; on failure it releases reserved stock cleanly.",
        chart: `sequenceDiagram
    actor Customer
    participant API as OrderController
    participant Order as OrderService
    participant Inv as InventoryService
    participant Pay as PaymentGateway
    participant Mail as NotificationQueue

    Customer->>+API: POST /checkout (cartId)
    API->>+Order: placeOrder(cartId)
    Order->>Order: validateCart(cartId)

    loop For each item in cart
      Order->>+Inv: reserveStock(itemId, qty)
      Inv-->>-Order: stockReserved
    end

    Order->>+Pay: charge(totalAmount)
    Pay-->>-Order: paymentResult

    alt Payment Approved
      Order-)Mail: publishAsync(OrderConfirmedEvent)
      Order-->>API: 201 OrderConfirmed
      API-->>Customer: Show Receipt
    else Payment Declined
      Order->>+Inv: releaseStock(cartId)
      Inv-->>-Order: stockReleased
      Order-->>-API: 402 PaymentFailed
      API-->>-Customer: Show Retry Prompt
    end`
      }
    ],

    practicalExample: {
      scenario:
        "Converting an ATM Cash Withdrawal or Order Checkout sequence diagram directly into clean sequential service logic with rollback on failure.",
      walkthrough:
        "Notice how every horizontal arrow in the Sequence Diagram corresponds 1-to-1 to an actual method call in code (`order.validate()`, `inventory.reserve()`, `payment.charge()`, and rollback `inventory.release()` inside the `else` branch).",
      multiLangExamples: [
        {
          title: "Checkout Sequence Flow in Code (C++ / Python)",
          description: "Compare how the sequence diagram's exact call order (`validate -> reserve loop -> charge -> alt rollback/notify`) translates line-by-line into C++ and Python.",
          languageNote:
            "Sequence diagrams model object-to-object method timelines; below are **C++ and Python** implementations showing exact 1-to-1 method calls (`order`, `inventory`, `payment`, `mailQueue`). In procedural C, each lifeline corresponds to a module prefix (`inv_reserve()`, `pay_charge()`).",
          languages: {
            cpp: {
              title: "checkout_sequence.cpp — 1-to-1 Match With Sequence Arrows",
              code: `bool placeOrder(const Cart& cart, InventoryService& inv,
                PaymentGateway& pay, NotificationQueue& mail) {
  if (!validateCart(cart)) return false;            // Self-call

  for (const auto& item : cart.items) {             // loop fragment
    if (!inv.reserveStock(item.id, item.qty)) return false;
  }

  if (pay.charge(cart.totalAmount)) {               // alt [Payment Approved]
    mail.publishAsync("OrderConfirmed", cart.userId);
    return true;
  } else {                                          // alt [Payment Declined]
    inv.releaseStock(cart.id);                      // Rollback reservation
    return false;
  }
}`,
              explanation: "Every line mirrors an arrow from top to bottom in the Sequence Diagram: self-call, `loop`, `charge`, and `alt` rollback.",
              keyLines: [
                "`inv.releaseStock` runs strictly inside the `else` branch to avoid leaked reservations.",
                "`mail.publishAsync` returns immediately without delaying the customer."
              ]
            },
            python: {
              title: "checkout_sequence.py — Tracing the Sequence Timeline",
              code: `def place_order(cart, inventory, payment, mail_queue) -> str:
    validate_cart(cart)  # Self-call on OrderService

    for item in cart.items:  # loop fragment
        inventory.reserve_stock(item.id, item.qty)

    approved = payment.charge(cart.total_amount)
    if approved:  # alt [Payment Approved]
        mail_queue.publish_async("OrderConfirmed", cart.user_id)
        return "201 OrderConfirmed"
    else:  # alt [Payment Declined]
        inventory.release_stock(cart.id)
        return "402 PaymentFailed"`,
              explanation: "Reading `place_order` top-to-bottom reads identically to reading the Sequence Diagram top-to-bottom.",
              keyLines: [
                "Synchronous calls wait for return values (`approved = payment.charge(...)`).",
                "`publish_async` models the fire-and-forget asynchronous arrow."
              ]
            }
          }
        }
      ]
    },

    realWorldApplications: [
      {
        context: "Payment, OAuth 2.0 & TLS Handshake Specifications",
        description: "Security RFCs and payment gateway guides (Stripe, Razorpay, OAuth 2.0) rely heavily on sequence diagrams to make multi-party redirects, webhooks, and token exchanges unambiguous."
      },
      {
        context: "Debugging Distributed Microservice Bottlenecks",
        description: "Distributed tracing tools (Jaeger, Zipkin) render production request waterfalls directly as sequence/timeline views showing which synchronous service slowed down a request."
      }
    ],

    advantages: [
      "Makes exact temporal ordering, blocking waits, and failure rollbacks crystal clear.",
      "Exposes missing error paths (like forgetting to release reserved inventory when payment fails).",
      "Immediately reveals chattiness (too many round-trips inside a loop) before coding."
    ],

    limitations: [
      "Does not show static class attributes or inheritance structure (pair with a Class Diagram).",
      "Becomes wide and unreadable if one diagram includes 15+ microservices—split large flows into sub-sequences."
    ],

    tradeOffs: [
      "**Synchronous vs Asynchronous Arrows:** Highlighting which calls block (`->>`) vs offload to a queue (`-)`) immediately shows where latency bottlenecks live."
    ],

    comparisons: [
      {
        title: "UML Class Diagram vs UML Sequence Diagram",
        headers: ["Dimension", "UML Class Diagram", "UML Sequence Diagram"],
        rows: [
          ["Diagram Category", "Structural (static blueprint)", "Behavioral (dynamic runtime timeline)"],
          ["Primary Question", "*What classes exist and how are they related?*", "*In what order do objects talk during a scenario?*"],
          ["Key Elements", "Classes, attributes, methods, `*--`, `o--`, `<|--`", "Lifelines, activation bars, arrows, `alt`, `loop`"],
          ["Time Dimension", "No time axis", "Strict top-to-bottom chronological axis"],
          ["When Drawn", "During data & class modeling", "During use-case flow, API, and concurrency design"]
        ]
      },
      {
        title: "Sequence Diagram Arrow & Fragment Reference",
        headers: ["Element", "Visual / Syntax", "Meaning"],
        rows: [
          ["Synchronous Call", "Solid line + filled arrow (`->>`)", "Caller sends message and waits for response"],
          ["Return Message", "Dashed line + arrow (`-->>`)", "Callee returns control/value to caller"],
          ["Async Message", "Open arrowhead (`-)`)", "Caller sends event and continues immediately"],
          ["Activation Bar", "Thin rectangle on lifeline", "Duration object is actively executing"],
          ["`alt` / `opt` / `loop`", "Labeled rectangular frame", "`if-else` / optional `if` / repeating `for` block"]
        ]
      }
    ],

    commonMistakes: [
      "Drawing return arrows as solid synchronous arrows instead of dashed arrows (`-->>`), making flow direction confusing.",
      "Forgetting rollback/else steps inside `alt` blocks (e.g., failing to release stock or locks when payment fails).",
      "Writing an entire application into one giant 20-participant sequence diagram instead of focusing on one clear use case (like Checkout or Login)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What do a Lifeline and an Activation Bar represent in a UML Sequence Diagram?",
        hint: "Lifeline = existence of a participant over downward time; Activation Bar = time window during which the participant is actively executing an operation."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate between synchronous messages, asynchronous messages, and return messages in a UML Sequence Diagram, and explain `alt` and `loop` fragments.",
        hint: "Explain blocking wait vs non-blocking fire-and-forget vs dashed return, plus `alt` (`if/else`) and `loop` (`for/while`)."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Diagram",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Draw a detailed UML Sequence Diagram for an Online Order Checkout (or ATM Cash Withdrawal) showing actors, lifelines, activation bars, a loop or self-call, and an `alt` fragment handling both success and failure rollback.",
        hint: "Include User -> Controller -> Service -> Inventory/Account -> Payment -> Notification with `alt [Approved] / [Declined + Rollback]`."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What is the purpose of an `alt` fragment in a UML Sequence Diagram?",
          answer:
            "An **`alt` (Alternatives) fragment** models conditional `if / else` branching in a sequence diagram, dividing a frame into guard-labeled sections (`[Payment Approved]` vs `[Payment Declined]`) where only the matching branch executes."
        },
        {
          question: "How is a synchronous message drawn differently from a return message?",
          answer:
            "A **synchronous message** uses a **solid line with a filled arrowhead** (caller waits for completion), whereas a **return message** uses a **dashed line** returning a response to the caller."
        }
      ],
      fiveMark: `**UML Sequence Diagram Elements:**
1. **Actors & Participants:** Placed horizontally across the top (\`Customer\`, \`OrderService\`, \`PaymentGateway\`).
2. **Lifeline:** A vertical dashed line running downward beneath each participant representing time progression.
3. **Activation Bar:** A narrow vertical rectangle showing when an object is actively executing work.
4. **Messages:**
   - *Synchronous (\`->>\`):* Solid line, filled arrowhead; caller blocks until return.
   - *Return (\`-->>\`):* Dashed arrow returning control/data.
   - *Asynchronous (\`-)\`):* Open stick arrowhead; caller continues without waiting.
5. **Combined Fragments:** \`alt\` (\`if/else\` branches), \`opt\` (optional \`if\`), and \`loop\` (repeated calls).`,
      tenMark: `**1. Introduction:**
A **UML Sequence Diagram** is a behavioral diagram showing how objects collaborate over time to complete one specific use case (such as Login, ATM Withdrawal, or Order Checkout). Unlike a Class Diagram's static snapshot, time flows strictly top-to-bottom.

**2. Core Notation:**
- **Participants & Actors** across the horizontal axis; **Lifelines** descending vertically.
- **Activation Bars** marking active execution frames.
- **Synchronous (\`->>\`), Asynchronous (\`-)\`), Return (\`-->>\`), and Self-calls**.
- **Fragments:** \`loop\` for iterations, \`opt\` for optional execution, \`alt\` for conditional branches.

**3. Worked Scenario — Online Order Checkout:**
1. \`Customer\` sends \`POST /checkout\` to \`OrderController\`, which calls \`OrderService.placeOrder()\`.
2. \`OrderService\` runs a **self-call** \`validateCart()\`.
3. Inside a **\`loop\` [each item]**, \`OrderService\` synchronously calls \`InventoryService.reserveStock()\`.
4. \`OrderService\` synchronously calls \`PaymentGateway.charge()\`.
5. Inside an **\`alt\`** fragment:
   - **\`[Payment Approved]\`:** \`OrderService\` sends an **asynchronous** message to \`NotificationQueue\` and returns \`201 OrderConfirmed\`.
   - **\`[Payment Declined]\`:** \`OrderService\` calls \`InventoryService.releaseStock()\` (rollback) and returns \`402 PaymentFailed\`.

**4. Conclusion:**
Sequence diagrams prevent ordering bugs, expose missing rollback steps, and clarify synchronous vs asynchronous boundaries before implementation.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Sequence diagrams trace runtime method calls over downward time: participants sit across the top with vertical dashed lifelines and activation bars; solid filled arrows block synchronously, dashed arrows return results, open arrows fire asynchronously, and `alt` / `opt` / `loop` boxes show branches and loops.",
      keyDefinitions: [
        { term: "Lifeline", definition: "Vertical dashed line representing a participant's timeline top-to-bottom." },
        { term: "Activation Bar", definition: "Thin vertical rectangle indicating an object is actively executing or waiting." },
        { term: "Combined Fragment", definition: "Control-flow box such as `alt` (`if/else`), `opt` (`if`), or `loop` (`for`)." }
      ],
      keyPoints: [
        "Time always progresses downward—never draw arrows sloping upward.",
        "Always draw rollback/cleanup behavior in the `else` compartment of `alt` frames.",
        "Class Diagram = static structure; Sequence Diagram = dynamic time-ordered interaction."
      ],
      keyDifferences: [
        "Synchronous vs Asynchronous Call: Caller blocks waiting for reply vs Caller fires and proceeds immediately.",
        "`alt` vs `opt`: Multi-branch `if / else` vs single optional `if`."
      ]
    },

    references: [
      {
        title: "OMG Unified Modeling Language (UML) Specification — Interactions",
        publisher: "Object Management Group (OMG)",
        note: "Official specification for lifelines, execution specifications, messages, and combined fragments."
      },
      {
        title: "UML Distilled (3rd Edition) — Chapter 4: Sequence Diagrams",
        publisher: "Martin Fowler (Addison-Wesley)",
        note: "Practical guide to sequence notation, activation bars, and `alt`/`loop` frames."
      }
    ]
  },

  relatedTopics: ["unit-1-3", "unit-1-5", "unit-1-6", "unit-4-1"]
};

export default unit14;
