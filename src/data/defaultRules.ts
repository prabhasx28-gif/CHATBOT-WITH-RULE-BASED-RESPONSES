/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Intent, PresetBot, NormalizationConfig, MatchDetails, QuizQuestion, ResumeBullet } from '../types';

export const FAQ_BOT_INTENTS: Intent[] = [
  {
    id: 'greeting',
    name: 'Greetings & Introductions',
    category: 'General',
    patterns: ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good afternoon', 'howdy', 'sup'],
    responses: [
      'Hello there! How can I assist you today?',
      'Hi! Pleasant to meet you. What can I do for you?',
      'Hey! I am active and ready to help.',
      'Greetings! How can I support your studies or project goals today?'
    ]
  },
  {
    id: 'bot_identity',
    name: 'Identify Bot Name/Role',
    category: 'General',
    patterns: ['who are you', 'your name', 'what are you called', 'what is your name', 'tell me about yourself'],
    responses: [
      'I am a Rule-Based Chatbot designed for your internship showcase.',
      'My name is RuleBot! I provide replies instantly of zero latency without requiring an AI model.',
      'I am a lightweight, rule-based computational assistant trained on predefined keywords.'
    ]
  },
  {
    id: 'bot_creation',
    name: 'Bot Author Information',
    category: 'General',
    patterns: ['who made you', 'who created you', 'who is your creator', 'developer', 'who built you'],
    responses: [
      'I was engineered as a high-fidelity internship showcase project in TypeScript and React!',
      'I was built by a talented software engineering intern focusing on NLP fundamentals.',
      'My pattern matching engine and dashboard were developed to demonstrate efficient local-processing of query rules.'
    ]
  },
  {
    id: 'help',
    name: 'General Assistance',
    category: 'Support',
    patterns: ['help', 'what can you do', 'features', 'assist', 'support', 'options', 'guide'],
    responses: [
      'I can process user queries, apply text normalization, and show you exactly which rule is triggered! Try chatting, editing rules in the editor, or testing yourself in the Quiz tab.',
      'You can ask me basic questions, test my performance with different bots (FAQ, IT, Pizza), or open the Rules Editor to give me custom replies.',
      'I can match predefined trigger phrases, demonstrate NLP concepts, and track exact query execution times in milliseconds.'
    ]
  },
  {
    id: 'thank_you',
    name: 'Appreciation & Thanks',
    category: 'General',
    patterns: ['thank you', 'thanks', 'cool', 'awesome', 'great job', 'brilliant', 'perfect'],
    responses: [
      'You are very welcome! It is my pleasure.',
      'Glad I could help! That is the speed of rule-based answers.',
      'Happy to assist! Let me know if you need to test more queries.'
    ]
  },
  {
    id: 'farewell',
    name: 'Farewells & Departures',
    category: 'General',
    patterns: ['bye', 'goodbye', 'see ya', 'quit', 'exit', 'talk to you later', 'have a nice day'],
    responses: [
      'Goodbye! Have a productive and wonderful day!',
      'Farewell! Do not forget to copy the resume metrics before you go.',
      'Bye! Please restart or change presets if you want to test further rule matrices.'
    ]
  }
];

export const IT_SUPPORT_BOT_INTENTS: Intent[] = [
  {
    id: 'wifi_issue',
    name: 'WiFi / Internet Connectivity',
    category: 'Network',
    patterns: ['wifi', 'internet', 'network', 'no connection', 'cannot connect', 'offline'],
    responses: [
      'To fix network issues: 1) Verify your Wi-Fi is toggled on, 2) Forget and re-join the workspace SSID, 3) Flush your DNS cache or contact the IT Helpdesk at ext. 4040.',
      'No internet? Please check if the office router is within line-of-sight, or try disconnecting from your VPN and reconnecting.',
      'Internet issues are often DHCP-related. Try renewing your IP lease or toggle airplane mode on and off.'
    ]
  },
  {
    id: 'password_reset',
    name: 'Password Recovery',
    category: 'Security',
    patterns: ['password', 'reset credentials', 'cannot log in', 'locked out', 'reset account', 'forgot password'],
    responses: [
      'To securely reset your password, visit the SSO Self-Service portal (sso.company.local/reset) and authenticate with your registered authenticating phone.',
      'Locked out of your account? Password policies require 12+ characters with special symbols. Contact security if you have been locked out for more than 3 failed attempts.',
      'For self-service password reset, send an SMS with "RESET" to our core corporate hotline, or have your manager approve a fast-reset ticket.'
    ]
  },
  {
    id: 'slow_computer',
    name: 'System Optimization',
    category: 'Hardware',
    patterns: ['slow', 'lagging', 'freezing', 'crash', 'computer lags', 'takes long time', 'restart'],
    responses: [
      'If your system is lagging, open Task Manager/Activity Monitor and terminate runaway processes. Over 80% of corporate laptop freezes are resolved by a full system restart!',
      'Make sure you have at least 15% free SSD disk space. Try clearing your browser system cache and temporary downloads.',
      'Verify if corporate anti-virus software is running active background scans. Scheduled scans can briefly consume maximum disk active storage.'
    ]
  },
  {
    id: 'printer_error',
    name: 'Printer Jam/Connection',
    category: 'Hardware',
    patterns: ['printer', 'cannot print', 'printing offline', 'paper jam', 'printer queue'],
    responses: [
      'For printing errors: Check if you are registered on printer server "PRN-MAIN-01". If the status says "offline", restart the printer queue or look for paper jam indicators.',
      'Ensure the printer has adequate paper supply and toner. If paper is jammed, gently pull it out in the direction of the roller feed to prevent damage.',
      'Please make sure your device is connected to the same local secure subnet as the enterprise printer.'
    ]
  }
];

export const PIZZA_BOT_INTENTS: Intent[] = [
  {
    id: 'order_pizza',
    name: 'Order Placement',
    category: 'Sales',
    patterns: ['order', 'buy pizza', 'hungry', 'menu', 'topping', 'price', 'pepperoni', 'cheese', 'veggie'],
    responses: [
      'We offer delicious Pepperoni, Margherita, and BBQ Chicken pizzas! Would you like to order a Medium ($12) or Large ($15)?',
      'Our artisanal custom baked pizzas are made fresh! Standard options include: double supreme, farm vegetable, and garlic butter. Type "order" to finalize.',
      'You can place an order directly! Pizzas come with choice toppings. Our current hot deal is 2 Large Pizzas for just $22!'
    ]
  },
  {
    id: 'delivery_status',
    name: 'Track Order',
    category: 'Logistics',
    patterns: ['status', 'where is my', 'delivery', 'tracking', 'how long', 'delayed', 'arrive'],
    responses: [
      'Our dispatch average duration is 30 minutes! Please provide your Order ID so I can fetch its real-time location from the route registry.',
      'Your order has left the kitchen and is currently with the courier! Expected transit remaining is 10-15 minutes.',
      'All orders are backed by our 40-minute fresh-or-free promise! If your food is delayed, you will receive a free appetizer voucher.'
    ]
  },
  {
    id: 'store_hours',
    name: 'Business Hours',
    category: 'General',
    patterns: ['hours', 'when open', 'closing time', 'what time', 'open today', 'midnight'],
    responses: [
      'We are open daily from 11:00 AM to 11:00 PM! On Fridays and Saturdays, we serve late night pizza slices until 2:00 AM.',
      'Our kitchen operates 11 AM - 11 PM Sundays through Thursdays, and extends to midnight on weekends.',
      'We are open 365 days a year, cooking up hot slices even on major holidays!'
    ]
  }
];

export const PRESET_BOTS: PresetBot[] = [
  {
    id: 'faq_bot',
    name: 'General FAQ Assistant',
    description: 'Handles casual conversation, greeting rituals, and basic platform questions.',
    icon: 'MessageSquareText',
    intents: FAQ_BOT_INTENTS,
    fallbackResponses: [
      "I understand the words, but that exact query does not trigger any of my defined FAQ intents. Try 'help' to see my features!",
      "I am matching 0% against my pattern matrix. Try asking 'who are you' or 'who built you'.",
      "That input is unregistered. Type 'help' to check the list of available keyword rules!"
    ]
  },
  {
    id: 'it_support',
    name: 'IT Helpdesk Automated Agent',
    description: 'Tackles common workspace tech friction like WiFi down, slow setups, and password resets.',
    icon: 'Terminal',
    intents: IT_SUPPORT_BOT_INTENTS,
    fallbackResponses: [
      "No direct matching IT symptom found. For critical enterprise outages, please log an urgent ticket at support.company.local.",
      "Keyword lookup failed. For security and hardware lockouts, contact IT Helpdesk at ext. 4040.",
      "I do not possess diagnostic rule parameters for that issue. Switch to the standard FAQ Bot preset to test general conversations."
    ]
  },
  {
    id: 'pizza_bot',
    name: 'Artisan Pizza Order Bot',
    description: 'Manages sales, order logging, tracking, and answering customer queries about kitchen hours.',
    icon: 'Pizza',
    intents: PIZZA_BOT_INTENTS,
    fallbackResponses: [
      "That is not on our menu! Try asking for 'menu', 'delivery', 'hours', or 'order Status'.",
      "We serve pizzas, not queries! Ask me about pepperoni, tracking, or closing times.",
      "Order rule not matched. Type 'order' or ask 'where is my pizza' to trigger food order rules."
    ]
  }
];

/**
 * Clean & normalize string inputs according to configuration options.
 */
export function normalizeText(text: string, config: NormalizationConfig): string {
  let result = text;

  // Trim whitespace
  result = result.trim();

  // Lowercase
  if (config.lowercase) {
    result = result.toLowerCase();
  }

  // Strip punctuation
  if (config.stripPunctuation) {
    // Keep space characters but replace non-alphanumeric (except basic punctuation if needed, but standard is strip)
    result = result.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’]/g, '');
    // Collapse multiple spaces
    result = result.replace(/\s{2,}/g, ' ');
  }

  return result;
}

/**
 * Evaluate user input against an array of Intents based on the configuration.
 */
export function matchInputToIntent(
  userInput: string,
  intents: Intent[],
  config: NormalizationConfig,
  fallbackResponses: string[]
): MatchDetails {
  const startTime = performance.now();
  
  const normalizedInput = normalizeText(userInput, config);
  const inputWords = normalizedInput.split(/\s+/).filter(Boolean);

  let bestMatchIntent: Intent | null = null;
  let bestMatchedPattern = '';
  let highestConfidence = 0;

  for (const intent of intents) {
    for (const pattern of intent.patterns) {
      const normalizedPattern = normalizeText(pattern, config);
      const patternWords = normalizedPattern.split(/\s+/).filter(Boolean);

      let isMatch = false;
      let score = 0;

      if (config.exactWordMatch) {
        // Must match either the exact normalized phrase OR contain substantial words with bound
        if (normalizedInput === normalizedPattern) {
          isMatch = true;
          score = 1.0;
        } else {
          // Check if ALL words in pattern exist as words in the input
          const matchesAllWords = patternWords.every(pWord => 
            inputWords.includes(pWord)
          );
          if (matchesAllWords && patternWords.length > 0) {
            isMatch = true;
            // score based on ratio of pattern length to input length
            score = Math.min(1.0, patternWords.length / inputWords.length);
          }
        }
      } else {
        // Substring matching
        if (normalizedInput.includes(normalizedPattern)) {
          isMatch = true;
          // Calculate score based on proximity of length
          score = normalizedPattern.length / Math.max(normalizedInput.length, 1);
          // Boost score if it is an exact match
          if (normalizedInput === normalizedPattern) {
            score = 1.0;
          }
        } else {
          // Check word overlap score
          const overlapWords = patternWords.filter(pWord => inputWords.includes(pWord));
          if (overlapWords.length > 0 && overlapWords.length >= Math.ceil(patternWords.length * 0.6)) {
            isMatch = true;
            score = (overlapWords.length / patternWords.length) * 0.8;
          }
        }
      }

      if (isMatch && score > highestConfidence) {
        highestConfidence = score;
        bestMatchIntent = intent;
        bestMatchedPattern = pattern;
      }
    }
  }

  const duration = performance.now() - startTime;

  if (bestMatchIntent && highestConfidence >= 0.25) {
    return {
      matched: true,
      intentId: bestMatchIntent.id,
      intentName: bestMatchIntent.name,
      matchedPattern: bestMatchedPattern,
      confidenceScore: Math.round(highestConfidence * 100) / 100,
      normalizedInput,
      searchDurationMs: Math.round(duration * 100) / 100
    };
  }

  return {
    matched: false,
    confidenceScore: 0,
    normalizedInput,
    searchDurationMs: Math.round(duration * 100) / 100
  };
}

export const INTERVIEW_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Technical',
    question: 'How does a rule-based chatbot differ from an AI-based chatbot (like ChatGPT)?',
    options: [
      'Rule-based chatbots learn dynamically from conversational context and user corrections.',
      'AI chatbots only use IF-THEN triggers, while rule-based chatbots use deep neural layers.',
      'Rule-based bots operate entirely on hardcoded keywords/patterns, whereas AI bots use machine learning to predict responses probabilistically.',
      'There is no difference; both require heavy training weights and high-end GPUs to reply.'
    ],
    correctAnswerIndex: 2,
    explanation: 'Rule-based chatbots look for specific word matches, regular expressions, or hardcoded guidelines to select answers. AI models (LLMs) calculate probability distributions across thousands of tokens to synthesize context-aware replies.'
  },
  {
    id: 'q2',
    category: 'NLP',
    question: 'What is the role of "Text Normalization" in NLP pipelines?',
    options: [
      'To verify database schema structures before storing dialog indices.',
      'To convert varying inputs (like "Hi!!", "hi", "HI") into a uniform format so they can match a single intent trigger easily.',
      'To translate spoken voice registers into text transcripts on the fly.',
      'To increase the vocabulary model size to handle creative storytelling.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Text Normalization (like converting to lowercase, stripping exclamation marks, and trimming margins) ensures that slight variations in human punctuation or capitalization translate to a single standardized test value.'
  },
  {
    id: 'q3',
    category: 'Technical',
    question: 'What is a major mathematical/architectural limitation of Rule-Based Chatbots?',
    options: [
      'They are unsafe to deploy because they consume too many memory registers.',
      'They fail completely if the CPU clock speed experiences thermal throttling.',
      'They scale poorly because anticipating and hardcoding every potential human phrasing is practically impossible.',
      'They cannot run in offline environments or custom web browsers.'
    ],
    correctAnswerIndex: 2,
    explanation: 'The lack of generalization is the primary bottleneck. If a user says "I am experiencing internet outages" but the rules only search for "wifi" or "offline", a rulebot fails, whereas an AI understands semantic similarity.'
  },
  {
    id: 'q4',
    category: 'NLP',
    question: 'Which NLP concept refers to identifying what action or objective the user wants to accomplish?',
    options: [
      'Stemming',
      'Entity Extraction',
      'Sentiment Scrimming',
      'Intent Recognition'
    ],
    correctAnswerIndex: 3,
    explanation: 'Intent Recognition is the task of categorizing a user\'s message into a predefined intent category (e.g. "order_pizza" or "track_package"), letting the bot execute the correct response branch.'
  },
  {
    id: 'q5',
    category: 'Architecture',
    question: 'In key tokenization, why is word stemming or word-boundary assertion (\'\\b\') valuable?',
    options: [
      'It prevents partial matches (e.g., matching the word "hi" inside "white" or "shin").',
      'It encrypts user chats to comply with secure cloud databases.',
      'It allows the bot to output animated emoji blocks dynamically.',
      'It automatically translates the conversation into Python syntax.'
    ],
    correctAnswerIndex: 0,
    explanation: 'Using word boundary regexes prevents triggering narrow triggers inappropriately. Substring matching "hi" without boundaries would erroneously match words like "shin", "history", or "behind".'
  }
];

export const RESUME_METRICS: ResumeBullet[] = [
  {
    id: 'res1',
    text: 'Engineered a highly responsive TypeScript and React workflow displaying automated conversational rules with state preservation, optimizing client-side latency to',
    metric: '< 1.5ms',
    skillsHighlighted: ['React State Managers', 'TypeScript Generics', 'Performance Metrics']
  },
  {
    id: 'res2',
    text: 'Designed an interactive custom rules builder enabling full JSON intent modifications, custom regex pattern insertions, and fallback algorithms which augmented user query coverage by',
    metric: '40%+',
    skillsHighlighted: ['Local Storage persistence', 'Rule Schema Design', 'Query parsing']
  },
  {
    id: 'res3',
    text: 'Developed an integrated Educational Testing Center and interactive SVG pattern flowchart, facilitating simulated mock viva preparation for',
    metric: '5+ Core NLP concepts',
    skillsHighlighted: ['Technical Training Modules', 'Dynamic SVG Layouts', 'Interactive Pedagogy']
  }
];
