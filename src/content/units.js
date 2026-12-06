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
  "unit-2-5": ["factory method", "abstract factory", "creational", "family"],
  "unit-2-6": ["adapter", "decorator", "proxy", "wrapper"],
  "unit-2-7": ["strategy", "observer", "command", "comparison"],
  "unit-2-8": ["lld", "low level design", "tic tac toe", "chess", "elevator", "movie ticket booking", "bookmyshow"],
  "unit-2-9": ["parking lot", "lld", "allocation", "pricing"],
  "unit-2-10": ["atm", "state pattern", "chain of responsibility", "dispenser"],
  "unit-2-11": ["lru", "cache", "doubly linked list", "hashmap"],
  "unit-3-0": ["monolith", "monolithic", "n-tier", "layered", "microservices"],
  "unit-3-1": ["vertical scaling", "horizontal scaling", "scale up", "scale out", "stateless"],
  "unit-3-2": ["latency", "throughput", "p99", "tail latency", "littles law"],
  "unit-3-3": ["rest", "rpc", "grpc", "graphql", "websocket", "websockets"],
  "unit-3-4": ["l4", "l7", "layer 4", "layer 7", "load balancer", "reverse proxy", "tls termination"],
  "unit-3-5": ["round robin", "least connections", "consistent hashing", "virtual nodes"],
  "unit-3-6": ["cache aside", "read through", "write through", "write back", "write around", "redis", "memcached"],
  "unit-3-7": ["lru", "lfu", "eviction", "redis", "memcached"],
  "unit-3-8": ["acid", "base", "atomicity", "isolation", "eventual consistency"],
  "unit-3-9": ["cap", "cap theorem", "consistency", "availability", "partition tolerance", "cp", "ap"],
  "unit-3-10": ["replication", "sharding", "partitioning", "leader follower", "quorum"],
  "unit-4-0": ["nosql", "key value", "document", "column family", "graph database", "mongodb", "cassandra"],
  "unit-4-1": ["synchronous", "asynchronous", "sync", "async", "event driven", "worker"],
  "unit-4-2": ["rabbitmq", "kafka", "pub sub", "message queue", "partition", "consumer group"],
  "unit-4-3": ["backpressure", "dlq", "dead letter queue", "poison pill", "rate limit", "retry"],
  "unit-4-4": ["authentication", "authorization", "authn", "authz", "rbac", "abac"],
  "unit-4-5": ["session", "jwt", "token", "stateless", "cookie"],
  "unit-4-6": ["oauth", "oauth2", "oidc", "openid connect", "pkce", "id token"],
  "unit-4-7": ["https", "tls", "ssl", "handshake", "certificate", "pki"],
  "unit-5-0": ["food delivery", "swiggy", "zomato", "geohash", "dispatch", "eta"],
  "unit-5-1": ["ride sharing", "uber", "ola", "quadtree", "geospatial", "location matching"],
  "unit-5-2": ["payment", "idempotency", "double entry ledger", "stripe", "razorpay", "webhook"],
  "unit-5-3": ["url shortener", "tiny url", "base62", "redirect", "hash collision"],
  "unit-5-4": ["stock trading", "order book", "matching engine", "low latency", "fifo"],
  "unit-5-5": ["ecommerce", "e-commerce", "amazon", "inventory", "cart", "checkout", "catalog"],
  "unit-5-6": ["social media", "news feed", "fan out", "celebrity", "timeline", "instagram"],
  "unit-5-7": ["chat", "real time chat", "whatsapp", "websocket", "presence", "delivery receipt"]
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
