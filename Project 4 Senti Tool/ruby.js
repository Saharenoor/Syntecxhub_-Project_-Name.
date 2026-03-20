/**
 * RUBY — Sentiment Analysis Tool
 * ruby.js — NLP Engine
 *
 * Pipeline:
 *   Load Dataset → Preprocess (clean/tokenize) → Vectorize (TF-IDF / Count)
 *   → Train (Naive Bayes / Logistic Regression) → Evaluate (Accuracy, F1)
 *   → Predict (real-time inference)
 */

'use strict';

// =============================================
// LABELED DATASETS
// =============================================

const DATASETS = {
  tweets: {
    name: 'Twitter Sentiment Corpus',
    data: [
      { text: "I love this product so much! Best purchase I ever made #happy", label: "positive" },
      { text: "Just had the most amazing dinner with my family. Life is good!", label: "positive" },
      { text: "This is absolutely terrible. Worst experience of my life!", label: "negative" },
      { text: "Feeling so blessed and grateful for everything today", label: "positive" },
      { text: "Can't believe how bad this service is. Never coming back!", label: "negative" },
      { text: "The weather today is just okay I guess. Nothing special.", label: "neutral" },
      { text: "OMG I just won the contest! So excited and happy right now!", label: "positive" },
      { text: "This movie was a complete waste of time. Terrible plot.", label: "negative" },
      { text: "Just finished work. Nothing interesting happened today.", label: "neutral" },
      { text: "The new update is fantastic! Everything works perfectly.", label: "positive" },
      { text: "Super disappointed with the delivery. Package arrived damaged.", label: "negative" },
      { text: "Traffic is normal today. Arrived at work on time.", label: "neutral" },
      { text: "What an incredible concert! The band was phenomenal!", label: "positive" },
      { text: "Rude customer service. They completely ignored my complaint.", label: "negative" },
      { text: "The report has been submitted. Awaiting response.", label: "neutral" },
      { text: "Absolutely thrilled with my new phone! Outstanding performance.", label: "positive" },
      { text: "This app keeps crashing. It's so frustrating and useless.", label: "negative" },
      { text: "Meeting scheduled for 3pm. Just a regular Tuesday.", label: "neutral" },
      { text: "Loved every second of that vacation! Perfect memories.", label: "positive" },
      { text: "Horrible food. Cold, tasteless, and overpriced. Avoid!", label: "negative" },
      { text: "The store opens at 9am. Standard hours apply.", label: "neutral" },
      { text: "Finally got the promotion! Hard work really pays off!", label: "positive" },
      { text: "Lost my wallet today. This day keeps getting worse.", label: "negative" },
      { text: "Temperature is around 22 degrees today.", label: "neutral" },
      { text: "Such a beautiful sunrise this morning! Feeling inspired!", label: "positive" },
      { text: "Scam company! Charged me twice and ignored refund requests.", label: "negative" },
      { text: "The package arrived. Contents appear intact.", label: "neutral" },
      { text: "Best day ever! Everything is going so perfectly!", label: "positive" },
      { text: "Awful quality. Fell apart after one use. Do not buy!", label: "negative" },
      { text: "The presentation has been uploaded to the shared drive.", label: "neutral" },
      { text: "This coffee is divine! Rich flavor, absolutely wonderful.", label: "positive" },
      { text: "Stuck in traffic for 2 hours. This city is unbearable.", label: "negative" },
      { text: "Survey responses have been collected and documented.", label: "neutral" },
      { text: "My team just launched our startup! Dreams coming true!", label: "positive" },
      { text: "Disgusting hygiene at that restaurant. Never eating there again.", label: "negative" },
      { text: "The firmware version has been updated to 3.1.2.", label: "neutral" },
      { text: "Grateful for such wonderful friends and family in my life.", label: "positive" },
      { text: "Totally let down. The product doesn't match the description at all.", label: "negative" },
      { text: "Bus departs at 6:45pm from platform B.", label: "neutral" },
      { text: "This workout was incredible! Feeling strong and unstoppable!", label: "positive" },
    ]
  },

  reviews: {
    name: 'Product Review Dataset',
    data: [
      { text: "Excellent product! Exceeded all my expectations. Five stars.", label: "positive" },
      { text: "Complete garbage. Stopped working after two days.", label: "negative" },
      { text: "Average product. Does what it says. Nothing more.", label: "neutral" },
      { text: "Absolutely love it! The quality is outstanding.", label: "positive" },
      { text: "Terrible build quality. Plastic feels cheap and breaks easily.", label: "negative" },
      { text: "Decent value for the price. Works as described.", label: "neutral" },
      { text: "Superb craftsmanship! A true masterpiece of engineering.", label: "positive" },
      { text: "Waste of money. Arrived broken and support was unhelpful.", label: "negative" },
      { text: "Okay product. Does the job but nothing spectacular.", label: "neutral" },
      { text: "Blown away by the quality! Highly recommend to everyone.", label: "positive" },
      { text: "Misleading advertisement. Product is nothing like photos.", label: "negative" },
      { text: "Standard product. Met basic expectations.", label: "neutral" },
      { text: "Phenomenal! Best product I've bought this year.", label: "positive" },
      { text: "Returned immediately. Poor quality and overpriced.", label: "negative" },
      { text: "Product arrived in 3 days. Packaging was adequate.", label: "neutral" },
      { text: "Life-changing product! Can't imagine going back.", label: "positive" },
      { text: "Absolute disaster. Instructions unclear and parts missing.", label: "negative" },
      { text: "Functional and straightforward. No major issues.", label: "neutral" },
      { text: "Incredibly well-made. Every detail is perfect.", label: "positive" },
      { text: "Regret this purchase. Stopped working within a week.", label: "negative" },
      { text: "Comes in three color options. Assembly took 20 minutes.", label: "neutral" },
      { text: "Fantastic results! Works exactly as advertised.", label: "positive" },
      { text: "Cheap knock-off. Not worth a single penny.", label: "negative" },
      { text: "Has all listed features. User manual is included.", label: "neutral" },
      { text: "Outstanding performance. Highly impressed!", label: "positive" },
      { text: "Defective right out of the box. Very disappointing.", label: "negative" },
      { text: "Compatible with most standard accessories.", label: "neutral" },
      { text: "Simply amazing! Transformed my daily routine.", label: "positive" },
      { text: "Awful experience. Customer service was rude and unhelpful.", label: "negative" },
      { text: "Dimensions match the product listing: 12x8x4 cm.", label: "neutral" },
    ]
  },

  mixed: {
    name: 'Mixed Corpus (Tweets + Reviews)',
    data: []
  }
};

// Build mixed dataset
DATASETS.mixed.data = [...DATASETS.tweets.data, ...DATASETS.reviews.data];

// Sample texts for the UI pills
const SAMPLES = {
  pos: [
    "I absolutely love this! It's the best thing that has ever happened to me.",
    "Incredible quality and outstanding customer service. Highly recommend!",
    "This made my day so much better. Feeling happy and grateful!"
  ],
  neg: [
    "This is complete garbage. Terrible quality and horrible experience.",
    "Worst purchase I've ever made. Arrived broken and support ignored me.",
    "I hate everything about this. Totally disappointed and frustrated."
  ],
  neu: [
    "The product arrived on Tuesday. Standard packaging was used.",
    "The meeting is scheduled for 3pm in conference room B.",
    "The software version has been updated to the latest release."
  ]
};

// =============================================
// NLP PREPROCESSING
// =============================================

const STOP_WORDS = new Set([
  'a','an','the','is','it','in','on','at','to','and','or','but','for',
  'of','with','this','that','was','are','be','as','by','from','into',
  'not','no','so','if','its','my','me','we','you','he','she','they',
  'do','did','has','have','had','been','were','will','would','could',
  'should','just','i','up','out','about','what','how','all','can',
  'when','your','our','their','than','then','these','those','there',
  'here','which','who','after','before','because','very','too','also'
]);

/**
 * Clean and tokenize a text string.
 * - Lowercase
 * - Remove URLs, mentions, hashtag symbols, punctuation
 * - Tokenize on whitespace
 * - Remove stop words and short tokens
 */
function preprocess(text) {
  const cleaned = text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, '')       // remove URLs
    .replace(/@\w+/g, '')                  // remove @mentions
    .replace(/#/g, '')                     // strip # from hashtags (keep word)
    .replace(/[^a-z\s']/g, ' ')           // remove non-alpha except apostrophes
    .replace(/'\s|\s'/g, ' ')             // clean dangling apostrophes
    .replace(/\s+/g, ' ')
    .trim();

  const tokens = cleaned
    .split(' ')
    .filter(t => t.length > 2 && !STOP_WORDS.has(t));

  return tokens;
}

// =============================================
// VECTORIZER
// =============================================

class TFIDFVectorizer {
  constructor() {
    this.vocabulary = {};
    this.idf = {};
    this.vocabSize = 0;
  }

  fit(corpus) {
    const docFreq = {};
    const N = corpus.length;

    corpus.forEach(tokens => {
      const seen = new Set(tokens);
      seen.forEach(term => {
        docFreq[term] = (docFreq[term] || 0) + 1;
      });
    });

    // Build vocabulary from terms appearing in >= 2 docs
    let idx = 0;
    Object.keys(docFreq).forEach(term => {
      if (docFreq[term] >= 2) {
        this.vocabulary[term] = idx++;
        this.idf[term] = Math.log((N + 1) / (docFreq[term] + 1)) + 1;
      }
    });
    this.vocabSize = idx;
  }

  transform(tokens) {
    const vec = new Float32Array(this.vocabSize);
    const tf = {};
    tokens.forEach(t => { tf[t] = (tf[t] || 0) + 1; });

    Object.keys(tf).forEach(term => {
      if (this.vocabulary[term] !== undefined) {
        const termTF = tf[term] / tokens.length;
        vec[this.vocabulary[term]] = termTF * (this.idf[term] || 1);
      }
    });

    // L2 normalize
    let norm = 0;
    for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < vec.length; i++) vec[i] /= norm;

    return vec;
  }
}

class CountVectorizer {
  constructor() {
    this.vocabulary = {};
    this.vocabSize = 0;
  }

  fit(corpus) {
    const freq = {};
    corpus.forEach(tokens => {
      tokens.forEach(t => { freq[t] = (freq[t] || 0) + 1; });
    });

    let idx = 0;
    Object.keys(freq).forEach(term => {
      if (freq[term] >= 2) {
        this.vocabulary[term] = idx++;
      }
    });
    this.vocabSize = idx;
  }

  transform(tokens) {
    const vec = new Float32Array(this.vocabSize);
    tokens.forEach(t => {
      if (this.vocabulary[t] !== undefined) vec[this.vocabulary[t]]++;
    });
    return vec;
  }
}

// =============================================
// CLASSIFIERS
// =============================================

const CLASSES = ['positive', 'neutral', 'negative'];

class NaiveBayes {
  constructor() {
    this.classPriors = {};
    this.featureProbs = {};  // class -> Float32Array of log probs
    this.vocabSize = 0;
    this.name = 'Naive Bayes (Multinomial)';
  }

  train(X, y, vocabSize) {
    this.vocabSize = vocabSize;
    const classCounts = {};
    const featureSums = {};

    CLASSES.forEach(c => {
      classCounts[c] = 0;
      featureSums[c] = new Float64Array(vocabSize);
    });

    y.forEach((label, i) => {
      classCounts[label]++;
      for (let j = 0; j < vocabSize; j++) {
        featureSums[label][j] += X[i][j];
      }
    });

    const total = y.length;
    CLASSES.forEach(c => {
      this.classPriors[c] = Math.log(classCounts[c] / total + 1e-9);

      const sumFeatures = featureSums[c].reduce((a, b) => a + b, 0) + vocabSize;
      this.featureProbs[c] = new Float32Array(vocabSize);
      for (let j = 0; j < vocabSize; j++) {
        this.featureProbs[c][j] = Math.log((featureSums[c][j] + 1) / sumFeatures);
      }
    });
  }

  predict(vec) {
    const scores = {};
    CLASSES.forEach(c => {
      let score = this.classPriors[c];
      for (let j = 0; j < this.vocabSize; j++) {
        if (vec[j] > 0) score += vec[j] * this.featureProbs[c][j];
      }
      scores[c] = score;
    });

    // Softmax over log scores
    const maxScore = Math.max(...Object.values(scores));
    const exps = {};
    let expSum = 0;
    CLASSES.forEach(c => {
      exps[c] = Math.exp(scores[c] - maxScore);
      expSum += exps[c];
    });

    const probs = {};
    CLASSES.forEach(c => { probs[c] = exps[c] / expSum; });
    return probs;
  }
}

class LogisticRegression {
  constructor() {
    this.weights = {};
    this.biases = {};
    this.vocabSize = 0;
    this.name = 'Logistic Regression';
  }

  train(X, y, vocabSize, epochs = 80, lr = 0.08) {
    this.vocabSize = vocabSize;

    // Initialize weights
    CLASSES.forEach(c => {
      this.weights[c] = new Float32Array(vocabSize).map(() => (Math.random() - 0.5) * 0.01);
      this.biases[c] = 0;
    });

    // Mini-batch SGD
    for (let epoch = 0; epoch < epochs; epoch++) {
      const shuffled = [...Array(X.length).keys()].sort(() => Math.random() - 0.5);
      shuffled.forEach(i => {
        const probs = this._forward(X[i]);
        const target = {};
        CLASSES.forEach(c => { target[c] = c === y[i] ? 1 : 0; });

        // Gradient update
        CLASSES.forEach(c => {
          const err = probs[c] - target[c];
          this.biases[c] -= lr * err;
          for (let j = 0; j < vocabSize; j++) {
            this.weights[c][j] -= lr * (err * X[i][j] + 0.001 * this.weights[c][j]);
          }
        });
      });
    }
  }

  _forward(vec) {
    const logits = {};
    CLASSES.forEach(c => {
      let z = this.biases[c];
      for (let j = 0; j < this.vocabSize; j++) z += this.weights[c][j] * vec[j];
      logits[c] = z;
    });

    // Softmax
    const maxLogit = Math.max(...Object.values(logits));
    let expSum = 0;
    const exps = {};
    CLASSES.forEach(c => { exps[c] = Math.exp(logits[c] - maxLogit); expSum += exps[c]; });
    const probs = {};
    CLASSES.forEach(c => { probs[c] = exps[c] / expSum; });
    return probs;
  }

  predict(vec) { return this._forward(vec); }
}

// =============================================
// EVALUATION METRICS
// =============================================

function evaluate(trueLabels, predictedLabels) {
  let correct = 0;
  const tp = {}, fp = {}, fn = {};
  CLASSES.forEach(c => { tp[c] = fp[c] = fn[c] = 0; });

  trueLabels.forEach((truth, i) => {
    const pred = predictedLabels[i];
    if (truth === pred) { correct++; tp[pred]++; }
    else { fp[pred]++; fn[truth]++; }
  });

  const accuracy = correct / trueLabels.length;

  // Macro F1
  let f1Sum = 0;
  CLASSES.forEach(c => {
    const precision = (tp[c] + fp[c]) > 0 ? tp[c] / (tp[c] + fp[c]) : 0;
    const recall = (tp[c] + fn[c]) > 0 ? tp[c] / (tp[c] + fn[c]) : 0;
    const f1 = (precision + recall) > 0 ? 2 * precision * recall / (precision + recall) : 0;
    f1Sum += f1;
  });

  return { accuracy, f1: f1Sum / CLASSES.length };
}

// =============================================
// APPLICATION STATE
// =============================================

const state = {
  datasetKey:   'tweets',
  modelType:    'naivebayes',
  vectorizerType: 'tfidf',
  trained:       false,
  vectorizer:    null,
  classifier:    null,
  analysisHistory: [],
  currentTab:    'analyze'
};

// =============================================
// TRAINING PIPELINE
// =============================================

let logLines = [];

function log(text, cls = '') {
  logLines.push({ text, cls });
  const terminal = document.getElementById('log-terminal');
  const line = document.createElement('div');
  line.className = `terminal-line ${cls}`;
  line.textContent = text;
  terminal.appendChild(line);
  terminal.scrollTop = terminal.scrollHeight;
}

function clearLog() {
  logLines = [];
  document.getElementById('log-terminal').innerHTML = '';
}

function setPipelineStep(id) {
  ['step-load','step-preprocess','step-vectorize','step-train','step-predict'].forEach(s => {
    const el = document.getElementById(s);
    el.className = 'pipeline-step';
  });
  const current = document.getElementById(id);
  if (current) current.classList.add('active');

  // Mark all before as done
  const order = ['step-load','step-preprocess','step-vectorize','step-train','step-predict'];
  const idx = order.indexOf(id);
  for (let i = 0; i < idx; i++) {
    document.getElementById(order[i]).classList.add('done');
  }
}

function trainModel() {
  const btn = document.getElementById('train-btn');
  btn.disabled = true;
  btn.textContent = 'Training…';
  clearLog();

  // Switch to training log tab
  switchTab('training', document.querySelector('.tab[data-tab="training"]'));

  setTimeout(() => runTrainingPipeline().then(() => {
    btn.disabled = false;
    btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg> Retrain Model`;
  }), 80);
}

async function runTrainingPipeline() {
  const dataset = DATASETS[state.datasetKey];
  const now = () => new Date().toLocaleTimeString();

  log(`[${now()}] ── Ruby Sentiment Engine ──`, 'info');
  log(`[${now()}] Dataset   : ${dataset.name}`, 'dim');
  log(`[${now()}] Classifier: ${state.modelType === 'naivebayes' ? 'Naive Bayes' : 'Logistic Regression'}`, 'dim');
  log(`[${now()}] Vectorizer: ${state.vectorizerType === 'tfidf' ? 'TF-IDF' : 'CountVectorizer'}`, 'dim');
  log('');

  // ── STEP 1: Load ──
  setPipelineStep('step-load');
  log(`[${now()}] [1/5] Loading dataset…`, 'step');
  await delay(200);
  log(`       Loaded ${dataset.data.length} labeled samples`, 'success');
  const dist = countLabels(dataset.data.map(d => d.label));
  log(`       Distribution → positive:${dist.positive} neutral:${dist.neutral} negative:${dist.negative}`, 'dim');

  document.getElementById('stat-samples').textContent = dataset.data.length;
  document.getElementById('ds-name').textContent = dataset.name;
  document.getElementById('ds-count').textContent = `${dataset.data.length} records`;

  // ── STEP 2: Preprocess ──
  setPipelineStep('step-preprocess');
  log('');
  log(`[${now()}] [2/5] Preprocessing text…`, 'step');
  await delay(250);

  const tokenized = dataset.data.map(d => ({
    tokens: preprocess(d.text),
    label: d.label,
    original: d.text
  }));

  const avgTokens = (tokenized.reduce((s, d) => s + d.tokens.length, 0) / tokenized.length).toFixed(1);
  log(`       Tokenized ${tokenized.length} documents`, 'success');
  log(`       Avg tokens/doc: ${avgTokens}`, 'dim');
  log(`       Steps: lowercase → remove URLs/mentions → strip punctuation → remove stop words`, 'dim');

  // Populate dataset table
  populateDataTable(tokenized);

  // ── STEP 3: Vectorize ──
  setPipelineStep('step-vectorize');
  log('');
  log(`[${now()}] [3/5] Vectorizing with ${state.vectorizerType === 'tfidf' ? 'TF-IDF' : 'CountVectorizer'}…`, 'step');
  await delay(300);

  const corpus = tokenized.map(d => d.tokens);
  const vectorizer = state.vectorizerType === 'tfidf' ? new TFIDFVectorizer() : new CountVectorizer();
  vectorizer.fit(corpus);
  state.vectorizer = vectorizer;

  const X = corpus.map(tokens => vectorizer.transform(tokens));
  const y = tokenized.map(d => d.label);

  log(`       Vocabulary size: ${vectorizer.vocabSize} terms`, 'success');
  log(`       Feature matrix: ${X.length} × ${vectorizer.vocabSize}`, 'dim');

  document.getElementById('stat-vocab').textContent = vectorizer.vocabSize;

  // ── STEP 4: Train ──
  setPipelineStep('step-train');
  log('');
  log(`[${now()}] [4/5] Training ${state.modelType === 'naivebayes' ? 'Naive Bayes' : 'Logistic Regression'}…`, 'step');
  await delay(400);

  // 80/20 train-test split
  const splitIdx = Math.floor(X.length * 0.8);
  const Xtrain = X.slice(0, splitIdx);
  const ytrain = y.slice(0, splitIdx);
  const Xtest  = X.slice(splitIdx);
  const ytest  = y.slice(splitIdx);

  const classifier = state.modelType === 'naivebayes' ? new NaiveBayes() : new LogisticRegression();
  if (state.modelType === 'naivebayes') {
    classifier.train(Xtrain, ytrain, vectorizer.vocabSize);
    log(`       Computed class priors and conditional feature probabilities`, 'dim');
  } else {
    log(`       Running 80 epochs of mini-batch SGD (lr=0.08, λ=0.001)…`, 'dim');
    classifier.train(Xtrain, ytrain, vectorizer.vocabSize);
    log(`       Converged after gradient descent`, 'dim');
  }
  state.classifier = classifier;

  // ── STEP 5: Evaluate ──
  log('');
  log(`[${now()}] [5/5] Evaluating on test set (${Xtest.length} samples)…`, 'step');
  await delay(300);

  const predictions = Xtest.map(vec => {
    const probs = classifier.predict(vec);
    return argmax(probs);
  });

  const metrics = evaluate(ytest, predictions);
  const accPct = (metrics.accuracy * 100).toFixed(1) + '%';
  const f1Pct  = (metrics.f1 * 100).toFixed(1) + '%';

  log('');
  log(`       ┌─────────────────────────────────┐`, 'info');
  log(`       │  Accuracy  :  ${accPct.padEnd(8)}             │`, 'info');
  log(`       │  Macro F1  :  ${f1Pct.padEnd(8)}             │`, 'info');
  log(`       │  Train/Test:  ${splitIdx}/${Xtest.length}                  │`, 'info');
  log(`       └─────────────────────────────────┘`, 'info');
  log('');
  log(`[${now()}] Model ready for inference.`, 'success');

  document.getElementById('stat-accuracy').textContent = accPct;
  document.getElementById('stat-f1').textContent = f1Pct;

  state.trained = true;
  setPipelineStep('step-predict');
}

// =============================================
// DATASET TABLE
// =============================================

function populateDataTable(tokenized) {
  const tbody = document.getElementById('data-tbody');
  tbody.innerHTML = '';
  tokenized.forEach((d, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="idx">${i + 1}</td>
      <td>${escapeHtml(d.original)}</td>
      <td><span class="label-cell ${d.label}">${d.label}</span></td>
      <td class="token-count">${d.tokens.length}</td>
    `;
    tbody.appendChild(tr);
  });
}

// =============================================
// INFERENCE
// =============================================

function analyzeText() {
  const input = document.getElementById('analyze-input');
  const text = input.value.trim();
  if (!text) { shakeInput(); return; }

  if (!state.trained) {
    alert('Please train the model first by clicking "Train Model" in the sidebar.');
    return;
  }

  const tokens = preprocess(text);
  const vec = state.vectorizer.transform(tokens);
  const probs = state.classifier.predict(vec);
  const sentiment = argmax(probs);
  const confidence = (probs[sentiment] * 100).toFixed(1) + '%';

  // Show result card
  document.getElementById('result-placeholder').style.display = 'none';
  const card = document.getElementById('result-card');
  card.style.display = 'flex';

  // Animate card in
  card.style.animation = 'none';
  card.offsetHeight; // reflow
  card.style.animation = 'fadeUp 0.25s ease';

  // Sentiment badge
  const badge = document.getElementById('sentiment-badge');
  badge.textContent = sentiment.toUpperCase();
  badge.className = 'sentiment-badge ' + sentiment;

  // Confidence
  document.getElementById('conf-value').textContent = confidence;

  // Bars (normalized probs)
  ['positive','neutral','negative'].forEach(cls => {
    const pct = (probs[cls] * 100).toFixed(1);
    document.getElementById(`bar-${cls}`).style.width = pct + '%';
    document.getElementById(`pct-${cls}`).textContent = pct + '%';
  });

  // Key tokens
  const tokensEl = document.getElementById('tokens-list');
  tokensEl.innerHTML = '';
  const keyTokens = tokens.slice(0, 12);
  keyTokens.forEach(t => {
    const span = document.createElement('span');
    span.className = `token ${sentiment === 'positive' ? 'pos' : sentiment === 'negative' ? 'neg' : 'neu'}`;
    span.textContent = t;
    tokensEl.appendChild(span);
  });

  // Meta
  document.getElementById('result-meta').textContent =
    `Model: ${state.modelType === 'naivebayes' ? 'Naive Bayes' : 'Logistic Regression'} · Vectorizer: ${state.vectorizerType.toUpperCase()} · Tokens: ${tokens.length} · Vocab hit: ${countVocabHit(tokens)} terms`;

  // Add to history
  addToHistory(text, sentiment, confidence, probs);
}

function countVocabHit(tokens) {
  return tokens.filter(t => state.vectorizer.vocabulary[t] !== undefined).length;
}

// =============================================
// HISTORY
// =============================================

function addToHistory(text, sentiment, confidence, probs) {
  state.analysisHistory.unshift({ text, sentiment, confidence, probs, time: new Date().toLocaleTimeString() });
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('history-list');
  const count = document.getElementById('history-count');
  count.textContent = `${state.analysisHistory.length} ${state.analysisHistory.length === 1 ? 'analysis' : 'analyses'}`;

  if (state.analysisHistory.length === 0) {
    list.innerHTML = '<div class="history-empty">No analyses yet. Train the model and start analyzing text.</div>';
    return;
  }

  list.innerHTML = '';
  state.analysisHistory.forEach(entry => {
    const div = document.createElement('div');
    div.className = 'history-entry';
    div.innerHTML = `
      <div class="h-badge ${entry.sentiment}">${entry.sentiment}</div>
      <div>
        <div class="h-text">${escapeHtml(entry.text.length > 120 ? entry.text.substring(0, 120) + '…' : entry.text)}</div>
        <div class="h-meta">${entry.time} · confidence ${entry.confidence}</div>
      </div>
    `;
    list.appendChild(div);
  });
}

function clearHistory() {
  state.analysisHistory = [];
  renderHistory();
}

// =============================================
// UI CONTROLS
// =============================================

function switchTab(name, btnEl) {
  state.currentTab = name;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  const content = document.getElementById(`tab-${name}`);
  if (content) content.classList.add('active');
}

function loadDataset(key, btnEl) {
  state.datasetKey = key;
  document.querySelectorAll('.dataset-btn').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
  state.trained = false;
  // Reset pipeline
  ['step-load','step-preprocess','step-vectorize','step-train','step-predict'].forEach(id => {
    document.getElementById(id).className = 'pipeline-step';
  });
}

function switchModel(value) {
  state.modelType = value;
  state.trained = false;
}

function switchVectorizer(value) {
  state.vectorizerType = value;
  state.trained = false;
}

function setSample(type) {
  const pool = SAMPLES[type];
  const text = pool[Math.floor(Math.random() * pool.length)];
  document.getElementById('analyze-input').value = text;
}

function shakeInput() {
  const input = document.getElementById('analyze-input');
  input.style.borderColor = 'rgba(248,113,113,0.6)';
  setTimeout(() => { input.style.borderColor = ''; }, 800);
}

// =============================================
// UTILITIES
// =============================================

function argmax(obj) {
  return Object.entries(obj).reduce((best, [k, v]) => v > best[1] ? [k, v] : best, ['', -Infinity])[0];
}

function countLabels(labels) {
  const counts = { positive: 0, neutral: 0, negative: 0 };
  labels.forEach(l => { if (counts[l] !== undefined) counts[l]++; });
  return counts;
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// =============================================
// KEYBOARD SHORTCUT
// =============================================

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    analyzeText();
  }
});

// =============================================
// BOOT
// =============================================

document.addEventListener('DOMContentLoaded', () => {
  // Auto-load and render dataset table structure
  document.getElementById('ds-name').textContent = 'Select a dataset and train';
  renderHistory();
});
