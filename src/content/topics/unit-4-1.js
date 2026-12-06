const unit41 = {
  id: "unit-4-1",
  unitId: "unit-4",
  title: "Synchronous vs Asynchronous Processing",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["synchronous", "asynchronous", "sync", "async", "message queue", "webhook", "idempotency"],
  syllabusAlignment: [
    "Request execution & decoupling patterns",
    "Synchronous HTTP/RPC vs Asynchronous message-driven workflows"
  ],

  sections: {
    introduction: {
      summary:
        "Suppose a user uploads a 4K video, submits an order checkout, or asks an AI assistant to generate a 20-page PDF report.\n\nIf the API server forces the user's browser connection to **sit blocked for 45 seconds** waiting for video encoding, email SMTP servers, and PDF rendering before replying (**Synchronous**), HTTP timeouts fire, server worker threads run out, and traffic spikes crash the site! Switching heavy side effects to **Asynchronous Processing** drops API response time from 45 seconds to **40 milliseconds**.",
      learningObjectives: [
        "Contrast **Synchronous** (blocking request-response) vs **Asynchronous** (decoupled queue/event worker) execution models.",
        "Identify **domino cascading failures** in synchronous microservice chains and how async buffering isolates slow steps.",
        "Implement clean **Async Job Workflows** returning `202 Accepted` + `job_id` paired with **Webhooks / Polling / WebSockets** + **Idempotency Keys**."
      ]
    },

    prerequisites: [
      {
        topic: "REST vs RPC vs GraphQL vs WebSockets & Latency vs Throughput (unit-3-3, unit-3-2)",
        reason: "Async decouples user-facing API latency from heavy downstream throughput."
      }
    ],

    whyNeeded: {
      problem:
        "Two disasters hit synchronous architectures: (1) **Slow external dependencies stall your thread pool**—if SMTP email or a third-party invoice PDF service takes 8 seconds under load, all 200 API web threads fill up waiting and even `/login` returns `504 Gateway Timeout`! (2) **Flash spikes crush downstream workers** directly instead of buffering cleanly.",
      solution:
        "Keep **only fast, immediate-truth decisions synchronous** (Auth, Balance check, Enqueue Job -> `202 Accepted`), and push heavy/flaky tasks (Emails, Video Transcoding, PDFs, Search Indexing) into **Asynchronous Queues** consumed by scaled background workers!"
    },

    analogy: {
      title: "Standing Blocked at the Coffee Counter vs Taking a Buzzer Pager",
      story:
        "- **Synchronous = A 1-Person Counter Making Every Espresso While Blocking the Line:** Cashier takes your order, refuses to help customer #2, walks to the grinder, steams milk for 4 minutes, hands you the cup, and ONLY THEN talks to the next customer. One slow complicated order freezes the entire doorway!\n- **Asynchronous = Cashier Enqueues Ticket & Hands You a Pager (`202 Accepted`):** Cashier takes your order and payment in **5 seconds**, drops a slip onto the barista rail (**Message Queue**), hands you Buzzer #14 (`job_id`), and immediately serves customer #2! Baristas (**Worker Pool**) pull slips at steady max speed and buzz you (**Webhook/WebSocket**) when ready!",
      mapping:
        "**Cashier waiting idle for barista** = Synchronous Blocking. **Ticket rail + Buzzer `#14`** = Message Queue + `202 Accepted` + Async Callback."
    },

    simpleExplanation:
      "Compare how requests move end-to-end:\n\n1. **Synchronous Processing (`Client <-> API <-> Service B` Wait):**\n- **How:** Caller invokes an API and **blocks** until every downstream step finishes.\n- **When Required:** Caller *needs the answer immediately to take the next UI step* (Login token validation, checking available movie seats, deducting wallet balance).\n- **Danger:** Long synchronous chains multiply failure odds (`Availability = A1 × A2 × A3`) and tie up sockets!\n\n2. **Asynchronous Processing (`API -> Queue -> Background Workers`):**\n- **How (3 clean steps):**\n  1. API validates payload, stores job record (`PENDING`), pushes message into Queue (RabbitMQ/Kafka/SQS), and replies immediately with **`HTTP 202 Accepted + { jobId }`**.\n  2. Independent background Workers pop jobs at a safe rate, run heavy tasks with automatic retries + timeouts, and mark job `COMPLETED`.\n  3. Client discovers completion via **Webhook callback**, **WebSocket/SSE push**, or **Polling (`GET /jobs/{id}`)**.\n- **Superpowers:** Load leveling (absorbs 10x traffic spikes safely), fault isolation (SMTP downtime merely queues emails cleanly instead of losing orders!), and easy automatic retries.",

    formalDefinition:
      "**Synchronous Processing** executes caller and callee in lockstep where the caller blocks until the full operation finishes and returns a result. **Asynchronous Processing** decouples acceptance from execution via intermediate buffers/message queues so the caller resumes immediately (`202 Accepted`) while background workers process tasks independently.",

    howItWorks: [
      {
        step: "Step 1 — Keep Critical Immediate Invariants Synchronous",
        detail: "Perform fast auth, schema checks, and core transactional booking/payment reserve synchronously (`< 150 ms`)."
      },
      {
        step: "Step 2 — Publish Heavy / Side-Effect Tasks Asynchronously",
        detail: "Push `OrderConfirmedEvent` or `TranscodeJob` into a durable Queue (remember the **Transactional Outbox Pattern** so DB commit and event publish never lose sync on crash!)."
      },
      {
        step: "Step 3 — Process Safely With Idempotent Workers",
        detail: "At-least-once queues may deliver a job twice after network hiccups—workers check `processed_job_id` or conditional DB state so sending email #1 twice never charges/corrupts state!"
      }
    ],

    diagrams: [
      {
        title: "Synchronous Blocking Chain vs Asynchronous Queue + Worker Flow",
        caption: "Sync holds user threads idle across slow downstream steps; Async replies `202 Accepted` in milliseconds and processes safely off-thread.",
        walkthrough: "Look at the top vs bottom timelines: Sync locks API for the sum of all downstream tasks (and crashes if Invoice crashes); Async insulates checkout latency completely.",
        chart: `flowchart TD
    subgraph SYNC["Synchronous Blocking Flow (User Waits For Slowest Step)"]
      direction LR
      U1["Client"] -->|Blocks 4.5s| A1["API"] --> P1["DB (20ms)"] --> M1["PDF + SMTP (4.4s)"]
    end

    subgraph ASYNC["Asynchronous Decoupled Flow (40ms API Response!)"]
      direction LR
      U2["Client"] -->|"Fast 202 Accepted {jobId}"| A2["API -> DB"] --> Q["Durable Queue"] --> W["Worker Pool\n(PDF + SMTP + Retries)"]
    end

    SYNC ~~~ ASYNC

    classDef s fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    classDef a fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef q fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    class U1,A1,P1,M1 s;
    class U2,A2,W a;
    class Q q;`
      }
    ],

    practicalExample: {
      scenario:
        "Refactoring a slow **Report / Invoice Generator** from blocking synchronous execution (`HTTP 200` after 5s) into a clean **Async `202 Accepted` + Status Poller / Worker**.",
      walkthrough:
        "Notice how `submitJob()` returns instantly with `job_id` while `workerProcessNext()` executes the slow heavy work asynchronously and stores completion safely.",
      multiLangExamples: [
        {
          title: "Async 202 Job Enqueue + Background Worker Pool (Python / C++)",
          description: "Shows the complete non-blocking submission + background queue processing pattern.",
          languageNote:
            "In real backends, replace the in-memory `queue` with durable SQS, RabbitMQ, or Redis Streams/BullMQ.",
          languages: {
            python: {
              title: "async_job_pattern.py — 202 Accepted Queue + Idempotent Worker",
              code: `from collections import deque
import uuid


class AsyncReportService:
    def __init__(self):
        self.jobs: dict[str, dict] = {}
        self.queue = deque()

    # Step 1: Fast non-blocking HTTP POST endpoint -> 202 Accepted (~15ms)
    def submit_export_job(self, user_id: str) -> tuple[int, dict]:
        job_id = str(uuid.uuid4())[:8]
        self.jobs[job_id] = {"status": "PENDING", "user_id": user_id, "url": None}
        self.queue.append(job_id)
        return (202, {"job_id": job_id, "status_url": f"/jobs/{job_id}"})

    # Step 2: Background worker consumes queue independently with idempotency
    def worker_tick(self) -> None:
        if not self.queue:
            return
        job_id = self.queue.popleft()
        if self.jobs[job_id]["status"] == "COMPLETED":  # Idempotent guard
            return
        self.jobs[job_id]["status"] = "COMPLETED"
        self.jobs[job_id]["url"] = f"https://cdn.app/exports/{job_id}.pdf"`,
              explanation: "Client immediately gets `(202, {'job_id': ...})` instead of freezing an HTTP worker thread during PDF export.",
              keyLines: [
                "Idempotency check (`status == 'COMPLETED'`) prevents duplicate side effects on queue redelivery."
              ]
            },
            cpp: {
              title: "async_job_pattern.cpp — Thread-Safe Queue Job Enqueue",
              code: `#include <mutex>
#include <queue>
#include <string>
#include <unordered_map>

struct JobStatus { std::string state; std::string resultUrl; };

class ExportJobCoordinator {
  std::mutex mtx;
  std::queue<std::string> pendingQueue;
  std::unordered_map<std::string, JobStatus> jobTable;
  int seq = 1;

public:
  // Fast non-blocking endpoint handler -> returns jobId immediately
  std::string submitJob() {
    std::lock_guard<std::mutex> lock(mtx);
    std::string id = "job-" + std::to_string(seq++);
    jobTable[id] = {"PENDING", ""};
    pendingQueue.push(id);
    return id;
  }

  // Independent worker thread drains queue at controlled rate
  bool processOne() {
    std::string id;
    {
      std::lock_guard<std::mutex> lock(mtx);
      if (pendingQueue.empty()) return false;
      id = pendingQueue.front();
      pendingQueue.pop();
    }
    // Heavy PDF generation happens OUTSIDE lock cleanly!
    std::lock_guard<std::mutex> lock(mtx);
    jobTable[id] = {"COMPLETED", "https://cdn.app/" + id + ".pdf"};
    return true;
  }
};`,
              explanation: "Releasing the mutex before heavy PDF generation lets API threads enqueue hundreds of new jobs smoothly without blocking.",
              keyLines: [
                "Heavy work executes outside critical-section locks on background worker threads."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Publish Queue Messages Inside DB Transaction Without Outbox Pattern",
        problem: "If you publish `OrderCreated` to RabbitMQ/Kafka *inside* an uncommitted DB transaction that rolls back (ghost event!), OR DB commits cleanly and the server crashes *before* `queue.publish()` runs (lost event!), DB and Queue fall permanently out of sync!",
        languageNote: "Use the **Transactional Outbox Pattern** when DB truth and Async events must strictly match.",
        languages: {
          python: {
            badTitle: "Dual-Write Race (Ghost or Lost Async Events)",
            badCode: `db.save_order(order)
# Crash right here = Order exists in DB, email & shipping NEVER fire!
kafka.publish("orders", order.id)`,
            whyBad: "Two separate network systems (DB + Queue) cannot share one atomic commit automatically.",
            goodTitle: "Transactional Outbox (Atomic Single DB Commit)",
            goodCode: `with db.transaction():
    db.insert_order(order)
    db.insert_outbox(event="OrderCreated", payload=order.id)
# Relay worker reliably publishes outbox rows -> marks published!`,
            whyGood: "DB ACID transaction guarantees either BOTH order & outbox row persist or NEITHER does.",
            keyLines: [
              "Outbox Pattern eliminates lost events completely in distributed async designs."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "E-Commerce Checkout, Video Uploads & Notification Pipelines",
        description: "YouTube uploads (`Upload -> 202 -> Transcoding Queue -> 480p/1080p/4K Workers`), Stripe webhooks, and Amazon `Place Order` (Sync payment reserve -> Async warehouse, invoice PDF, email/SMS) all split Sync core from Async workers!"
      }
    ],

    advantages: [
      "**Synchronous:** Immediate direct response, zero polling/webhook complexity, straightforward distributed stack traces.",
      "**Asynchronous:** Sub-100ms API latency even for 10-minute tasks, smooth spike buffering (Load Leveling), downstream outage tolerance, automatic retries."
    ],

    limitations: [
      "**Synchronous:** Thread exhaustion & cascading outages under slow dependencies.",
      "**Asynchronous:** Eventual completion adds UX complexity (progress UI/webhooks), requires **idempotency** for duplicate deliveries, and makes tracing harder without Correlation IDs."
    ],

    tradeOffs: [
      "**Never Push Mandatory UX Validation Async:** Don't return `202 Accepted` for checking whether a user's password was right or a coupon code exists—validate synchronous instant feedback first, defer *slow side effects* async!"
    ],

    comparisons: [
      {
        title: "Synchronous vs Asynchronous Processing Comparison",
        headers: ["Dimension", "Synchronous Processing", "Asynchronous Processing"],
        rows: [
          ["Caller Behavior", "Blocks waiting for final completion", "Receives immediate ack (`202 Accepted`) & resumes"],
          ["Traffic Spikes", "Crashes/overloads slowest downstream service directly", "**Buffered smoothly** in queue (`Load Leveling`)"],
          ["Fault Tolerance", "Downstream outage breaks caller immediately (`504`)", "Messages wait safely in durable queue until worker recovers"],
          ["Debugging & Flow", "Linear stack trace; trivial to reason about", "Requires Correlation IDs, Idempotency Keys & DLQ monitoring"],
          ["Best Fit For", "Login auth, Read queries, Booking lock, Instant payment reserve", "Video encoding, Emails/SMS, PDF invoices, Analytics, Search indexing"]
        ]
      }
    ],

    commonMistakes: [
      "Making **everything** async indiscriminately—making users wait on a spinner to find out if `'password incorrect'` feels terrible; auth/validation belongs synchronous!",
      "Forgetting **Idempotency Keys** inside async workers—at-least-once queues will eventually run a job twice during retries!",
      "Storing jobs in volatile in-process memory arrays (like Python background tasks in crashes) for critical workflows instead of durable persistent queues."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why do asynchronous workflows return HTTP `202 Accepted` rather than `200 OK`?",
        hint: "`202 Accepted` explicitly signals that the request passed initial validation and was accepted into a queue for deferred background execution, not yet finished."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Architecture",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Synchronous and Asynchronous Processing, explaining Cascading Failure in Sync vs Outbox + Idempotency in Async.",
        hint: "Cover thread blocking under slow dependencies, `202 Accepted` + Queue + Webhook/Polling, Outbox Pattern, and idempotent retries."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "When should an operation be asynchronous instead of synchronous?",
          answer:
            "Make an operation **asynchronous** when it takes long (>500ms) like video encoding/PDF export, triggers downstream flaky external services (email/SMS), or bursts unpredictably while clients only need immediate acknowledgement (`202 Accepted`)."
        }
      ],
      fiveMark: `**Synchronous vs Asynchronous Processing:**
- **Synchronous:** Caller blocks on HTTP/RPC until completion. Simple linear debugging and immediate result (good for Login, Balance/Seat checks), *but* causes cascading thread exhaustion during slow external dependencies.
- **Asynchronous:** API accepts work into a durable queue and responds instantly with \`202 Accepted + jobId\`. Independent worker pools process work at safe throughput, notify clients via Webhook/WebSocket/Polling, tolerate outages cleanly, and enforce idempotency against duplicate retries.`,
      tenMark: `**1. Core Contrast:**
**Synchronous** couples caller thread lifetime to downstream execution; **Asynchronous** inserts a durable queue decoupling request admission from background worker completion.

**2. Failure Modes Compared:**
- **Sync Domino Failure:** If downstream Invoice/SMTP slows to 8s, API thread pools saturate and break unrelated endpoints (\`504\`).
- **Async Load Leveling:** Queue absorbs traffic bursts smoothly while scaled workers drain messages with exponential backoff and **Dead Letter Queues**.

**3. Correctness Patterns in Async Systems:**
- **\`202 Accepted\` + Status/Webhook:** Inform client clearly.
- **Transactional Outbox:** Guarantee DB commit and event enqueue never drift apart.
- **Idempotent Consumers:** Safe handling of at-least-once duplicate deliveries.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Sync = caller blocks for immediate answer (Auth, Reads, Reservations). Async = queue decouples slow/bursty side effects -> `202 Accepted` + worker pool + Webhook/Poll. Protect Async with Outbox + Idempotent workers.",
      keyDefinitions: [
        { term: "HTTP 202 Accepted", definition: "Status indicating request accepted for asynchronous background processing." },
        { term: "Load Leveling", definition: "Using a queue buffer so traffic spikes drain smoothly without crushing downstream workers." },
        { term: "Transactional Outbox", definition: "Writing DB changes and event records atomically inside 1 ACID transaction before publishing." }
      ],
      keyPoints: [
        "Keep validation/auth fast & Sync; move emails, videos, PDFs, analytics Async.",
        "Always make async consumers idempotent because queues redeliver on timeout."
      ],
      keyDifferences: [
        "Caller waits (Sync) vs Immediate `202 Accepted` + Queue + Worker (Async)."
      ]
    },

    references: [
      {
        title: "Enterprise Integration Patterns",
        publisher: "Gregor Hohpe & Bobby Woolf (Addison-Wesley)",
        note: "Asynchronous messaging pipes, Correlation IDs, and Guaranteed Delivery patterns."
      }
    ]
  },

  relatedTopics: ["unit-4-2", "unit-4-3", "unit-3-3", "unit-5-0"]
};

export default unit41;
