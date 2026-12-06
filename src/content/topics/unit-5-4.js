const unit54 = {
  id: "unit-5-4",
  unitId: "unit-5",
  title: "Stock Trading System",
  difficulty: "Advanced",
  estimatedMinutes: 45,
  keywords: ["stock trading", "order book", "matching engine", "low latency", "fifo", "disruptor", "hld"],
  syllabusAlignment: [
    "High-Level Design Case Study: Stock Trading System",
    "Order Book Matching Engine, Determinism, Risk Checks & Market Data Feed"
  ],

  sections: {
    introduction: {
      summary:
        "If an online e-commerce checkout takes 400 ms, nobody notices. If a **Stock Exchange Matching Engine** takes 400 ms or matches Buy Orders unfairly out of sequence, traders lose millions in milliseconds!\n\nDesigning a **Stock Trading System** (like Zerodha Kite + Exchange Matching Engine) teaches a surprising counter-intuitive system design lesson: for the core Matching Engine, **running single-threaded, deterministic, in-memory Ring Buffers partitioned per Ticker Symbol (`RELIANCE`, `INFY`) actually beats multi-threaded SQL locks by 1,000x!**",
      learningObjectives: [
        "Explain the **Limit Order Book** matching rule: **Price-Time Priority (`Best Price first -> earliest Timestamp FIFO on tie`)** using Max-Bid / Min-Ask structures + `O(1)` Order Map cancel.",
        "Understand why the core Matching Engine runs **lock-free in-memory partitioned per symbol** (single-writer Ring Buffer / **LMAX Disruptor** pattern) rather than executing SQL transactions inline.",
        "Separate **Hot Trading Path** (`Gateway -> Margin Check -> Matching Engine -> Append WAL Log`) from **Warm Settlement & Market Data Feeds** (`Order Book Deltas via WebSockets`)."
      ]
    },

    prerequisites: [
      {
        topic: "Latency vs Throughput, ACID vs BASE & Backpressure (unit-3-2, unit-3-8, unit-4-3)",
        reason: "Trading prioritizes deterministic microsecond tail latency, strict wallet balance consistency, and exchange fairness."
      }
    ],

    whyNeeded: {
      problem:
        "Putting Buy and Sell orders straight into PostgreSQL with `SELECT ... ORDER BY price DESC, created_at ASC FOR UPDATE` caps throughput around ~1,000 matches/sec under heavy row-lock contention, adds 10+ ms disk jitter, and fails high-frequency fairness! Even multi-threaded Java/C++ mutex locks across shared Bids & Asks suffer CPU context switches and unpredictable tail latency!",
      solution:
        "**Shard matching engines cleanly by Stock Ticker (`AAPL`, `TCS`)**, keep each ticker's Order Book **in RAM**, run a **single lock-free thread** pulling pre-sequenced events off an ultra-fast Ring Buffer (recording every match deterministically to an append WAL journal for instant replay!), while running WebSocket Market Data distribution and Post-Trade Settlement asynchronously off the critical path!"
    },

    analogy: {
      title: "One Dedicated Fast Auctioneer Per Stock Ticker Window",
      story:
        "Imagine hiring **500 separate auctioneers**, giving Auctioneer #1 ONLY `TCS` orders, Auctioneer #2 ONLY `RELIANCE` orders! Each auctioneer stands behind **1 narrow single-file counter** (**Sequenced Input Queue**):\n- Buyers shout highest price first (**Max-Bid**); Sellers shout lowest price first (**Min-Ask**).\n- Since **strictly 1 auctioneer** handles all `TCS` paper slips in one rapid line, they NEVER bump hands or pause to lock filing cabinets (**Zero Thread Locks!**), matching `100,000+` trades/second cleanly! Meanwhile a silent scribe photocopies every trade (`Event Journal`) so another room handles bank cash clearing (**Settlement**) and shouts live scoreboard ticks out the window (**Market Data WebSockets**).",
      mapping:
        "**One counter per stock** = Symbol-sharded single-writer thread. **Strict 1-person match line** = Price-Time Priority FIFO Order Book + LMAX Ring Buffer."
    },

    simpleExplanation:
      "Master these **four pillars** cleanly:\n\n1. **How an Order Book Matches (`Price-Time Priority`):**\n- **Bids (Buyers):** Want the *highest* willing buy price (`max_bid` on top; tie broken by earliest timestamp `FIFO`).\n- **Asks (Sellers):** Want the *lowest* willing sell price (`min_ask` on top; tie broken by earliest timestamp `FIFO`).\n- Whenever `Best Bid Price >= Best Ask Price` -> **Trade Match Executions fire** for `min(bidQty, askQty)`, emitting `ExecutionReport` trades continuously until `Best Bid < Best Ask` or quantity zeroes!\n\n2. **Optimal Order Book Data Structures (`O(1)` Cancel!):**\nWhy NOT store every open order solely inside a Heap? Because `cancelOrder(orderId)` requires scanning a binary heap in `O(N)`! **Fix:** Map `price -> DoublyLinkedList_of_Orders` inside a balanced **TreeMap (or Price Ladder Array)** + maintain **`orderId -> OrderNode*` HashMap** -> Cancel unlinks in exact **`O(1)`**!\n\n3. **Why In-Memory Sequencer Beats DB Locks:**\nIncoming orders pass **Pre-Trade Risk / Margin Check** (broker verifies buyer holds `qty * price` frozen in cash wallet!) -> sequence onto **Partitioned Symbol Ring Buffer** -> Single-writer Matching Engine updates in-memory Order Book in **microseconds**, logs deterministic `OrderEvent` to durable WAL / Raft standby replica -> **TradeSettler** moves cash/shares cleanly post-trade!\n\n4. **Market Data Feed (`Order Book Top-5 Snapshots + Incremental Deltas`):**\nNever hammer trading engines directly from 2 million retail users refreshing charts! Separate **Market Data Publisher** converts execution ticks into compact WebSocket `Level 2` price-level deltas fanned out across edge WebSocket servers.",

    formalDefinition:
      "A **Stock Trading System HLD** combines **Pre-Trade Risk/Margin Validation** (broker gate), a **symbol-partitioned, single-writer deterministic Order Book Matching Engine** enforcing **Price-Time (FIFO) Priority**, **fault-tolerant Raft/WAL event replication**, asynchronous **T+1/Post-Trade Clearing**, and **low-latency WebSocket Market Data fan-out**.",

    howItWorks: [
      {
        step: "Step 1 — Pre-Trade Margin & Rate Guard (`Order Gateway`)",
        detail: "Broker verifies user session, circuit-breaker price bands (`+-10%`), and atomically locks required funds (`reserved_cash += price * qty`) inside Wallet DB so empty accounts cannot spam fake bids."
      },
      {
        step: "Step 2 — Deterministic Sequencing (`Ring Buffer` Per Symbol)",
        detail: "Assign strictly monotonic `seq_id` per Ticker (`TCS`, `INFY`), feeding the symbol's lock-free in-memory Matching Engine thread."
      },
      {
        step: "Step 3 — In-Memory Price-Time FIFO Match + WAL Replicate",
        detail: "Compare `Best Bid >= Best Ask` continuously; log resulting Trades cleanly into Raft/Aeron append journal (hot-standby replica reconstructs exact identical state!)."
      },
      {
        step: "Step 4 — Fan Out Ticks & Settle Balances Async",
        detail: "Market Data Service broadcasts compacted Price-Level updates over WebSockets to millions of watchers, while Settlement clears wallet/demat ownership cleanly!"
      }
    ],

    diagrams: [
      {
        title: "Stock Trading System — Symbol-Sharded Matching & Market Data Flow",
        caption: "Isolates Risk Check + Deterministic In-Memory Symbol Matchers from high-fanout Market Data WebSockets & Async Settlement.",
        walkthrough: "Look closely at the center: only the **Partitioned Matching Engine** orders trades (zero SQL locks during match!), replicating deterministically while emitting `TradeExecuted` & `QuoteTick` feeds.",
        chart: `flowchart TD
    subgraph HOT["Hot Order Execution Path (Microsecond Determinism)"]
      direction LR
      TR["Trader App\n(HTTPS / FIX)"] --> RSK["Order & Risk Gateway\n(Freeze Wallet Margin)"] --> SEQ["Symbol Sequencer\n(Ring Buffer / Raft)"] --> ME["In-Memory Order Book\n(1 Thread Per Ticker)"]
    end

    subgraph WARM["Post-Trade Settlement & Retail Market Data Fan-Out"]
      direction LR
      SET["Async Settlement Engine\n(Double-Entry Clearing)"]
      MD["Market Data Pub/Sub"] --> RET["Millions of Retail WS Watchers"]
    end

    ME -->|"TradeExecuted"| SET
    ME -->|"Level-2 Ticks"| MD

    classDef h fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef w fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef m fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class TR,RSK,SEQ h;
    class ME m;
    class SET,MD,RET w;`
      }
    ],

    caseStudyWalkthrough: {
      functionalRequirements: [
        "Place **Limit** & **Market** Buy/Sell orders and **Cancel / Modify** open unmatched orders in `O(1)`.",
        "Match crossing Bids and Asks fairly using **Price-Time (`FIFO`) Priority**.",
        "Broadcast live order-book quotes (`Bid/Ask` ticks) and fill notifications in real time cleanly."
      ],
      nonFunctionalRequirements: [
        "**Sub-millisecond Matching Engine Core Latency** with minimal tail jitter.",
        "**Strict Determinism & Zero Lost Trades:** Replaying input WAL must always reconstruct the exact same trades!",
        "**Strict Risk & Balance Integrity:** Reject insolvent orders *before* matching; freeze funds cleanly."
      ],
      assumptionsAndScope: [
        "*Illustrative exchange scale assumption:* `5,000` listed symbols, `100,000–500,000 orders/sec` burst across active tickers (e.g., market open `9:15 AM`), `2M` concurrent retail price watchers."
      ],
      capacityEstimation: [
        "**Core Order Rate (Illustrative):** `~100,000 orders/sec` across top 500 symbols; sharded by `symbol`, one busy symbol handles `~5,000–25,000 orders/sec` effortlessly on a single pinned CPU core (`< 5 microseconds/match` in C++)!",
        "**Market Data Outbound Fan-Out (True Bandwidth Spike):** `2,000,000` retail watchers receiving conflated `250 ms` tick updates (`~100 bytes/msg` = `800 MB/sec`) -> offloaded cleanly to horizontally scaled WebSocket edge fan-out servers!"
      ],
      apiDesign: [
        { method: "POST", endpoint: "/v1/orders", purpose: "Submit order (`symbol`, `side`, `type`, `price_paise`, `qty`, `Idempotency-Key`) -> Pre-trade Margin check." },
        { method: "DELETE", endpoint: "/v1/orders/{orderId}", purpose: "Cancel open order and unfreeze remaining reserved cash/shares." },
        { method: "WS", endpoint: "/ws/marketdata/{symbol}", purpose: "Stream conflated Level-1/Level-2 quote deltas cleanly to chart apps." }
      ],
      databaseSchema: [
        { entity: "order_journal (WAL / Raft Replicated Log)", fields: "seq_id PK, symbol, order_id, price_minor, qty, side, op_type", notes: "Append-only sequential event log reconstructing full in-memory Order Book on crash failover in < 1s!" },
        { entity: "orders_and_trades (PostgreSQL ACID)", fields: "trade_id PK, buy_order_id, sell_order_id, symbol, exec_price, exec_qty, settled_at", notes: "Written asynchronously/batched post-match for queries, taxes, and contract notes." },
        { entity: "wallets_and_holdings (ACID Ledger)", fields: "account_id PK, cash_available BIGINT, cash_reserved BIGINT", notes: "Pre-trade freezes `cash_reserved`; trade execution moves funds atomically." }
      ],
      components: [
        { name: "Pre-Trade Risk & Wallet Guard", responsibility: "Validates price circuit bounds, order throttling, and locks required cash/stock margin before sequencing." },
        { name: "Symbol Matching Engine (C++ / Ring Buffer)", responsibility: "Dedicated single-threaded in-memory Bid/Ask Price-Time Book per Ticker symbol cleanly." },
        { name: "Market Data Conflator & WS Edges", responsibility: "Downsamples rapid microsecond exchange ticks into clean 100–250ms WebSocket snapshots for retail UIs." },
        { name: "Clearing & Double-Entry Settlement", responsibility: "Commits permanent ledger transfers and demat holdings post-execution." }
      ],
      requestFlows: [
        {
          flowName: "Limit Buy Crossing Ask + Market Data Tick",
          steps: [
            "1. Trader submits Buy `100 shares @ ₹500` (`Idempotency-Key`) -> Risk Gateway freezes `₹50,000` inside `cash_reserved`.",
            "2. Ring Buffer feeds `seq_id` into `RELIANCE` Matching Engine thread in RAM.",
            "3. Engine peeks Lowest Ask (`Seller: 60 shares @ ₹498`): matches **60 shares @ ₹498** (Price-Time rule executes at resting maker's `₹498` price!), leaving `40 shares @ ₹500` resting inside Bid FIFO queue.",
            "4. WAL replicates event -> Settlement transfers shares/cash + refunds ₹2 price improvement per share (`60 × ₹2`), while Market Data pushes updated `Bid=₹500`!"
          ]
        }
      ],
      scalingStrategy: [
        "Partition Matching Engines strictly by **Ticker Symbol (`TCS`, `AAPL`, `RELIANCE`)** across dedicated pinned CPU servers since trades on `TCS` never interact with `INFY`!",
        "Scale **Market Data WebSocket Edges** & **Pre-Trade Auth/API Gateways** horizontally cleanly."
      ],
      cachingStrategy: [
        "Entire active **Order Book** for every symbol lives natively **in-RAM** (L1 cache friendly flat arrays / TreeMap+DLL — `0` cache-miss hops during matching!).",
        "Retail Chart Views read **conflated snapshots** cached in Redis/Edge WS rather than querying historical books."
      ],
      failureHandling: [
        "**Matching Node Crash:** Active-Passive **Raft / Aeron Hot-Standby** replica holds exact deterministic Order Book state in RAM ready to assume symbol matching cleanly within milliseconds!",
        "**Market Open Flash Spike (9:15 AM):** Bounded Sequencer Ring Buffers enforce Backpressure (`429`) and Broker Rate Limits cleanly instead of crashing memory."
      ],
      bottlenecks: [
        "**2M Retail Market Watchers Choking Core Matchers:** Decouple completely via Market Data Conflator (conflate 50 microsecond ticks inside 100ms into 1 UI frame!).",
        "**Slow `O(N)` Heap Cancellation:** Never remove arbitrary order IDs by linear heap scan—use **HashMap + Doubly Linked List per Price Level** (`O(1)` unlinking!)."
      ],
      securityAndReliability: [
        "Strict **Idempotency Keys**, **Price Collar Validation** (stops accidental 'fat-finger' `₹5,000` buy on `₹50` stock!), and TLS 1.3 + Signed Auth tokens everywhere."
      ],
      futureImprovements: [
        "Add Stop-Loss / Trailing Stop trigger books and Smart Order Routing across multiple exchanges."
      ]
    },

    practicalExample: {
      scenario:
        "Implementing a deterministic **Price-Time (`FIFO`) Limit Order Book Matching Engine** in C++ and Python.",
      walkthrough:
        "Notice how Bids iterate highest-price-first (`std::greater<int>`) and Asks iterate lowest-price-first, popping FIFO order quantities cleanly from the front of each price level's `deque`!",
      multiLangExamples: [
        {
          title: "Price-Time Priority Limit Order Book (C++ / Python)",
          description: "Matches crossing Limit Buy and Sell orders cleanly in deterministic FIFO price-time order.",
          languageNote:
            "Production exchanges optimize price levels with intrusive Doubly Linked Lists + `unordered_map<orderId, Node*>` so cancel runs in strict `O(1)` without deque scans.",
          languages: {
            cpp: {
              title: "order_book_matcher.cpp — Deterministic FIFO Match Engine",
              code: `#include <algorithm>
#include <deque>
#include <functional>
#include <iostream>
#include <map>
#include <vector>

struct Order { int id; int pricePaise; int qty; };
struct Trade { int buyId; int sellId; int pricePaise; int qty; };

class SymbolOrderBook {
  std::map<int, std::deque<Order>, std::greater<int>> bids; // Highest bid first
  std::map<int, std::deque<Order>> asks;                    // Lowest ask first

public:
  std::vector<Trade> submitBuy(int id, int pricePaise, int qty) {
    std::vector<Trade> fills;
    while (qty > 0 && !asks.empty() && asks.begin()->first <= pricePaise) {
      auto levelIt = asks.begin();
      auto& q = levelIt->second;
      while (qty > 0 && !q.empty()) {
        Order& restingAsk = q.front(); // Time FIFO at best ask!
        int fillQty = std::min(qty, restingAsk.qty);
        fills.push_back({id, restingAsk.id, restingAsk.pricePaise, fillQty});
        qty -= fillQty;
        restingAsk.qty -= fillQty;
        if (restingAsk.qty == 0) q.pop_front();
      }
      if (q.empty()) asks.erase(levelIt);
    }
    if (qty > 0) bids[pricePaise].push_back({id, pricePaise, qty});
    return fills;
  }

  void addRestingSell(int id, int pricePaise, int qty) {
    asks[pricePaise].push_back({id, pricePaise, qty});
  }
};`,
              explanation: "Checks `asks.begin()->first <= pricePaise`, fills oldest resting ask (`q.front()`) at the resting maker's ask price, and leaves remaining unfilled buy shares resting in `bids`.",
              keyLines: [
                "`std::greater<int>` keeps highest bid cleanly at `bids.begin()`.",
                "Execution price matches `restingAsk.pricePaise` (standard Price-Time priority fairness!)."
              ]
            },
            python: {
              title: "order_book_matcher.py — Price-Time Priority Matcher",
              code: `from collections import defaultdict, deque


class SimpleOrderBook:
    def __init__(self):
        self.bids: dict[int, deque] = defaultdict(deque)  # price -> FIFO orders
        self.asks: dict[int, deque] = defaultdict(deque)

    def submit_buy(self, order_id: int, limit_price: int, qty: int) -> list[dict]:
        trades = []
        # Walk asks strictly lowest price first, oldest order FIFO first
        for ask_price in sorted(list(self.asks.keys())):
            if ask_price > limit_price or qty == 0:
                break
            fifo = self.asks[ask_price]
            while fifo and qty > 0:
                ask_id, ask_qty = fifo[0]
                matched = min(qty, ask_qty)
                trades.append({"buy": order_id, "sell": ask_id, "price": ask_price, "qty": matched})
                qty -= matched
                if ask_qty == matched:
                    fifo.popleft()
                else:
                    fifo[0] = (ask_id, ask_qty - matched)
            if not fifo:
                del self.asks[ask_price]
        if qty > 0:
            self.bids[limit_price].append((order_id, qty))
        return trades`,
              explanation: "Concise readable demonstration of FIFO Price-Time matching cleanly filling crossing asks and queuing remaining unfilled quantity.",
              keyLines: [
                "Crossing fills execute at the resting order's price (`ask_price`), strictly preserving maker priority."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Match Live Stock Orders Inside SQL Row-Lock Transactions",
        problem: "Attempting `SELECT ... ORDER BY price, time FOR UPDATE` inside SQL on 50,000 orders/sec stalls on disk fsyncs and database row locks!",
        languageNote: "Keep core matching strictly in **single-writer in-memory symbol shards** backed by WAL/Raft logs; settle DB Ledgers post-match.",
        languages: {
          python: {
            badTitle: "SQL DB Table Matching (Lock Contention Collapse)",
            badCode: `with db.transaction():
    # Locks all matching rows on disk -> ~200 matches/sec collapse!
    ask = db.query("SELECT * FROM asks WHERE price <= %s FOR UPDATE LIMIT 1", (price,))`,
            whyBad: "Disk latency & SQL mutex deadlocks ruin exchange fairness and latency.",
            goodTitle: "In-Memory Symbol Engine + Async DB Settlement",
            goodCode: `trades = in_memory_book[symbol].submit_buy(order_id, price, qty)
wal_journal.append_sync(trades)  # Deterministic fast append -> async DB clear!`,
            whyGood: "Sub-millisecond matching determinism + durable Raft replay recovery.",
            keyLines: [
              "LMAX Disruptor / symbol-partitioned engines handle 100k+ matches/sec on 1 thread cleanly."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "NASDAQ / NSE / LMAX Exchange & Zerodha Broker Architecture",
        description: "Brokers (**Zerodha/Robinhood**) run user margin/risk guards (`ACID`), while Exchanges execute **Partitioned Single-Writer Deterministic In-Memory Matching Engines** (like LMAX Disruptor) and conflate high-frequency WebSocket quotes cleanly for retail viewers!"
      }
    ],

    advantages: [
      "Eliminates lock contention and thread jitter cleanly inside the matching core.",
      "Deterministic replay WAL ensures bit-exact disaster recovery."
    ],

    limitations: [
      "All active open order books for assigned symbols must fit comfortably in RAM (easily true for financial books!) and require careful Raft/standby replication."
    ],

    tradeOffs: [
      "**Price-Time FIFO vs Pro-Rata:** Equities/Crypto exchanges use **Price-Time FIFO** (fair to fast early orders); some futures options markets use Pro-Rata weighting larger sizes."
    ],

    comparisons: [
      {
        title: "Stock Trading System Architectural Separation",
        headers: ["Layer", "Execution Model", "Consistency", "Throughput & Latency"],
        rows: [
          ["**Risk & Margin Gate**", "Stateless API + ACID Cash Wallet DB", "Strict **ACID** freeze", "Millisecond guard"],
          ["**Core Matching Engine**", "**Single-Writer RAM Symbol Shard** + WAL", "Strict **Deterministic FIFO**", "**Microseconds** (`100k+ ops/sec`)"],
          ["**Settlement & Clearing**", "Kafka Async -> Double-Entry Ledger", "Strict **ACID** (`DEBIT=CREDIT`)", "Milliseconds / T+1"],
          ["**Retail Quotes Feed**", "Conflated **WebSocket** Edge Tiers", "Eventual 100ms snapshots", "`Millions` concurrent viewers"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking you scale a Matching Engine by throwing 32 threads onto the SAME stock's Order Book with mutexes—locks actually *make it slower* due to cache-line bouncing; shard cleanly **1 single-writer thread per Symbol** instead!",
      "Forgetting **Pre-Trade Fund/Share Freezing (`cash_reserved`)** before matching—otherwise one trader submits 100 simultaneous ₹1 Lakh buy orders with only ₹1 Lakh total balance!",
      "Ignoring `O(1)` cancellation data structures (**Price Tree/Map -> DLL + `orderId -> Node*` Map**)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Architecture",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why do low-latency Matching Engines prefer a single-threaded loop per Stock Ticker over multi-threaded mutex locks on one shared book?",
        hint: "Zero mutex contention, zero context-switch cache thrashing, strictly deterministic FIFO Price-Time ordering, and bit-exact WAL crash replay."
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full HLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a Stock Trading System: explain Pre-Trade Risk & Margin freezing, Limit Order Book data structures (`Price-Time FIFO`, `O(1)` cancel), Symbol Sharding + Ring Buffer, Raft failover, and WebSocket Market Data conflation.",
        hint: "Include Order Flow architecture, `max_bid` / `min_ask` + DLL + `orderId` map,WAL replication, async Double-Entry Settlement, and Market Data fan-out."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What data structure allows an Order Book to match best prices AND cancel any `orderId` in `O(1)`?",
          answer:
            "Store a **Price Map (`TreeMap` max-Bids / min-Asks)** mapping each price level to a **Doubly Linked List** (FIFO time order) plus a **`HashMap<orderId, Node*>`** so cancellation jumps straight to the node and unlinks in `O(1)`."
        }
      ],
      fiveMark: `**Stock Trading Matching & Fan-Out HLD:**
1. **Pre-Trade Risk Check:** Gateway verifies price circuit limits and atomically freezes \`cash_reserved\` inside ACID Wallet DB before routing an order.
2. **Symbol-Partitioned Matching Engine:** Each ticker (\`TCS\`, \`INFY\`) owns 1 dedicated single-threaded in-memory Order Book fed via a sequenced Ring Buffer (\`Price-Time FIFO\`), logging every match to Raft WAL for instant standby failover—achieving microsecond latency without locks!
3. **Async Settlement & Market Data:** Post-match events clear Ledger balances asynchronously and conflate ticks onto horizontally scaled WebSocket edges.`,
      tenMark: `**1. Scope & Non-Functional Requirements:**
Sub-millisecond matching determinism, strict fairness (**Price-Time FIFO**), zero insolvent orders, and millions of live retail quote watchers.

**2. System Components:**
- **Risk/Wallet Gate:** ACID balance reserve preventing multi-order overspending.
- **Sequencer & Matching Engine:** Sharded cleanly per symbol (\`1 ticker = 1 single-writer CPU loop + WAL/Raft standby\`). Uses \`TreeMap<Price, DLL> + HashMap<orderId, Node*>\` for \`O(1)\` cancels and best-price fills.
- **Clearing & Market Data:** Decoupled downstream Double-Entry settlement + conflated WebSocket edges serving 250ms UI deltas safely.

**3. Summary:**
Decoupling pre-trade ACID locking, lock-free deterministic RAM matching, and high-fanout WS delivery gives both strict financial safety and microsecond performance.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Stock Trading HLD: Risk Gate freezes margin (`ACID`) -> Symbol-partitioned Ring Buffer -> Single-writer RAM Order Book (`Price-Time FIFO`, `TreeMap<Price, DLL> + orderId Map` = `O(1)` cancel!) + Raft WAL -> Async Double-Entry Settlement & Conflated Market Data WS.",
      keyDefinitions: [
        { term: "Price-Time Priority (FIFO)", definition: "Best Bid/Ask matches first; identical prices break ties by earliest arrival time." },
        { term: "Symbol Sharding", definition: "Isolating each stock ticker onto its own deterministic single-writer matching thread." },
        { term: "Tick Conflation", definition: "Collapsing rapid intermediate microsecond order-book changes into smooth periodic UI deltas." }
      ],
      keyPoints: [
        "Never match live high-frequency orders inside SQL locks.",
        "Always reserve/freeze user wallet funds BEFORE forwarding to the Matching Engine."
      ],
      keyDifferences: [
        "Matching Core (Lock-free RAM single-writer microsecond determinism) vs Settlement Ledger (ACID Double-Entry)."
      ]
    },

    references: [
      {
        title: "The LMAX Architecture & Exchange Matching Engine Internals",
        publisher: "Martin Fowler / LMAX Exchange",
        note: "Seminal architecture explaining Ring Buffers, single-writer determinism, and event sourcing."
      }
    ]
  },

  relatedTopics: ["unit-5-2", "unit-3-2", "unit-3-8", "unit-4-2"]
};

export default unit54;
