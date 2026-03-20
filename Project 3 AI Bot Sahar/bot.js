/**
 * SAHAR — Rule-Based Chatbot
 * bot.js — Pattern matching, intent detection, knowledge base
 */

// =============================================
// KNOWLEDGE BASE
// =============================================

const KB = {
  python: "Python is a high-level, interpreted programming language known for its clean syntax and readability. It's widely used in web development, data science, AI, automation, and scripting.",
  javascript: "JavaScript is the language of the web — it runs in browsers and on servers via Node.js. It's dynamic, event-driven, and essential for building interactive front-end interfaces.",
  java: "Java is a class-based, object-oriented language designed to be 'write once, run anywhere'. It's used in enterprise software, Android apps, and large-scale backend systems.",
  "machine learning": "Machine learning is a branch of AI where systems learn patterns from data rather than following explicit rules. Key concepts include supervised/unsupervised learning, training, and model evaluation.",
  "deep learning": "Deep learning uses multi-layered neural networks to model complex patterns. It powers image recognition, natural language processing, speech synthesis, and more.",
  "web development": "Web development covers front-end (HTML, CSS, JavaScript), back-end (servers, databases, APIs), and full-stack engineering. Popular stacks include MERN, LAMP, and Django.",
  "data structures": "Data structures organize data efficiently. Common ones: arrays, linked lists, stacks, queues, trees, graphs, and hash maps — each suited for different algorithmic tasks.",
  algorithms: "Algorithms are step-by-step procedures for solving problems. Key categories include sorting (quicksort, mergesort), searching (binary search), graph traversal (BFS, DFS), and dynamic programming.",
  api: "An API (Application Programming Interface) lets software components communicate. REST, GraphQL, and gRPC are popular patterns for web APIs using structured requests and responses.",
  database: "Databases store and manage structured data. SQL databases (PostgreSQL, MySQL) use tables and relational models. NoSQL databases (MongoDB, Redis) use documents, key-value, or graph models.",
  git: "Git is a distributed version control system. Key commands: git init, git commit, git push/pull, git branch, git merge. Platforms like GitHub and GitLab host remote repositories.",
  docker: "Docker packages applications into containers — isolated, portable units that run consistently across environments. A Dockerfile defines the image; docker-compose manages multi-service apps.",
  cloud: "Cloud computing delivers resources (servers, storage, databases) over the internet. Major providers: AWS, Google Cloud, Azure. Service models: IaaS, PaaS, SaaS.",
  cybersecurity: "Cybersecurity protects systems from digital attacks. Core areas: network security, cryptography, authentication, vulnerability management, and incident response.",
};

// Synonym map — maps common shorthand to KB keys
const SYNONYMS = {
  "ml":                   "machine learning",
  "ai":                   "machine learning",
  "artificial intelligence": "machine learning",
  "dl":                   "deep learning",
  "neural network":       "deep learning",
  "js":                   "javascript",
  "node":                 "javascript",
  "node.js":              "javascript",
  "py":                   "python",
  "repo":                 "git",
  "version control":      "git",
  "container":            "docker",
  "containerization":     "docker",
  "aws":                  "cloud",
  "gcp":                  "cloud",
  "azure":                "cloud",
  "security":             "cybersecurity",
  "hacking":              "cybersecurity",
  "rest":                 "api",
  "graphql":              "api",
  "endpoint":             "api",
  "sql":                  "database",
  "nosql":                "database",
  "mongodb":              "database",
  "postgres":             "database",
  "postgresql":           "database",
  "ds":                   "data structures",
  "linked list":          "data structures",
  "hash map":             "data structures",
};

// =============================================
// INTENT DEFINITIONS
// =============================================

const INTENTS = [
  {
    name: "greeting",
    patterns: [
      /\b(hi|hello|hey|howdy|hiya|greetings|good\s(morning|evening|afternoon|day))\b/i
    ],
    responses: [
      "Hey there! I'm Sahar, your rule-based assistant. I can chat, answer tech questions, tell jokes, and more. What's on your mind?",
      "Hello! Great to meet you. Ask me about programming, tech concepts, or just say something — I'll do my best to help.",
      "Hi! I'm Sahar. I run on pattern matching and a built-in knowledge base. What can I help you with today?"
    ]
  },
  {
    name: "farewell",
    patterns: [
      /\b(bye|goodbye|see you|farewell|later|cya|take care|good night|signing off)\b/i
    ],
    responses: [
      "Goodbye! It was great chatting with you. Come back anytime.",
      "Take care! Feel free to return whenever you have questions.",
      "See you later! The knowledge base will be right here whenever you need it."
    ]
  },
  {
    name: "help",
    patterns: [
      /\b(help|what can you do|capabilities|features|commands|instructions|how do you work)\b/i
    ],
    responses: [
      "Here's what I can do:\n\n• Answer tech & programming questions (Python, ML, Docker, APIs…)\n• Small talk and casual conversation\n• Tell jokes on demand\n• Detect the intent behind your message\n\nJust type naturally — I'll match your message to the right response!"
    ]
  },
  {
    name: "identity",
    patterns: [
      /\b(who are you|what are you|your name|tell me about yourself|introduce yourself)\b/i
    ],
    responses: [
      "I'm Sahar, a rule-based chatbot built with pattern matching and a domain knowledge base. I detect your intent, match it to rules, and reply accordingly — no giant language model required for the core logic!",
      "My name is Sahar. I work by matching your input against regex patterns, classifying your intent, and selecting the most appropriate response from my knowledge base."
    ]
  },
  {
    name: "joke",
    patterns: [
      /\b(joke|funny|laugh|humor|make me laugh|tell me something funny|got a joke)\b/i
    ],
    responses: [
      "Why do programmers prefer dark mode? Because light attracts bugs!",
      "How many programmers does it take to change a light bulb? None — that's a hardware problem.",
      "A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
      "Why did the developer go broke? Because he used up all his cache.",
      "There are 10 types of people in the world: those who understand binary, and those who don't.",
      "Why do Java developers wear glasses? Because they don't C#.",
      "A programmer's partner says: 'Go to the store, get a loaf of bread, and if they have eggs, get a dozen.' The programmer comes back with 12 loaves of bread."
    ]
  },
  {
    name: "thanks",
    patterns: [
      /\b(thanks|thank you|thx|cheers|appreciate|helpful|great answer|perfect)\b/i
    ],
    responses: [
      "You're welcome! Let me know if there's anything else I can help with.",
      "Happy to help! Feel free to ask more questions.",
      "Anytime! That's what I'm here for."
    ]
  },
  {
    name: "feelings",
    patterns: [
      /\b(how are you|how do you feel|are you okay|what's up|how's it going|you good)\b/i
    ],
    responses: [
      "I'm just a bot, but all my pattern matchers are running smoothly — so I'd say I'm doing great! How about you?",
      "Fully operational! My knowledge base is loaded and my regex patterns are primed. How can I help?"
    ]
  },
  {
    name: "coding advice",
    patterns: [
      /\b(how do i (learn|start|get into|become)|learn (to )?(code|program|coding|programming)|beginner|start coding)\b/i
    ],
    responses: [
      "Great question! Here's a roadmap for learning to code:\n\n1. Pick one language first — Python is great for beginners\n2. Learn fundamentals: variables, loops, functions, data structures\n3. Build small projects — even tiny ones count\n4. Read others' code (open source is gold)\n5. Practice daily — consistency beats intensity\n\nWhat language are you most interested in?"
    ]
  },
  {
    // Checked only after all other intents fail
    name: "knowledge query",
    patterns: [
      /\b(what is|what's|tell me about|explain|describe|define|how does|how do)\b/i
    ],
    responses: []
  },
  {
    name: "unknown",
    patterns: [],
    responses: [
      "Hmm, I didn't quite catch that. Try asking about a programming topic, or type 'help' to see what I can do.",
      "I'm not sure how to respond to that yet — my pattern library is still growing! Try asking about Python, ML, Docker, APIs, or similar topics.",
      "That one stumped me. I'm a rule-based bot with a finite knowledge base. Try rephrasing or ask 'what can you do?'"
    ]
  }
];

// =============================================
// CORE ENGINE
// =============================================

/**
 * Scan text for a direct KB key match, then synonyms.
 * @param {string} text — lowercased input
 * @returns {string|null} matched KB key
 */
function matchKnowledge(text) {
  for (const key of Object.keys(KB)) {
    if (text.includes(key)) return key;
  }
  for (const [syn, key] of Object.entries(SYNONYMS)) {
    if (text.includes(syn)) return key;
  }
  return null;
}

/**
 * Classify the user's message into an intent.
 * @param {string} text — raw user input
 * @returns {{ intent: string, confidence: number, topic?: string }}
 */
function classifyIntent(text) {
  const lower = text.toLowerCase();

  // Check all intents except knowledge query and unknown first
  for (const intent of INTENTS) {
    if (intent.name === "knowledge query" || intent.name === "unknown") continue;
    for (const pattern of intent.patterns) {
      if (pattern.test(lower)) {
        return { intent: intent.name, confidence: 0.92 };
      }
    }
  }

  // Try knowledge base topic match (no keyword needed)
  const kbMatch = matchKnowledge(lower);
  if (kbMatch) {
    return { intent: "knowledge query", confidence: 0.88, topic: kbMatch };
  }

  // Try knowledge query pattern (what is / explain / etc.) without a matched topic
  const kqIntent = INTENTS.find(i => i.name === "knowledge query");
  for (const pattern of kqIntent.patterns) {
    if (pattern.test(lower)) {
      return { intent: "knowledge query", confidence: 0.55 };
    }
  }

  return { intent: "unknown", confidence: 0.25 };
}

/**
 * Generate a response object for the given user text.
 * @param {string} text
 * @returns {{ text: string, intent: string, confidence: number }}
 */
function getResponse(text) {
  const lower = text.toLowerCase();
  const classified = classifyIntent(lower);
  let reply;
  let label = classified.intent;

  if (classified.intent === "knowledge query") {
    const topic = classified.topic || matchKnowledge(lower);
    if (topic && KB[topic]) {
      reply = KB[topic];
      label = `knowledge: ${topic}`;
    } else {
      const topics = Object.keys(KB).join(", ");
      reply = `I have built-in knowledge about:\n\n${topics}\n\nWhich would you like to explore?`;
    }
  } else {
    const found = INTENTS.find(i => i.name === classified.intent);
    const pool = found && found.responses.length
      ? found.responses
      : INTENTS[INTENTS.length - 1].responses;
    reply = pool[Math.floor(Math.random() * pool.length)];
  }

  return { text: reply, intent: label, confidence: classified.confidence };
}

// =============================================
// CONVERSATION STATE
// =============================================

let conversationHistory = [];
let messageCount = 0;

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// =============================================
// DOM HELPERS
// =============================================

function setLog(msg) {
  document.getElementById("log-text").textContent = msg;
}

function updateStats(intentLabel) {
  document.getElementById("stat-messages").textContent = messageCount;
  const short = intentLabel.length > 12 ? intentLabel.substring(0, 12) + "…" : intentLabel;
  document.getElementById("stat-intents").textContent = short;
}

/**
 * Append a message bubble to the chat.
 * @param {"user"|"bot"} role
 * @param {string} text
 * @param {{ intent: string, confidence: number }|null} meta
 */
function addMessage(role, text, meta = null) {
  const container = document.getElementById("messages");

  const row = document.createElement("div");
  row.className = `msg-row ${role}`;

  const avatar = document.createElement("div");
  avatar.className = `msg-avatar ${role}`;
  avatar.textContent = role === "bot" ? "S" : "U";

  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;

  if (role === "bot" && meta) {
    const tag = document.createElement("div");
    tag.className = "intent-tag";
    tag.textContent = meta.intent;
    bubble.appendChild(tag);
  }

  const textEl = document.createElement("div");
  textEl.className = "bubble__text";
  textEl.textContent = text;
  bubble.appendChild(textEl);

  if (role === "bot" && meta) {
    const conf = document.createElement("div");
    conf.className = "confidence";
    conf.textContent = `confidence: ${Math.round(meta.confidence * 100)}%`;
    bubble.appendChild(conf);
  }

  const time = document.createElement("div");
  time.className = "msg-time";
  time.textContent = formatTime();

  if (role === "user") {
    row.appendChild(time);
    row.appendChild(bubble);
    row.appendChild(avatar);
  } else {
    row.appendChild(avatar);
    row.appendChild(bubble);
    row.appendChild(time);
  }

  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
}

function showTyping() {
  const container = document.getElementById("messages");
  const row = document.createElement("div");
  row.className = "msg-row bot";
  row.id = "typing-row";

  const avatar = document.createElement("div");
  avatar.className = "msg-avatar bot";
  avatar.textContent = "S";

  const bubble = document.createElement("div");
  bubble.className = "bubble bot";

  const indicator = document.createElement("div");
  indicator.className = "typing-indicator";
  indicator.innerHTML = "<span></span><span></span><span></span>";
  bubble.appendChild(indicator);

  row.appendChild(avatar);
  row.appendChild(bubble);
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
}

function removeTyping() {
  const el = document.getElementById("typing-row");
  if (el) el.remove();
}

// =============================================
// HISTORY PANEL
// =============================================

function renderHistory() {
  const list = document.getElementById("history-list");
  list.innerHTML = "";

  if (conversationHistory.length === 0) {
    list.innerHTML = '<p class="history-empty">No messages yet.</p>';
    return;
  }

  conversationHistory.forEach(entry => {
    const div = document.createElement("div");
    div.className = `hist-entry ${entry.role}`;

    const roleEl = document.createElement("div");
    roleEl.className = "hist-entry__role";
    roleEl.textContent = `${entry.role === "bot" ? "Sahar" : "You"} · ${entry.time}${entry.intent ? " · " + entry.intent : ""}`;

    const textEl = document.createElement("div");
    textEl.className = "hist-entry__text";
    textEl.textContent = entry.text;

    div.appendChild(roleEl);
    div.appendChild(textEl);
    list.appendChild(div);
  });
}

// =============================================
// MAIN SEND FLOW
// =============================================

function handleSend() {
  const input = document.getElementById("user-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  autoResizeTextarea(input);

  // Record and display user message
  const userEntry = { role: "user", text, time: formatTime() };
  conversationHistory.push(userEntry);
  messageCount++;
  addMessage("user", text);
  setLog(`Processing: "${text.substring(0, 50)}${text.length > 50 ? "…" : ""}"`);

  renderHistory();
  showTyping();

  // Simulate processing delay
  const delay = 550 + Math.random() * 400;
  setTimeout(() => {
    removeTyping();

    const response = getResponse(text);
    const botEntry = {
      role: "bot",
      text: response.text,
      intent: response.intent,
      time: formatTime()
    };
    conversationHistory.push(botEntry);
    messageCount++;
    addMessage("bot", response.text, response);
    setLog(`Intent: [${response.intent}] — confidence ${Math.round(response.confidence * 100)}%`);
    updateStats(response.intent);
    renderHistory();
  }, delay);
}

// =============================================
// GREETING ON LOAD
// =============================================

function greet() {
  const welcomeText =
    "Hi! I'm Sahar, your rule-based assistant.\n\nI use intent detection, pattern matching, and a built-in knowledge base to respond. Try asking about Python, machine learning, Docker, APIs — or just say hi!";

  const entry = { role: "bot", text: welcomeText, intent: "greeting", time: formatTime() };
  conversationHistory.push(entry);
  messageCount++;
  addMessage("bot", welcomeText, { intent: "greeting", confidence: 1.0 });
  updateStats("greeting");
  renderHistory();
}

// =============================================
// CLEAR CONVERSATION
// =============================================

function clearConversation() {
  conversationHistory = [];
  messageCount = 0;
  document.getElementById("messages").innerHTML = "";
  document.getElementById("stat-messages").textContent = "0";
  document.getElementById("stat-intents").textContent = "—";
  setLog("History cleared — ready for new conversation");
  renderHistory();
  setTimeout(greet, 300);
}

// =============================================
// TEXTAREA AUTO-RESIZE
// =============================================

function autoResizeTextarea(el) {
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 120) + "px";
}

// =============================================
// EVENT WIRING
// =============================================

document.addEventListener("DOMContentLoaded", () => {
  const input        = document.getElementById("user-input");
  const sendBtn      = document.getElementById("send-btn");
  const clearBtn     = document.getElementById("clear-btn");
  const histToggle   = document.getElementById("history-toggle-btn");
  const histClose    = document.getElementById("history-close-btn");
  const histPanel    = document.getElementById("history-panel");
  const chipsWrapper = document.getElementById("intent-chips");

  // Send on button click
  sendBtn.addEventListener("click", handleSend);

  // Send on Enter (not Shift+Enter)
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });

  // Auto-resize textarea
  input.addEventListener("input", () => autoResizeTextarea(input));

  // Clear conversation
  clearBtn.addEventListener("click", clearConversation);

  // Toggle history panel
  histToggle.addEventListener("click", () => {
    histPanel.classList.toggle("open");
    renderHistory();
  });

  histClose.addEventListener("click", () => {
    histPanel.classList.remove("open");
  });

  // Quick intent chips
  chipsWrapper.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    input.value = chip.dataset.msg;
    autoResizeTextarea(input);
    handleSend();
  });

  // Boot
  greet();
});
