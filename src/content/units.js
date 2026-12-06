export const UNITS = [
  {
    id: "unit-1",
    number: "01",
    title: "OOP & UML Fundamentals",
    color: "yellow",
    topics: [
      "Four OOP pillars with examples",
      "Inheritance vs Composition",
      "Clean Coding and Code Smells",
      "UML Class Diagram",
      "UML Sequence Diagram",
      "ER Diagram and Cardinality",
      "Machine Coding Process"
    ]
  },
  {
    id: "unit-2",
    number: "02",
    title: "SOLID, Design Patterns & LLD",
    color: "pink",
    topics: [
      "All five SOLID principles (SRP, OCP, LSP, ISP, DIP)",
      "All 11 Design Patterns (as per syllabus)",
      "Creational Design Patterns",
      "Structural Design Patterns",
      "Behavioral Design Patterns",
      "Factory Method vs Abstract Factory",
      "Adapter vs Decorator vs Proxy",
      "Strategy vs Observer vs Command",
      "LLD Design Process",
      "Parking Lot System Design",
      "ATM System Design",
      "LRU Cache Design"
    ]
  },
  {
    id: "unit-3",
    number: "03",
    title: "System Architecture & Distributed Systems",
    color: "blue",
    topics: [
      "Monolithic vs N-tier Architecture",
      "Vertical vs Horizontal Scaling",
      "Latency vs Throughput",
      "REST vs RPC vs GraphQL vs WebSockets",
      "L4 vs L7 Load Balancing",
      "Load Balancing Algorithms",
      "Five Caching Strategies",
      "LRU vs LFU",
      "ACID vs BASE",
      "CAP Theorem",
      "Replication vs Sharding"
    ]
  },
  {
    id: "unit-4",
    number: "04",
    title: "NoSQL, Messaging & Security",
    color: "green",
    topics: [
      "Four Types of NoSQL Databases",
      "Synchronous vs Asynchronous Processing",
      "RabbitMQ vs Kafka vs Pub/Sub",
      "Backpressure and Dead Letter Queue (DLQ)",
      "Authentication vs Authorization",
      "Session vs JWT",
      "OAuth 2.0 vs OIDC",
      "HTTPS and TLS"
    ]
  },
  {
    id: "unit-5",
    number: "05",
    title: "System Design Case Studies",
    color: "purple",
    topics: [
      "Food Delivery System",
      "Ride Sharing System",
      "Payment System",
      "URL Shortener",
      "Stock Trading System",
      "E-commerce System",
      "Social Media System",
      "Real-Time Chat System"
    ]
  }
];

export const TOPIC_KEYWORDS = {
  "unit-1-0": ["oop", "encapsulation", "abstraction", "inheritance", "polymorphism"],
  "unit-1-1": ["inheritance", "composition", "is-a", "has-a"],
  "unit-1-2": ["clean code", "code smells", "naming", "refactoring", "maintainable", "dry", "kiss"],
  "unit-1-3": ["uml", "class diagram", "association", "aggregation", "composition", "multiplicity"],
  "unit-1-4": ["uml", "sequence diagram", "lifeline", "activation"],
  "unit-1-5": ["erd", "er diagram", "cardinality", "entity", "relationship"],
  "unit-1-6": ["machine coding", "requirement analysis", "modular"],
  "unit-2-0": ["solid", "srp", "ocp", "lsp", "isp", "dip", "single responsibility", "open closed", "liskov", "interface segregation", "dependency inversion"],
  "unit-2-1": ["design patterns", "singleton", "factory", "abstract factory", "builder", "strategy", "observer", "command", "adapter", "decorator", "proxy", "bridge"],
  "unit-2-2": ["creational", "singleton", "factory method", "abstract factory", "builder"],
  "unit-2-3": ["structural", "adapter", "decorator", "proxy", "bridge"],
  "unit-2-4": ["behavioral", "strategy", "observer", "command"],
  "unit-2-8": ["lld", "low level design", "tic tac toe", "chess", "elevator", "movie ticket booking"],
  "unit-3-4": ["l4", "l7", "layer 4", "layer 7", "load balancer", "reverse proxy", "tls termination"],
  "unit-3-5": ["round robin", "least connections", "consistent hashing"],
  "unit-3-6": ["cache aside", "read through", "write through", "write back", "write around", "redis", "memcached"],
  "unit-3-7": ["lru", "lfu", "eviction", "redis", "memcached"]
};

export const ALL_TOPICS = UNITS.flatMap((unit) =>
  unit.topics.map((title, index) => {
    const id = `${unit.id}-${index}`;
    return {
      id,
      unitId: unit.id,
      unitNumber: unit.number,
      unitTitle: unit.title,
      unitColor: unit.color,
      indexInUnit: index,
      title,
      keywords: TOPIC_KEYWORDS[id] || []
    };
  })
);

export const ALL_IDS = ALL_TOPICS.map((topic) => topic.id);

export const UNIT_MAP = Object.fromEntries(UNITS.map((unit) => [unit.id, unit]));

export const TOPIC_MAP = Object.fromEntries(ALL_TOPICS.map((topic) => [topic.id, topic]));

export function getUnitById(unitId) {
  return UNIT_MAP[unitId] || null;
}

export function getTopicMeta(topicId) {
  return TOPIC_MAP[topicId] || null;
}

export function getAdjacentTopics(topicId) {
  const index = ALL_TOPICS.findIndex((topic) => topic.id === topicId);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ALL_TOPICS[index - 1] : null,
    next: index < ALL_TOPICS.length - 1 ? ALL_TOPICS[index + 1] : null
  };
}
