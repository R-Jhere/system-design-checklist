const unit211 = {
  id: "unit-2-11",
  unitId: "unit-2",
  title: "LRU Cache Design",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["lru cache", "lld", "hashmap", "doubly linked list", "o(1)", "eviction"],
  syllabusAlignment: [
    "LLD Case Study: LRU Cache Design",
    "O(1) get() and put() data structures & concurrency"
  ],

  sections: {
    introduction: {
      summary:
        "How does a cache answer **`get(key)` in O(1)**, update **`put(key, value)` in O(1)**, AND immediately know which item was untouched the longest so it can evict it in **O(1)** when full?\n\n**LRU (Least Recently Used) Cache Design** is the ultimate synthesis of data structures and clean Low-Level Design. Neither a HashMap alone nor a Linked List alone can hit `O(1)` across all operations—combining **HashMap + Doubly Linked List with dummy head/tail sentinels** unlocks strict `O(1)` everywhere!",
      learningObjectives: [
        "Explain clearly why HashMap alone fails `O(1)` eviction and why Linked List alone fails `O(1)` lookup.",
        "Design an `O(1)` **HashMap + Doubly Linked List (with dummy head/tail sentinels)** supporting `get()` and `put()`.",
        "Write clean working **C, C++, and Python** LRU Cache implementations without null-pointer edge-case bugs.",
        "Reason about **thread safety** (`mutex` / `shared_mutex` or sharded stripes) and extensions like **TTL expiration**."
      ]
    },

    prerequisites: [
      {
        topic: "Four OOP Pillars & LLD Design Process (unit-1-0, unit-2-8)",
        reason: "Encapsulating doubly-linked pointer manipulation cleanly inside private helpers prevents broken invariants."
      }
    ],

    whyNeeded: {
      problem:
        "RAM is small and expensive. When your cache hits capacity `C`, inserting item `C + 1` must kick out the item untouched the longest (*Least Recently Used*). Using a HashMap storing timestamps requires scanning all `N` keys (`O(N)`) to find the oldest entry! Using a Singly Linked List forces `O(N)` traversal to delete a node from the middle when promoting a cache hit!",
      solution:
        "Pairing a **HashMap (`key -> Node*`)** with a **Doubly Linked List** lets `get(key)` jump directly to any middle node in `O(1)` via the map, unlink it using `prev`/`next` pointers in `O(1)`, move it right next to `head` (MRU), and evict `tail->prev` (LRU) in `O(1)`!"
    },

    analogy: {
      title: "A Stack of Frequently Read Books on Your Desk With an Index Notebook",
      story:
        "Imagine 4 books fitting cleanly on a narrow shelf ordered left-to-right from **Most Recently Read (MRU)** on the left to **Least Recently Read (LRU)** on the right, plus an **Index Card Box** telling you the exact spot of any book instantly. When someone asks for Book B, the index lets you grab Book B straight out and place it at the **front-left** in one second. When a 5th new book arrives, whichever book currently sits at the **far right end** gets kicked off the shelf without scanning the other 4!",
      mapping:
        "**Index Card Box (`key -> location`)** = HashMap (`O(1)` find). **Left-to-right ordered shelf where middle items slide cleanly to front** = Doubly Linked List (`head` = MRU, `tail` = LRU)."
    },

    simpleExplanation:
      "Notice the magic trick that makes code bugs vanish: **Dummy `head` and Dummy `tail` sentinel nodes**!\n\n1. **Memory Structure:**\n- `unordered_map<Key, Node*> map` (or Python `dict`) gives `O(1)` jump straight to `Node*`.\n- **Doubly Linked List** keeps items strictly ordered: `[HEAD] <-> (MRU) <-> ... <-> (LRU) <-> [TAIL]`.\n- Because `head` and `tail` are permanent fake sentinels, `node->prev` and `node->next` are **NEVER `nullptr`** for any real data node—eliminating 90% of linked-list edge-case `if` checks!\n\n2. **Three Operations (All `O(1)`):**\n- **`get(key)`:** If missing in map, return `-1`. Otherwise, `unlink(node)`, `insertAtFront(node)` (right after `head`), and return `node->val`.\n- **`put(key, value)` on existing key:** Update `node->val = value`, `unlink(node)`, and `insertAtFront(node)` (counts as a recent use!).\n- **`put(key, value)` on new key:** If `size == capacity`, let `victim = tail->prev` (LRU!), `unlink(victim)`, erase `victim->key` from map, and free it. Allocate new `Node`, `insertAtFront(newNode)`, and store `map[key] = newNode`.",

    formalDefinition:
      "An **LRU (Least Recently Used) Cache** is a bounded-capacity key-value store that evicts the entry least recently accessed (`get` or `put`), typically implemented by combining a **Hash Table** (for `O(1)` key lookup) with a **Doubly Linked List** (for `O(1)` recency promotion and tail eviction).",

    howItWorks: [
      {
        step: "Step 1 — Allocate Permanent Dummy Sentinels (`head` & `tail`)",
        detail: "Link `head->next = tail` and `tail->prev = head`. Every real node always sits strictly between two valid non-null neighbors."
      },
      {
        step: "Step 2 — Promote Node on Every Hit (`unlink` + `insertAfterHead`)",
        detail: "Both `get()` hits and existing-key `put()` updates pull the node out via `prev->next = next; next->prev = prev` and attach it at `head->next` in `O(1)`."
      },
      {
        step: "Step 3 — Evict From `tail->prev` on Overflow",
        detail: "When inserting a new key while at full capacity, remove `tail->prev`, delete its `key` from the HashMap FIRST before freeing the node, then insert the new node at front."
      },
      {
        step: "Step 4 — Protect Concurrent Reads/Writes",
        detail: "Even `get()` mutates the linked list order! Therefore `get()` MUST acquire a write mutex (cannot use a read-only shared lock cleanly unless batching/sharding!)."
      }
    ],

    diagrams: [
      {
        title: "LRU Cache Internal Architecture — HashMap + Doubly Linked List",
        caption: "HashMap gives direct O(1) node pointers while dummy head/tail sentinels keep unlink and MRU promotion O(1).",
        walkthrough: "Look at `map['B']`: it jumps straight to Node B in O(1), unlinks B using its `prev`/`next`, moves B after `HEAD` (MRU), while overflow kicks out `TAIL.prev` (LRU).",
        chart: `flowchart TD
    subgraph MAP["HashMap (O(1) Direct Node Lookup)"]
      KA["Key A -> Node A"]
      KB["Key B -> Node B"]
      KC["Key C -> Node C"]
    end

    subgraph DLL["Doubly Linked List (MRU to LRU)"]
      HD["HEAD Sentinel"] --- NA["Node A (MRU)"]
      NA --- NB["Node B (Middle)"]
      NB --- NC["Node C (LRU)"]
      NC --- TL["TAIL Sentinel"]
    end

    KB -.->|"O(1) Ptr -> Unlink -> Move Front"| NA
    NC -.->|"Evict tail.prev on Full"| EV["Erase Key C & Free"]

    classDef m fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef n fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef s fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef e fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class KA,KB,KC m;
    class NA,NB,NC n;
    class HD,TL s;
    class EV e;`
      }
    ],

    practicalExample: {
      scenario:
        "Complete `O(1)` **LRU Cache** implementation across **C (intrusive DLL + fixed hash buckets), C++ (`std::list` + `std::unordered_map`), and Python (explicit DLL + dict, noting `OrderedDict`)**.",
      walkthrough:
        "Trace `put(1, 10) -> put(2, 20) -> get(1) -> put(3, 30)` with capacity 2: `get(1)` promotes key `1` to MRU, so `put(3, 30)` evicts key `2` (the LRU!), not key `1`!",
      multiLangExamples: [
        {
          title: "Complete O(1) LRU Cache (C / C++ / Python)",
          description: "Shows production pointer discipline across all 3 languages.",
          languageNote:
            "In C++, `std::list::splice` moves an iterator to the front in true O(1) zero-allocation time; Python's explicit DLL clarifies pointer mechanics (`collections.OrderedDict.move_to_end` wraps the exact same structure in C!).",
          languages: {
            c: {
              title: "lru_cache.c — Doubly Linked List + Open-Chained Hash Map",
              code: `#include <stdio.h>
#include <stdlib.h>

#define BUCKETS 128

typedef struct Node {
  int key, val;
  struct Node *prev, *next; // DLL recency pointers
  struct Node *hnext;       // Hash bucket chain
} Node;

typedef struct {
  int cap, size;
  Node *head, *tail; // Dummy sentinels eliminate NULL pointer edge cases!
  Node *table[BUCKETS];
} LRUCache;

static void unlink_node(Node *x) {
  x->prev->next = x->next;
  x->next->prev = x->prev;
}

static void insert_front(LRUCache *c, Node *x) {
  x->next = c->head->next;
  x->prev = c->head;
  c->head->next->prev = x;
  c->head->next = x;
}

static Node* hash_find(LRUCache *c, int key) {
  unsigned h = (unsigned)key % BUCKETS;
  for (Node *cur = c->table[h]; cur; cur = cur->hnext)
    if (cur->key == key) return cur;
  return NULL;
}

static void hash_remove(LRUCache *c, int key) {
  unsigned h = (unsigned)key % BUCKETS;
  Node **pp = &c->table[h];
  while (*pp) {
    if ((*pp)->key == key) { *pp = (*pp)->hnext; return; }
    pp = &(*pp)->hnext;
  }
}

LRUCache* lru_create(int cap) {
  LRUCache *c = calloc(1, sizeof(LRUCache));
  c->cap = cap;
  c->head = calloc(1, sizeof(Node));
  c->tail = calloc(1, sizeof(Node));
  c->head->next = c->tail;
  c->tail->prev = c->head;
  return c;
}

int lru_get(LRUCache *c, int key) {
  Node *n = hash_find(c, key);
  if (!n) return -1;
  unlink_node(n);
  insert_front(c, n);
  return n->val;
}

void lru_put(LRUCache *c, int key, int val) {
  Node *n = hash_find(c, key);
  if (n) { n->val = val; unlink_node(n); insert_front(c, n); return; }
  if (c->size == c->cap) {
    Node *lru = c->tail->prev;
    unlink_node(lru);
    hash_remove(c, lru->key); // Remove from hash table BEFORE free!
    free(lru);
    c->size--;
  }
  Node *fresh = calloc(1, sizeof(Node));
  fresh->key = key; fresh->val = val;
  insert_front(c, fresh);
  unsigned h = (unsigned)key % BUCKETS;
  fresh->hnext = c->table[h]; c->table[h] = fresh;
  c->size++;
}`,
              explanation: "Intrusive `Node` carries both DLL pointers (`prev`, `next`) and hash chain pointer (`hnext`), achieving zero-overhead `O(1)` operations in pure C.",
              keyLines: [
                "`head` and `tail` sentinels ensure `x->prev` and `x->next` are never `NULL` inside `unlink_node`.",
                "`hash_remove(c, lru->key)` must run BEFORE `free(lru)` so we never read freed memory."
              ]
            },
            cpp: {
              title: "lru_cache.cpp — O(1) With std::list::splice & unordered_map",
              code: `#include <list>
#include <unordered_map>
#include <utility>

class LRUCache {
  size_t capacity;
  std::list<std::pair<int, int>> dll; // front = MRU, back = LRU
  std::unordered_map<int, std::list<std::pair<int, int>>::iterator> map;

public:
  explicit LRUCache(size_t cap) : capacity(cap) {}

  int get(int key) {
    auto it = map.find(key);
    if (it == map.end()) return -1;
    // splice moves node to dll.begin() in strict O(1) without allocating memory!
    dll.splice(dll.begin(), dll, it->second);
    return it->second->second;
  }

  void put(int key, int value) {
    auto it = map.find(key);
    if (it != map.end()) {
      it->second->second = value;
      dll.splice(dll.begin(), dll, it->second);
      return;
    }
    if (dll.size() == capacity) {
      int lruKey = dll.back().first;
      map.erase(lruKey);
      dll.pop_back();
    }
    dll.emplace_front(key, value);
    map[key] = dll.begin();
  }
};`,
              explanation: "C++ `std::list::splice` relinks internal doubly-linked pointers directly to `dll.begin()` in `O(1)` without invalidating iterators!",
              keyLines: [
                "`dll.splice(dll.begin(), dll, it->second)` promotes MRU in pure O(1).",
                "`dll.back().first` identifies the LRU key cleanly for `map.erase(lruKey)`."
              ]
            },
            python: {
              title: "lru_cache.py — Explicit DLL + Dict (No Magic Shortcut)",
              code: `class Node:
    def __init__(self, key: int = 0, val: int = 0):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None


class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.map: dict[int, Node] = {}
        self.head = Node()  # Dummy MRU sentinel
        self.tail = Node()  # Dummy LRU sentinel
        self.head.next = self.tail
        self.tail.prev = self.head

    def _unlink(self, node: Node) -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    def _insert_front(self, node: Node) -> None:
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        node = self.map.get(key)
        if not node:
            return -1
        self._unlink(node)
        self._insert_front(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            node = self.map[key]
            node.val = value
            self._unlink(node)
            self._insert_front(node)
            return
        if len(self.map) == self.cap:
            lru = self.tail.prev
            self._unlink(lru)
            del self.map[lru.key]
        fresh = Node(key, value)
        self.map[key] = fresh
        self._insert_front(fresh)`,
              explanation: "Writing the explicit `Node` DLL shows examiners you truly understand `O(1)` unlink/insert mechanics (in production Python, `collections.OrderedDict` implements this exact design in C).",
              keyLines: [
                "Always guard `cap == 0` in edge tests and unlink `self.tail.prev` cleanly."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "O(1) Doubly Linked List + HashMap vs O(N) Timestamp Scan",
        problem: "Storing `{key: (val, lastAccessTimestamp)}` inside a HashMap gives O(1) `get()`, but finding the smallest timestamp on eviction scans all `N` keys (`O(N)`!).",
        languageNote: "Always verify BOTH `get` and `put`/eviction stay strictly `O(1)`.",
        languages: {
          cpp: {
            badTitle: "O(N) Eviction Scan via HashMap + Timestamps",
            badCode: `// get() is O(1), but eviction scans ALL keys -> O(N)!
int lruKey = -1; long oldest = LONG_MAX;
for (auto& [k, entry] : map) {
  if (entry.lastUsed < oldest) { oldest = entry.lastUsed; lruKey = k; }
}`,
            whyBad: "Under 1 million cached keys, a single eviction stalls the thread scanning 1,000,000 buckets.",
            goodTitle: "O(1) Direct Tail Eviction With Sentinels",
            goodCode: `int lruKey = dll.back().first; // Always the oldest node!
map.erase(lruKey);
dll.pop_back();`,
            whyGood: "Strict `O(1)` worst-case latency on every `get` AND every `put`.",
            keyLines: [
              "Space cost: 2 pointers per node + 1 map entry -> small constant factor for `O(1)` time."
            ]
          },
          python: {
            badTitle: "O(N) list.remove() or min() Scan",
            badCode: `order.remove(key)  # O(N) list scan on every cache hit!
order.append(key)`,
            whyBad: "`list.remove(key)` shifts elements linearly—slows down cache hits to `O(N)`!",
            goodTitle: "O(1) Explicit DLL / OrderedDict",
            goodCode: `self._unlink(node)       # O(1)
self._insert_front(node) # O(1)`,
            whyGood: "Zero scanning; pointer relink is 4 constant operations.",
            keyLines: [
              "Never use a Python `list` for LRU ordering in an interview!"
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "CPU Page Replacement, Redis `allkeys-lru` & Database Buffer Pools",
        description: "OS page tables, InnoDB/PostgreSQL buffer pools, and Redis memory eviction rely on LRU (or approximated sampled LRU in Redis to save pointer RAM!)."
      }
    ],

    advantages: [
      "Deterministic **O(1)** `get()`, `put()`, and eviction.",
      "Dummy head/tail sentinels simplify pointer manipulation dramatically."
    ],

    limitations: [
      "Each entry stores two extra pointers (`prev` & `next`), increasing per-key RAM overhead.",
      "Because **even `get()` mutates DLL order**, a naive single lock serializes concurrent reads (making read throughput bottleneck unless sharded!).",
      "Susceptible to **cache pollution** on sequential one-time scans (where **LFU** or **LRU-K** performs better)."
    ],

    tradeOffs: [
      "**Single Lock vs Sharded Striped Locks:** Split a 1-million-key cache into 64 independent sub-LRU shards (`shard = hash(key) % 64`) so 64 threads read/write in parallel with minimal contention!"
    ],

    comparisons: [
      {
        title: "Data Structure Choices for LRU Cache",
        headers: ["Design", "`get(key)`", "`put(key)` / Evict", "Verdict"],
        rows: [
          ["Array / Python `list` + Dict", "`O(N)` (`list.remove`)", "`O(N)`", "Too slow; shifts elements linearly"],
          ["HashMap + Timestamp counter", "`O(1)`", "`O(N)` eviction scan", "Too slow when evicting large caches"],
          ["Singly Linked List + HashMap", "`O(N)` (cannot find `prev` node to unlink!)", "`O(N)`", "Cannot delete arbitrary hit node in `O(1)` without `prev`"],
          ["**HashMap + Doubly Linked List**", "**`O(1)`**", "**`O(1)`**", "Standard optimal O(1) design!"]
        ]
      }
    ],

    commonMistakes: [
      "Using a **Singly** Linked List instead of a **Doubly** Linked List—on `get(middleNode)`, you need `node->prev` to unlink it in `O(1)`!",
      "Forgetting to update recency on `put(existingKey, newValue)`—updating an existing key ALSO counts as touching it recently (`MRU`)!",
      "Forgetting to erase the evicted key from the HashMap (`map.erase(lru->key)`), causing stale dangling map entries or over-capacity caches.",
      "Assuming read-write locks allow parallel `get()` calls—in strict LRU, `get()` writes pointers to promote MRU!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Data Structures",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why must an O(1) LRU Cache use a **Doubly** Linked List instead of a **Singly** Linked List?",
        hint: "On `get(key)`, HashMap gives a direct pointer to `node`, and unlinking `node` from the middle in `O(1)` requires accessing `node->prev`."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Concurrency & Edge Cases",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how dummy head/tail sentinels simplify LRU Cache implementation, and explain why `get()` creates a concurrency bottleneck in multi-threaded LRU caches.",
        hint: "Sentinels prevent NULL pointer checks; `get()` mutates DLL links so even reads need locking unless sharded/batched."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Full LLD + Code",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design and implement an O(1) LRU Cache (HashMap + Doubly Linked List diagram, step-by-step `get`/`put`/eviction trace, complete code, and thread-safety improvements).",
        hint: "Cover why HashMap + DLL is needed, draw `HEAD <-> MRU ... LRU <-> TAIL`, show C++/Python implementation, and mention sharding for concurrency."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How do dummy head and tail sentinels help in an LRU Cache?",
          answer:
            "Permanent dummy `head` and `tail` sentinel nodes ensure every real cache node always has non-null `prev` and `next` neighbors, eliminating boundary `NULL` pointer edge cases during unlinking and insertion."
        }
      ],
      fiveMark: `**LRU Cache Design (O(1) Time Complexity):**
1. **HashMap (\`key -> Node*\`):** Enables direct \`O(1)\` access to any cached node without scanning.
2. **Doubly Linked List (\`HEAD <-> MRU ... LRU <-> TAIL\`):** Tracks recency order cleanly so middle hits unlink in \`O(1)\` via \`node.prev\` and \`node.next\` and insert right after \`HEAD\`.
3. **Eviction:** When \`size == capacity\`, unlink \`TAIL.prev\`, delete its key from the HashMap, and insert the new node after \`HEAD\`.
4. **Concurrency Note:** Because \`get()\` mutates list pointers, guard access with locks—or shard into \`K\` independent buckets for parallel throughput.`,
      tenMark: `**1. Problem & Complexity Requirements:**
An LRU Cache bounds memory at capacity \`C\`, serving \`get(key)\` and \`put(key, val)\` in strict \`O(1)\` while evicting the least recently used entry upon overflow.

**2. Architecture (HashMap + Doubly Linked List):**
- **Why Both:** HashMap alone needs \`O(N)\` to find oldest timestamp; List alone needs \`O(N)\` to find a key; Singly Linked List cannot unlink a middle hit in \`O(1)\`. Together: \`HashMap\` finds the \`Node*\` in \`O(1)\` and \`Doubly Linked List\` relinks \`prev/next\` pointers in \`O(1)\`.
- **Dummy Sentinels:** \`head\` marks MRU end and \`tail\` marks LRU end so unlink/insert need zero null checks.

**3. Operation Walkthrough:**
- **\`get(key)\`:** Lookup in map -> if absent return \`-1\` -> unlink node -> insert right after \`head\` -> return value.
- **\`put(key, val)\`:** If present, overwrite value + move after \`head\`. If absent and full, remove \`tail.prev\`, erase its key from map, then insert new node after \`head\`.

**4. Production Scaling & Trade-Offs:**
To avoid single-lock bottlenecks (since \`get()\` writes list order), split into sharded hash stripes (\`hash(key) % shards\`) or approximate LRU (like Redis sampled eviction).`
    },

    quickRevision: {
      oneMinuteSummary:
        "LRU Cache = HashMap (`key -> Node*`) + Doubly Linked List with dummy `head` (MRU) and `tail` (LRU). Both `get()` and `put()` run in O(1); remember `get()` also mutates order!",
      keyDefinitions: [
        { term: "Sentinel Nodes", definition: "Dummy `head`/`tail` bounds eliminating NULL neighbor checks in DLL ops." },
        { term: "Sharded LRU", definition: "Splitting one LRU cache into `K` locked partitions to allow concurrent multi-core reads/writes." }
      ],
      keyPoints: [
        "Updating an existing key via `put()` MUST also promote it to MRU.",
        "Always erase evicted `tail->prev->key` from the HashMap before freeing node memory."
      ],
      keyDifferences: [
        "LRU (`evicts oldest access`, HashMap+DLL) vs LFU (`evicts lowest frequency`, covered in Unit 3)."
      ]
    },

    references: [
      {
        title: "Operating System Concepts & Caching Systems",
        publisher: "Silberschatz / Redis Documentation",
        note: "Exact LRU implementation vs Redis approximated sampled-LRU trade-off."
      }
    ]
  },

  relatedTopics: ["unit-3-7", "unit-3-6", "unit-2-8", "unit-2-9"]
};

export default unit211;
