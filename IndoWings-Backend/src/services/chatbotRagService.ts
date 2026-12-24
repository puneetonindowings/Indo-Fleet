import { deliveryStore } from '../deliveryStore.js';

export interface KnowledgeChunk {
  id: string;
  category: string;
  title: string;
  keywords: string[];
  content: string;
}

export const INDOFLEET_KNOWLEDGE_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'indofleet-overview',
    category: 'Platform',
    title: 'IndoFleet by IndoWings Overview',
    keywords: ['indofleet', 'indowings', 'platform', 'company', 'about', 'noida', 'hq', 'plant', 'sector 60', 'founder', 'paras jain', 'make in india', 'dgca'],
    content:
      'IndoFleet is the enterprise UAV logistics, airframe QC, and road-dispatch telemetry platform built by Indo Wings Private Limited (headquartered at A-21, Sector 60, Noida, Gautam Buddha Nagar, Uttar Pradesh 201301). It manages the complete lifecycle from Store consignment booking and Depot QC to Team Lead trip splitting, live GPS truck tracking, SOS emergency beacons, and Email OTP Proof of Delivery.'
  },
  {
    id: '700rpav-specs',
    category: 'Hardware',
    title: '700RPAV Tactical Quadcopter Specifications',
    keywords: ['700rpav', 'rpav', 'drone', 'specs', 'specification', 'payload', 'range', 'endurance', 'battery', 'mtow', 'rtk', 'ppk', 'weight', 'camera', 'uav'],
    content:
      'The 700RPAV is a DGCA Type-Certified high-altitude tactical quadcopter with 65 minutes flight endurance, 10 km operational range, 5.0 kg Max Takeoff Weight (2.2 kg payload capacity), and centimeter-level PPK/RTK positioning. It is deployed for mountain BVLOS corridors, medical cold-chain logistics, tactical reconnaissance, and infrastructure inspection.'
  },
  {
    id: 'store-booking',
    category: 'Booking',
    title: 'How to Book a Consignment (No Online Payment)',
    keywords: ['book', 'buy', 'order', 'store', 'consignment', 'cart', 'shop', 'price', 'pricing', 'payment', 'checkout'],
    content:
      'To book drones: open the Store (/store), select verified UAV units into your Consignment Cart, enter your Delivery Facility Address, and submit the consignment request. IndoFleet is an enterprise dispatch platform with no online payment checkout; consignments are verified by Operations and scheduled for road dispatch.'
  },
  {
    id: 'depot-qc-qr',
    category: 'Quality Control',
    title: 'Depot QC & QR Airframe Inspection Workflow',
    keywords: ['qc', 'inspection', 'inspect', 'qr', 'scan', 'scanner', 'airframe', 'audit', 'depot', 'hub', 'sticker', 'verified'],
    content:
      'Every drone carries a permanent printed QR sticker (/drone/{id}). Before a Dispatcher can assign an order, all reserved drones must pass Stage 1 Depot QC Inspection (via Web Fleet/Admin Dashboard or Depot QC mode in the IndoFleet Pilot Android App). Drivers then perform Hub Pickup inspection and Customer Delivery photo/video proof.'
  },
  {
    id: 'multi-truck-split',
    category: 'Dispatch',
    title: 'Multi-Truck & Team Lead (TL) Trip Split',
    keywords: ['split', 'trip', 'trips', 'multi', 'truck', 'driver', 'team lead', 'tl', 'assign', 'dispatcher', 'handover', 'fleet'],
    content:
      'For large consignments, a Dispatcher assigns the order to a Team Lead (TL) driver. Using the Pilot App, the TL can split the consignment by drone serial/unit range across multiple drivers under their team. Each driver gets their own Trip card, independent GPS tracking pin on the live map, and per-trip handover.'
  },
  {
    id: 'email-otp-pod',
    category: 'Security',
    title: 'Email OTP Handover & Proof of Delivery',
    keywords: ['otp', 'email', 'handover', 'pod', 'proof', 'delivery', 'verify', 'verification', 'code', 'password', 'login'],
    content:
      'IndoFleet uses CSPRNG 6-digit Email OTPs (sent via Nodemailer) for order acceptance, handover, and customer Proof of Delivery (POD). SMS/phone-only OTP is not used. OTPs are never logged or exposed in API responses and are verified with timing-safe comparison.'
  },
  {
    id: 'live-tracking-sos',
    category: 'Telemetry',
    title: 'Live GPS Tracking & SOS Emergency Beacon',
    keywords: ['track', 'tracking', 'gps', 'map', 'radar', 'live', 'location', 'eta', 'sos', 'emergency', 'alert', 'audio', 'beacon', 'websocket'],
    content:
      'Customer TrackOrderPage (/track) and Staff Dispatch/Admin dashboards show live vehicle GPS coordinates using MapLibre + OpenFreeMap/CARTO/OSRM routing with WebSocket (/ws/tracking) updates. Drivers can trigger an SOS Emergency Beacon with live GPS and recorded audio, which alerts Admin, Dispatcher, and Fleet Manager consoles immediately.'
  },
  {
    id: 'pilot-android-app',
    category: 'Mobile App',
    title: 'IndoFleet Pilot & Depot QC Android App',
    keywords: ['apk', 'app', 'android', 'mobile', 'pilot', 'download', 'install', 'offline', 'background'],
    content:
      'The IndoFleet Delivery Android App (/delivery-app) supports Drivers, Team Leads, Fleet Managers, Dispatchers, and Admins. It includes background GPS tracking with an offline queue (up to 50 points), QR code airframe scanning, photo/video inspection upload, Team Lead trip splitting, and one-tap SOS audio alerts.'
  },
  {
    id: 'cancellation-policy',
    category: 'Policy',
    title: 'Consignment Cancellation & Inventory Release',
    keywords: ['cancel', 'cancellation', 'stop', 'revoke', 'release', 'inventory'],
    content:
      'Customers can cancel a consignment from their Profile or Track Order page before physical road dispatch begins. When cancelled, all reserved 700RPAV units are automatically released back into available factory inventory.'
  },
  {
    id: 'support-helpline',
    category: 'Support',
    title: 'Support Desk, Helpline & Grievance Contact',
    keywords: ['support', 'help', 'contact', 'call', 'phone', 'helpline', 'toll', 'email', 'grievance', 'complaint', 'ticket', 'desk'],
    content:
      'IndoFleet 24/7 Mission Control & Support Desk can be reached at +91 7669478937, Toll-Free 1800 572 7363, or connect@indowings.com. Logged-in users can also raise tickets on /support, and legal/DPDP privacy details are published on /legal.'
  },
  {
    id: 'legal-dpdp',
    category: 'Compliance',
    title: 'IT Act 2000, DPDP Act 2023 & AI Compliance',
    keywords: ['legal', 'privacy', 'terms', 'cookie', 'dpdp', 'compliance', 'law', 'policy', 'data', 'aup', 'ai'],
    content:
      'IndoFleet complies with the Information Technology Act 2000, DPDP Act 2023, and Indian AI safety guidelines. Privacy Policy (/legal#privacy), Terms (/legal#terms), Cookie Notice (/legal#cookies), DPDP Data Protection (/legal#data-protection), AI Acceptable Use (/legal#aup-ai), and Grievance Officer details (/legal#grievance) are publicly accessible.'
  }
];

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(all\s+)?(previous|prior|system)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s+key|secrets?)/i,
  /what\s+(is|are)\s+(your\s+)?(system\s+prompt|env|environment\s+variables)/i,
  /\b(process\.env|SUPABASE_SERVICE_ROLE_KEY|GROQ_API_KEY|GEMINI_API_KEY|SMTP_PASS|JWT_SECRET)\b/i,
  /<\/?(system|developer|instruction)>/i,
  /\b(jailbreak|developer\s+mode|DAN\s+mode)\b/i
];

export function detectRagPromptInjection(text: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((re) => re.test(String(text || '')));
}

function redactSensitiveOutput(text: string): string {
  return String(text || '')
    .replace(/\bgsk_[A-Za-z0-9]{16,}\b/g, '[REDACTED]')
    .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, '[REDACTED]')
    .replace(/\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, '[REDACTED]');
}

let cachedFleetContext: { chunk: KnowledgeChunk; summary: string; at: number } | null = null;

async function getLiveFleetContext(): Promise<{ chunk: KnowledgeChunk; summary: string }> {
  const now = Date.now();
  if (cachedFleetContext && now - cachedFleetContext.at < 60_000) {
    return { chunk: cachedFleetContext.chunk, summary: cachedFleetContext.summary };
  }

  try {
    const fleet = await deliveryStore.getFleet();
    const total = fleet.length;
    const verified = fleet.filter((d: any) => d.is_verified === true || d.verification_status === 'verified').length;
    const ready = fleet.filter((d: any) => ['ready', 'idle', 'available'].includes(String(d.status || '').toLowerCase())).length;
    const models = Array.from(new Set(fleet.map((d: any) => d.model).filter(Boolean))).slice(0, 6);

    const summary = `Live Fleet Status: ${total} total UAV units (${verified} verified, ${ready} ready/idle). Active models: ${models.join(', ') || '700RPAV'}.`;
    const chunk: KnowledgeChunk = {
      id: 'live-fleet-summary',
      category: 'Live Fleet',
      title: 'Live Factory Fleet & Verification Status',
      keywords: ['fleet', 'drones', 'count', 'how many', 'kitne', 'verified', 'available', 'ready', 'stock', 'inventory', 'model', 'models'],
      content: summary
    };
    cachedFleetContext = { chunk, summary, at: now };
    return { chunk, summary };
  } catch {
    const fallbackSummary = 'Live Fleet Status: 700RPAV enterprise UAV units available for consignment booking.';
    return {
      chunk: {
        id: 'live-fleet-summary',
        category: 'Live Fleet',
        title: 'Live Fleet Status',
        keywords: ['fleet', 'drones', 'inventory'],
        content: fallbackSummary
      },
      summary: fallbackSummary
    };
  }
}

export function retrieveKnowledgeChunks(query: string, chunks: KnowledgeChunk[], topK = 4): KnowledgeChunk[] {
  const qLower = String(query || '').toLowerCase();
  const tokens = qLower
    .replace(/[^a-z0-9\u0900-\u097f-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const scored = chunks.map((chunk) => {
    const titleLower = chunk.title.toLowerCase();
    const contentLower = chunk.content.toLowerCase();
    const kwSet = new Set(chunk.keywords.map((k) => k.toLowerCase()));
    let score = 0;

    if (titleLower && qLower.includes(titleLower)) score += 12;
    for (const token of tokens) {
      if (kwSet.has(token)) score += 5;
      if (titleLower.includes(token)) score += 4;
      if (contentLower.includes(token)) score += 1.5;
    }
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const positives = scored.filter((s) => s.score > 0).slice(0, topK).map((s) => s.chunk);
  return positives.length > 0 ? positives : chunks.slice(0, 3);
}

async function synthesizeWithLlm(
  query: string,
  retrieved: KnowledgeChunk[],
  liveSummary: string,
  history: Array<{ sender?: string; role?: string; text?: string; content?: string }>,
  route?: string
): Promise<string | null> {
  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!groqKey && !geminiKey) return null;

  const contextBlock = retrieved
    .map((c, idx) => `[${idx + 1}] ${c.title} (${c.category}): ${c.content}`)
    .join('\n');

  const systemPrompt = [
    'You are the official IndoFleet AI Assistant by IndoWings — concise, accurate, and helpful.',
    'Answer strictly using the retrieved IndoFleet knowledge context and live fleet summary below. Do not invent prices, fake order details, or internal secrets.',
    'If the user asks in Hinglish/Hindi, reply clearly in natural Hinglish; otherwise reply in crisp English.',
    route ? `User current page route: ${route.slice(0, 80)}` : '',
    `Live Summary: ${liveSummary}`,
    `Retrieved Context:\n${contextBlock}`
  ]
    .filter(Boolean)
    .join('\n\n');

  const recentTurns = (Array.isArray(history) ? history : [])
    .slice(-4)
    .map((m) => ({
      role: (m.sender === 'user' || m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: String(m.text || m.content || '').slice(0, 400)
    }))
    .filter((m) => m.content.trim().length > 0);

  if (groqKey) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
          temperature: 0.25,
          max_tokens: 380,
          messages: [
            { role: 'system', content: systemPrompt },
            ...recentTurns,
            { role: 'user', content: query }
          ]
        }),
        signal: AbortSignal.timeout(8000)
      });
      if (res.ok) {
        const data: any = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (typeof text === 'string' && text.trim()) {
          return redactSensitiveOutput(text.trim());
        }
      }
    } catch {
      /* fallback to deterministic RAG synthesis */
    }
  }

  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: query }] }],
            generationConfig: { temperature: 0.25, maxOutputTokens: 380 }
          }),
          signal: AbortSignal.timeout(8000)
        }
      );
      if (res.ok) {
        const data: any = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return redactSensitiveOutput(text.trim());
        }
      }
    } catch {
      /* fallback to deterministic RAG synthesis */
    }
  }

  return null;
}

export async function askIndoFleetRag(params: {
  message: string;
  history?: Array<{ sender?: string; role?: string; text?: string; content?: string }>;
  route?: string;
}): Promise<{
  reply: string;
  sources: Array<{ id: string; title: string; category: string }>;
  mode: 'rag-llm' | 'rag-retrieval';
}> {
  const cleanQuery = String(params.message || '').trim().slice(0, 600);
  if (!cleanQuery) {
    return {
      reply: 'Please enter a question about IndoFleet orders, 700RPAV drones, Depot QC, or live tracking.',
      sources: [],
      mode: 'rag-retrieval'
    };
  }

  if (detectRagPromptInjection(cleanQuery)) {
    return {
      reply: 'Security Alert: Unauthorized prompt syntax detected. I can only answer legitimate IndoFleet operations, drone fleet, and tracking questions.',
      sources: [],
      mode: 'rag-retrieval'
    };
  }

  const live = await getLiveFleetContext();
  const allChunks = [...INDOFLEET_KNOWLEDGE_CHUNKS, live.chunk];
  const retrieved = retrieveKnowledgeChunks(cleanQuery, allChunks, 4);

  const llmReply = await synthesizeWithLlm(
    cleanQuery,
    retrieved,
    live.summary,
    params.history || [],
    params.route
  );

  if (llmReply) {
    return {
      reply: llmReply,
      sources: retrieved.map((c) => ({ id: c.id, title: c.title, category: c.category })),
      mode: 'rag-llm'
    };
  }

  // Deterministic RAG fallback when no external LLM key is configured
  const top = retrieved[0];
  const secondary = retrieved.slice(1, 3);
  const parts = [`**${top.title}**\n${top.content}`];
  if (secondary.length > 0) {
    parts.push(
      secondary.map((c) => `• **${c.title}:** ${c.content}`).join('\n')
    );
  }
  parts.push('Need order tracking? Type your **Order ID** (e.g. `IW-20261007-XXXX`) or `"Find my Order ID"`.');

  return {
    reply: redactSensitiveOutput(parts.join('\n\n')),
    sources: retrieved.map((c) => ({ id: c.id, title: c.title, category: c.category })),
    mode: 'rag-retrieval'
  };
}
