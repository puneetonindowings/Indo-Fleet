export interface ServiceItem {
  id: string;
  tag: string;
  title: string;
  shortDesc: string;
  description: string;
  image: string;
  benefits: string[];
  features: string[];
  industries: string[];
  caseStudy: string;
  accent: "teal" | "mint" | "yellow" | "stone" | "dark";
}

export interface SolutionItem {
  id: string;
  title: string;
  shortDesc: string;
  description: string;
  challenges: string[];
  features: string[];
  benefits: string[];
  caseStudy: string;
}

export interface IndustryItem {
  id: string;
  title: string;
  shortDesc: string;
  overview: string;
  challenges: string[];
  approach: string[];
  benefits: string[];
  caseStudy: string;
  metric: string;
}

export interface BlogArticle {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
  author: string;
  date: string;
  readTime: string;
  paragraphs: string[];
}

export interface CareerRole {
  id: string;
  title: string;
  location: string;
  type: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
}

export const SITE_META = {
  name: "SecureNode",
  legalName: "Securenode IT Consulting (OPC) Private Limited",
  cin: "U63999UP2025OPC218070",
  tagline: "Secure Your Digital Future",
  mission:
    "At SecureNode, our mission is to build digital trust through innovation, expertise, and proactive defense strategies.",
  vision:
    "A world where innovation thrives safely with complete trust in cybersecurity and technology infrastructure.",
  whoWeAre:
    "SecureNode is a modern cybersecurity and IT solutions company focused on building scalable, secure, and future-ready digital systems. Our team blends automation, threat intelligence, and secure engineering to protect businesses before attacks begin.",
  email: "audit@securenode.co.in",
  phoneDisplay: "+91 93547 95649",
  phoneHref: "tel:+919354795649",
  location: "Ghaziabad, Uttar Pradesh, India",
  registeredOffice:
    "A-371, XU-3, Greater Noida, Gautam Buddha Nagar, Uttar Pradesh 201310, India",
  mapsUrl: "https://www.google.com/maps?q=Ghaziabad,+Uttar+Pradesh",
};

export const HERO_FLOATING_CARDS = [
  {
    id: "vapt",
    badge: "VAPT // RED TEAM",
    title: "Penetration Testing",
    metric: "85% less exposure",
    image: "/images/service-vapt.jpg",
    href: "/services/penetration-testing",
    depth: 1.0,
    positionClass: "hero-float-1",
    variant: "dark",
  },
  {
    id: "soc",
    badge: "24/7 SOC",
    title: "Managed Security",
    metric: "87% fewer threats",
    image: "/images/hero-soc.jpg",
    href: "/solutions/managed-security-services",
    depth: 1.2,
    positionClass: "hero-float-2",
    variant: "teal",
  },
  {
    id: "cloud",
    badge: "AWS • AZURE • GCP",
    title: "Cloud Hardening",
    metric: "90% leak reduction",
    image: "/images/service-cloud.jpg",
    href: "/services/cloud-security",
    depth: 0.6,
    positionClass: "hero-float-3",
    variant: "mint",
  },
  {
    id: "ir",
    badge: "RAPID IR",
    title: "Incident Response",
    metric: "< 30 min containment",
    image: "/images/service-incident.jpg",
    href: "/services/incident-response",
    depth: 1.15,
    positionClass: "hero-float-4",
    variant: "yellow",
  },
];

export const BENTO_STATS = {
  ongoingProjects: "25+",
  digitalExperiences: "20+",
  completedProjects: "12+",
  excellenceProjects: "10+",
};

export const SERVICES: ServiceItem[] = [
  {
    id: "penetration-testing",
    tag: "01 / OFFENSIVE SECURITY",
    title: "Penetration Testing",
    image: "/images/service-vapt.jpg",
    shortDesc:
      "Identify vulnerabilities in your systems through simulated cyber attacks and strengthen your defense.",
    description:
      "Identify vulnerabilities in your system before attackers do. Our penetration testing simulates real-world attacks to uncover weaknesses in your network, applications, and infrastructure.",
    benefits: [
      "Prevent cyberattacks before they happen",
      "Enhance your overall security posture",
      "Achieve regulatory and enterprise compliance",
    ],
    features: [
      "Network and Infrastructure Testing",
      "Web and Mobile Application Testing",
      "Social Engineering Assessments",
      "Comprehensive Remediation & Vulnerability Reports",
    ],
    industries: ["Finance", "Healthcare", "Education", "Government"],
    caseStudy:
      "We helped an enterprise client identify 42 critical and high vulnerabilities and implement fixes that reduced attack exposure by 85% within three months.",
    accent: "teal",
  },
  {
    id: "vulnerability-assessment",
    tag: "02 / RISK DISCOVERY",
    title: "Vulnerability Assessment",
    image: "/images/bento-defense.jpg",
    shortDesc:
      "Discover weak points before hackers do with deep system analysis and risk evaluation.",
    description:
      "Proactively identify, classify, and prioritize security flaws across your servers, APIs, and endpoints with structured vulnerability assessments.",
    benefits: [
      "Early risk detection across assets",
      "Improved security resilience and patch velocity",
      "Clear alignment with audit standards",
    ],
    features: [
      "Automated & manual system scanning",
      "CVSS-based risk prioritization",
      "Detailed developer-ready remediation guidance",
      "Post-fix verification re-testing",
    ],
    industries: ["Finance", "Retail", "Manufacturing", "E-Commerce"],
    caseStudy:
      "A high-traffic retail client reduced exposed system vulnerabilities by 70% after executing our prioritized remediation roadmap.",
    accent: "stone",
  },
  {
    id: "cloud-security",
    tag: "03 / MULTI-CLOUD DEFENSE",
    title: "Cloud Security",
    image: "/images/service-cloud.jpg",
    shortDesc:
      "Protect your cloud apps and environments with multi-layer encryption, IAM, and continuous monitoring.",
    description:
      "Protect your AWS, Azure, and GCP workloads with multi-layer encryption, least-privilege IAM, posture reviews, and real-time threat monitoring.",
    benefits: [
      "Secure multi-cloud assets and storage",
      "Zero-trust access and data encryption",
      "Continuous posture drift alerts",
    ],
    features: [
      "Identity and Access Management (IAM) hardening",
      "Cloud configuration & Kubernetes review",
      "Real-time misconfiguration & incident alerts",
      "Data loss prevention and secrets hygiene",
    ],
    industries: ["SaaS & Tech", "Healthcare", "E-Commerce", "Finance"],
    caseStudy:
      "Secured production cloud infrastructure for a growing e-commerce platform, eliminating public bucket exposure and preventing unauthorized access.",
    accent: "mint",
  },
  {
    id: "incident-response",
    tag: "04 / RAPID CONTAINMENT",
    title: "Incident Response",
    image: "/images/service-incident.jpg",
    shortDesc:
      "Fast cyberattack response with expert-led investigation, containment, and recovery.",
    description:
      "Act decisively against active cyber threats with our expert-led forensic investigation, rapid containment, eradication, and recovery process.",
    benefits: [
      "Minimize operational downtime",
      "Reduce financial and regulatory losses",
      "Preserve customer trust and brand reputation",
    ],
    features: [
      "Live threat triage and forensic analysis",
      "Network & endpoint containment and eradication",
      "System hardening and safe restoration",
      "Post-incident root-cause review",
    ],
    industries: ["Finance", "Government", "Technology", "Healthcare"],
    caseStudy:
      "Our rapid response team helped a fintech firm contain a ransomware outbreak within 30 minutes, preventing lateral spread and data exfiltration.",
    accent: "yellow",
  },
  {
    id: "compliance-consulting",
    tag: "05 / GRC & AUDITS",
    title: "Compliance Consulting",
    image: "/images/blog-zerotrust.jpg",
    shortDesc:
      "Meet global standards like GDPR, ISO 27001, HIPAA, and PCI DSS with structured guidance.",
    description:
      "Ensure your organization meets global security and privacy standards such as GDPR, ISO 27001, HIPAA, and RBI/PCI DSS frameworks with audit-ready documentation.",
    benefits: [
      "Pass enterprise & regulatory audits faster",
      "Avoid compliance penalties and deal blockers",
      "Build verifiable client trust",
    ],
    features: [
      "Control gap analysis & readiness roadmap",
      "Security policy & SOP development",
      "Evidence collection & audit preparation",
      "Continuous compliance monitoring",
    ],
    industries: ["Healthcare", "Finance", "Education", "SaaS"],
    caseStudy:
      "Enabled a multi-clinic healthcare provider to close audit gaps and achieve full HIPAA readiness within two months.",
    accent: "dark",
  },
  {
    id: "threat-monitoring",
    tag: "06 / 24x7 TELEMETRY",
    title: "Threat Monitoring",
    image: "/images/hero-soc.jpg",
    shortDesc:
      "Round-the-clock SIEM monitoring and proactive threat hunting to stop risks before escalation.",
    description:
      "Round-the-clock threat monitoring and secure SDLC integration to detect, analyze, and neutralize risks before they impact production.",
    benefits: [
      "Real-time anomaly & intrusion alerts",
      "Continuous 24/7 SOC visibility",
      "Expert analyst triage with low false positives",
    ],
    features: [
      "24/7 security monitoring and log correlation",
      "SIEM & EDR telemetry integration",
      "Automated escalation playbooks",
      "Shift-left application security checks",
    ],
    industries: ["Telecom", "E-Commerce", "Finance", "Enterprise IT"],
    caseStudy:
      "Detected and blocked coordinated credential-stuffing and intrusion attempts for a telecom infrastructure client in real time.",
    accent: "teal",
  },
  {
    id: "cybersecurity-training",
    tag: "07 / HUMAN FIREWALL",
    title: "Cybersecurity Training",
    image: "/images/service-vapt.jpg",
    shortDesc:
      "Train your engineering and operations teams to spot phishing, social engineering, and secure-code flaws.",
    description:
      "Empower your workforce with practical phishing simulations, role-based security drills, and secure development workshops.",
    benefits: [
      "Dramatically reduce human-error breaches",
      "Build a security-first engineering culture",
      "Satisfy annual compliance training mandates",
    ],
    features: [
      "Simulated phishing & social engineering campaigns",
      "Interactive role-based security workshops",
      "OWASP Top 10 training for developers",
      "Department-level risk & completion scorecards",
    ],
    industries: ["Corporate", "Education", "Finance", "Healthcare"],
    caseStudy:
      "Trained corporate teams across departments, reducing simulated phishing click-through rates by 85% in one quarter.",
    accent: "stone",
  },
];

export const SOLUTIONS: SolutionItem[] = [
  {
    id: "managed-security-services",
    title: "Managed Security Services",
    shortDesc: "Proactive 24/7 SOC monitoring, SIEM triage, and threat prevention.",
    description:
      "Our Managed Security Services provide 24/7 monitoring, rapid incident response, and dedicated SOC engineering without the cost of building an in-house operations center.",
    challenges: [
      "Continuous around-the-clock cyber threats",
      "Fragmented security visibility across tools",
      "Slow incident triage and alert fatigue",
    ],
    features: ["24/7 SOC Monitoring", "SIEM Integration", "Managed Incident Handling"],
    benefits: ["87% threat reduction", "Dedicated SOC analysts", "Proactive threat containment"],
    caseStudy:
      "A financial services firm reduced active security incidents by 87% after onboarding our Managed Security Services.",
  },
  {
    id: "network-security-solutions",
    title: "Network Security Solutions",
    shortDesc: "Next-gen firewalls, IDS/IPS, segmentation, and Zero-Trust architecture.",
    description:
      "Next-generation firewalls, intrusion detection/prevention (IDS/IPS), and Zero-Trust network segmentation designed for modern hybrid teams.",
    challenges: [
      "Unauthorized lateral movement inside networks",
      "Exposed perimeter services",
      "Unverified remote access endpoints",
    ],
    features: ["Zero-Trust Network Model", "Next-Gen Firewall Hardening", "Automated Threat Blocking"],
    benefits: ["99.99% network availability", "Micro-segmented visibility", "Zero implicit trust"],
    caseStudy:
      "An enterprise network achieved 99.99% uptime and blocked lateral intrusion vectors with our layered Zero-Trust deployment.",
  },
  {
    id: "cloud-security-solutions",
    title: "Cloud Security Solutions",
    shortDesc: "Protect AWS, Azure, and GCP with IAM control, encryption, and automated auditing.",
    description:
      "End-to-end cloud security posture management across AWS, Azure, and GCP featuring strict IAM governance, encryption at rest/transit, and automated compliance auditing.",
    challenges: [
      "Cloud storage & IAM misconfigurations",
      "Over-privileged service accounts",
      "Shadow cloud deployments",
    ],
    features: ["Least-Privilege IAM", "Automated Cloud Audits", "End-to-End Encryption"],
    benefits: ["90% less cloud data exposure", "Audit-ready cloud posture", "Unified multi-cloud control"],
    caseStudy:
      "A high-growth SaaS startup reduced cloud configuration drift and potential data leakage by 90%.",
  },
  {
    id: "data-protection-privacy",
    title: "Data Protection & Privacy",
    shortDesc: "GDPR, HIPAA & ISO-aligned encryption, DLP monitoring, and access governance.",
    description:
      "Protect sensitive customer, financial, and healthcare records with enterprise encryption, Data Loss Prevention (DLP), and privacy-by-design controls.",
    challenges: ["Sensitive data exfiltration risks", "Complex cross-border privacy mandates"],
    features: ["DLP Policy Enforcement", "Key Management & Encryption", "Granular Access Control"],
    benefits: ["Customer data integrity", "Regulatory readiness", "Zero unencrypted leaks"],
    caseStudy:
      "A multi-location healthcare group achieved 100% HIPAA data-protection compliance.",
  },
  {
    id: "endpoint-application-security",
    title: "Endpoint & App Security",
    shortDesc: "Shield devices, APIs, and web apps from malware, ransomware, and exploits.",
    description:
      "Protect every laptop, server, API, and web application against zero-day exploits, ransomware, and automated bot abuse.",
    challenges: ["Ransomware payloads", "Unpatched dependencies & endpoints", "API abuse"],
    features: ["Endpoint Detection & Response (EDR)", "Web & API App Shielding", "Automated Patching"],
    benefits: ["Zero ransomware impact", "Hardened production apps", "Continuous fleet hygiene"],
    caseStudy:
      "A logistics enterprise automatically blocked over 25,000 malicious payload attempts across distributed endpoints.",
  },
  {
    id: "identity-access-management",
    title: "Identity & Access Management (IAM)",
    shortDesc: "MFA, SSO, PAM, and complete identity governance for frictionless zero-trust login.",
    description:
      "Unify authentication across employees and cloud apps with Multi-Factor Authentication (MFA), Single Sign-On (SSO), and Privileged Access Management (PAM).",
    challenges: ["Credential stuffing & password reuse", "Unmonitored admin privileges"],
    features: ["Hardware & App MFA", "Enterprise SSO", "Just-in-Time Privileged Access"],
    benefits: ["98% fewer unauthorized access events", "Centralized offboarding", "Zero shared admin passwords"],
    caseStudy:
      "A financial client cut unauthorized login attempts by 98% within weeks of deploying SSO and adaptive MFA.",
  },
  {
    id: "threat-intelligence-analytics",
    title: "Threat Intelligence & Analytics",
    shortDesc: "AI-powered behavioral analytics for early detection and active threat hunting.",
    description:
      "Transform raw security logs into actionable defense using behavioral analytics, IOC feeds, and proactive threat hunting.",
    challenges: ["Stealthy persistent threats", "Delayed breach discovery"],
    features: ["Proactive Threat Hunting", "AI Behavioral Analytics", "Real-Time IOC Feeds"],
    benefits: ["93% faster anomaly detection", "Predictive defense posture"],
    caseStudy:
      "An e-commerce platform improved early threat detection accuracy by 93% ahead of peak seasonal traffic.",
  },
  {
    id: "compliance-risk-management",
    title: "Compliance & Risk Management",
    shortDesc: "Automated GRC workflows, risk scoring, and audit-ready compliance reporting.",
    description:
      "Streamline Governance, Risk, and Compliance (GRC) with automated control checks, vendor risk scoring, and board-ready dashboards.",
    challenges: ["Manual spreadsheet audits", "Evolving global regulations"],
    features: ["Automated Audit Evidence", "Live Risk Scoring Dashboard", "Framework Mapping"],
    benefits: ["60% faster audit cycles", "Clear executive risk visibility"],
    caseStudy:
      "A fast-scaling fintech cut SOC 2 and ISO audit preparation time by 60%.",
  },
  {
    id: "business-continuity-incident-response",
    title: "Business Continuity & DR",
    shortDesc: "Resilient disaster recovery playbooks, immutable backups, and rapid failover.",
    description:
      "Prepare, test, and recover critical systems with immutable backups, automated Disaster Recovery (DR) drills, and tested IR playbooks.",
    challenges: ["Extended operational downtime", "Untested backup recovery"],
    features: ["Tested IR Playbooks", "DR Simulation Drills", "Immutable Recovery Architecture"],
    benefits: ["Sub-4-hour recovery targets", "Protected revenue continuity"],
    caseStudy:
      "A manufacturing firm validated and restored critical operations within 4 hours during a simulated outage drill.",
  },
  {
    id: "security-awareness-training",
    title: "Security Awareness & Training",
    shortDesc: "Continuous phishing simulations and interactive cyber hygiene programs.",
    description:
      "Turn employees into an active line of defense with gamified simulations, micro-learning modules, and executive cyber briefings.",
    challenges: ["Phishing & BEC attacks targeting staff"],
    features: ["Phishing Simulations", "Interactive Security Quizzes", "Risk Reporting"],
    benefits: ["85% fewer risky clicks", "Measurable human-risk reduction"],
    caseStudy:
      "Enterprise staff reduced successful phishing click rates by 85% across four quarterly campaigns.",
  },
];

export const INDUSTRIES: IndustryItem[] = [
  {
    id: "finance",
    title: "Finance & Banking",
    shortDesc: "Securing digital transactions, fintech APIs, and PCI DSS / RBI compliance.",
    overview:
      "SecureNode provides end-to-end protection for financial institutions and fintechs, ensuring the integrity and confidentiality of digital transactions and customer assets.",
    challenges: [
      "Online payment fraud and targeted phishing campaigns",
      "Data breaches targeting sensitive financial records",
      "Strict compliance with PCI DSS and RBI cybersecurity guidelines",
    ],
    approach: [
      "Multi-layered fraud & API anomaly detection",
      "AI-driven transaction & session monitoring",
      "End-to-end encryption and strong identity verification",
    ],
    benefits: [
      "Reduced fraud exposure and chargebacks",
      "Continuous monitoring of core digital assets",
      "Verified regulatory compliance and customer trust",
    ],
    caseStudy:
      "A financial institution reduced fraud incidents by 82% after implementing SecureNode's transaction security and penetration-testing framework.",
    metric: "82% fraud reduction",
  },
  {
    id: "healthcare",
    title: "Healthcare",
    shortDesc: "HIPAA-ready security for hospital networks, EHRs, and connected devices.",
    overview:
      "SecureNode empowers healthcare organizations with HIPAA-aligned security frameworks, protecting patient data privacy and clinical uptime.",
    challenges: [
      "Ransomware targeting hospital operations",
      "HIPAA and sensitive patient privacy mandates",
      "Vulnerable connected IoT medical devices",
    ],
    approach: [
      "Zero-Trust network segmentation",
      "Encrypted patient record (EHR) management",
      "24/7 monitoring of clinical endpoints and medical IoT",
    ],
    benefits: [
      "Protected patient health records",
      "Assurance across healthcare privacy audits",
      "Uninterrupted clinical system availability",
    ],
    caseStudy:
      "A multi-hospital network improved patient data protection posture by 90% with SecureNode encryption and 24/7 monitoring.",
    metric: "90% stronger protection",
  },
  {
    id: "education",
    title: "Education",
    shortDesc: "Defending universities, student data, and cloud LMS platforms.",
    overview:
      "SecureNode helps universities and ed-tech platforms defend student and faculty data while keeping digital learning fast and uninterrupted.",
    challenges: [
      "Unauthorized leaks of student and exam records",
      "Phishing campaigns targeting students and faculty",
      "Unsecured endpoints across hybrid campuses",
    ],
    approach: [
      "Centralized identity & data encryption systems",
      "Hardened Learning Management Systems (LMS)",
      "Campus-wide cybersecurity awareness training",
    ],
    benefits: [
      "Safe, uninterrupted online learning",
      "Protected academic & personal records",
      "Higher cyber awareness across staff and students",
    ],
    caseStudy:
      "A university network prevented 12 major phishing campaigns through SecureNode awareness drills and LMS hardening.",
    metric: "12+ phishing attacks blocked",
  },
  {
    id: "government",
    title: "Government",
    shortDesc: "Critical infrastructure defense, citizen record protection, and real-time SOC.",
    overview:
      "SecureNode safeguards public-sector infrastructure, confidential citizen records, and digital governance portals with resilient security engineering.",
    challenges: [
      "Persistent advanced cyber threats on public portals",
      "Protection of confidential citizen data",
      "Hardening legacy infrastructure against modern exploits",
    ],
    approach: [
      "Critical Infrastructure Protection (CIP) controls",
      "AI-assisted threat intelligence & SOC monitoring",
      "Strict network segmentation and sovereign encryption",
    ],
    benefits: [
      "Stronger public-sector cyber resilience",
      "Real-time threat detection and rapid response",
      "Alignment with national and ISO standards",
    ],
    caseStudy:
      "A public-sector digital agency improved its verified security posture by 75% using SecureNode real-time threat intelligence.",
    metric: "75% posture uplift",
  },
  {
    id: "ecommerce",
    title: "E-Commerce",
    shortDesc: "Safeguarding checkouts, payment gateways, and 99.9% storefront uptime.",
    overview:
      "SecureNode protects online retailers from payment skimming, bot abuse, DDoS outages, and account takeovers while preserving checkout speed.",
    challenges: [
      "Payment gateway fraud & checkout skimming",
      "Customer account takeovers & credential stuffing",
      "Bot scraping, cart manipulation & DDoS downtime",
    ],
    approach: [
      "End-to-end checkout & payment hardening",
      "Bot & DDoS mitigation at the edge",
      "Continuous web & API vulnerability scanning",
    ],
    benefits: [
      "Safer checkout experiences and higher conversion",
      "99.9% uptime during peak flash sales",
      "Protected shopper trust and PCI readiness",
    ],
    caseStudy:
      "An online retail brand maintained 99.9% uptime through peak sale traffic while blocking automated checkout bots.",
    metric: "99.9% peak uptime",
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: "zero-trust",
    category: "ARCHITECTURE",
    title: "Building a Zero-Trust Environment",
    image: "/images/blog-zerotrust.jpg",
    excerpt:
      "Why perimeter-only firewalls fail modern hybrid teams, and how Zero-Trust stops lateral movement.",
    author: "Sneha Verma",
    date: "03 Nov, 2025",
    readTime: "5 min read",
    paragraphs: [
      "Traditional castle-and-moat security assumed everything inside the corporate network could be trusted. In an era of multi-cloud apps, remote engineering teams, and third-party APIs, that perimeter no longer exists.",
      "Zero-Trust replaces implicit network trust with continuous verification: every user, device, and microservice must authenticate, authorize, and prove healthy posture before accessing any resource.",
      "At SecureNode, we implement Zero-Trust pragmatically in phases—starting with MFA and SSO, followed by least-privilege IAM, micro-segmentation, and continuous telemetry across endpoints and cloud workloads.",
    ],
  },
  {
    id: "ai-in-cybersecurity",
    category: "THREAT INTEL",
    title: "AI in Cybersecurity: Defense vs. Offense",
    image: "/images/hero-soc.jpg",
    excerpt:
      "How machine learning accelerates SOC triage and detects subtle anomalies before breaches escalate.",
    author: "Rohit Sharma",
    date: "10 Nov, 2025",
    readTime: "6 min read",
    paragraphs: [
      "Modern attackers use automation to scan exposed endpoints, craft convincing phishing lures, and exploit misconfigurations within minutes of deployment.",
      "Defenders must respond with equal speed. Behavioral analytics and automated SIEM correlation help SOC analysts cut through thousands of noisy alerts to isolate real lateral movement or credential abuse.",
      "Combining AI-assisted detection with human red-team expertise ensures organizations stay ahead of both automated bots and targeted adversaries.",
    ],
  },
  {
    id: "cyber-threats-2025",
    category: "ADVISORY",
    title: "Top 5 Cyber Threats Targeting Modern Businesses",
    image: "/images/service-incident.jpg",
    excerpt:
      "From API misconfigurations and supply-chain compromises to ransomware—what to harden first.",
    author: "Aisha Khan",
    date: "21 Nov, 2025",
    readTime: "5 min read",
    paragraphs: [
      "1. Cloud & API Misconfigurations: Over-permissive IAM roles and unauthenticated API endpoints remain the fastest path to data exposure.",
      "2. Identity & Credential Attacks: Phishing-resistant MFA is essential as attackers increasingly target session tokens and SSO portals rather than brute-forcing passwords.",
      "3. Ransomware & Supply-Chain Exploits: Regular penetration testing, immutable backups, and dependency auditing dramatically limit blast radius and recovery time.",
    ],
  },
  {
    id: "how-security-impacts-growth",
    category: "STRATEGY",
    title: "How Security Directly Impacts Business Growth",
    image: "/images/service-vapt.jpg",
    excerpt:
      "Security isn't a cost center—verified compliance and resilience unlock enterprise deals faster.",
    author: "Neha Sharma",
    date: "25 Nov, 2025",
    readTime: "4 min read",
    paragraphs: [
      "Enterprise buyers in finance, healthcare, and SaaS evaluate security posture before signing contracts. A clean VAPT report and ISO 27001 or SOC 2 readiness shorten procurement cycles by months.",
      "Building security into your software development lifecycle (SDLC) from day one also eliminates expensive emergency hotfixes and reputational damage later.",
    ],
  },
  {
    id: "exploring-future-tech",
    category: "ENGINEERING",
    title: "Securing Next-Gen Cloud & Quantum-Ready Systems",
    image: "/images/service-cloud.jpg",
    excerpt:
      "Preparing digital infrastructure with cryptographic agility and automated compliance.",
    author: "Arjun Mehta",
    date: "28 Nov, 2025",
    readTime: "4 min read",
    paragraphs: [
      "As organizations adopt edge computing, AI agents, and distributed microservices, infrastructure complexity grows rapidly.",
      "Future-ready security requires automated infrastructure-as-code scanning, strong cryptographic hygiene, and continuous observability built directly into deployment pipelines.",
    ],
  },
  {
    id: "innovating-with-ai",
    category: "DIGITAL TECH",
    title: "Innovating Safely with AI & Automation",
    image: "/images/bento-defense.jpg",
    excerpt:
      "Deploying AI workflows in enterprise environments without leaking sensitive business data.",
    author: "Rohit Verma",
    date: "12 Nov, 2025",
    readTime: "4 min read",
    paragraphs: [
      "AI adoption brings unmatched productivity, but shadow AI usage and unvalidated model inputs introduce new data governance and prompt-injection risks.",
      "Establishing clear DLP guardrails, role-based access, and audit trails lets teams innovate rapidly while keeping proprietary data protected.",
    ],
  },
  {
    id: "web-trends-2025",
    category: "WEB SECURITY",
    title: "Modern Web Architecture & Secure Performance",
    image: "/images/blog-zerotrust.jpg",
    excerpt:
      "Why edge rendering, strict CSP headers, and clean frontend engineering matter together.",
    author: "Saanvi Gupta",
    date: "05 Nov, 2025",
    readTime: "4 min read",
    paragraphs: [
      "High-performing web platforms combine fast edge delivery with strict Content Security Policies (CSP), dependency integrity, and zero exposed client secrets.",
      "SecureNode builds digital products where speed, visual craft, and OWASP security controls reinforce each other.",
    ],
  },
  {
    id: "future-of-web",
    category: "DIGITAL TRUST",
    title: "The Future of Resilient Web Ecosystems",
    image: "/images/hero-soc.jpg",
    excerpt:
      "Designing web applications that stay fast, accessible, and resilient under real-world load.",
    author: "Manav Singh",
    date: "01 Nov, 2025",
    readTime: "4 min read",
    paragraphs: [
      "Modern users expect sub-second interactions alongside airtight privacy. From HSTS and TLS 1.3 to automated edge rate-limiting, resilience begins at the architectural layer.",
    ],
  },
];

export const CAREERS: CareerRole[] = [
  {
    id: "cybersecurity-analyst",
    title: "Cybersecurity Analyst",
    location: "Ghaziabad / Hybrid",
    type: "Full-Time",
    description:
      "Monitor, detect, and analyze cybersecurity incidents across enterprise client environments.",
    responsibilities: [
      "Monitor SIEM alerts and correlate security telemetry",
      "Investigate suspicious network and endpoint activity",
      "Prepare clear, actionable incident & remediation reports",
      "Collaborate directly with SOC engineering teams",
    ],
    requirements: [
      "Hands-on understanding of SIEM tools and log analysis",
      "Solid TCP/IP, DNS, HTTP, and networking fundamentals",
      "Foundational knowledge of malware triage and OWASP Top 10",
    ],
  },
  {
    id: "soc-engineer",
    title: "SOC Engineer",
    location: "Ghaziabad / Remote",
    type: "Full-Time",
    description:
      "Build, tune, and scale Security Operations Center pipelines and automated threat response.",
    responsibilities: [
      "Configure and tune SIEM, SOAR, and EDR detections",
      "Lead real-time threat monitoring and escalation workflows",
      "Conduct forensic investigations and root-cause analysis",
    ],
    requirements: [
      "Practical experience with SOC workflows and playbooks",
      "Knowledge of IDS/IPS, firewall telemetry, and cloud logs",
      "Strong packet inspection and scripting ability",
    ],
  },
  {
    id: "security-research-intern",
    title: "Security Research Intern",
    location: "Ghaziabad / Hybrid",
    type: "Internship",
    description:
      "Assist our offensive security team in vulnerability research, VAPT, and security tooling.",
    responsibilities: [
      "Analyze web, API, and cloud vulnerabilities in lab setups",
      "Support penetration testing and VAPT report documentation",
      "Research emerging CVEs and threat actor techniques",
    ],
    requirements: [
      "Basic scripting skills (Python, Bash, or JavaScript)",
      "Strong curiosity in offensive & defensive cybersecurity",
      "Ability to document findings clearly and learn fast",
    ],
  },
];

export const TESTIMONIALS = [
  {
    text: "SecureNode helped us transform our security posture and digital presence with zero disruption.",
    name: "Ayesha Khan",
    role: "CEO, FinTech Partner",
  },
  {
    text: "Professional, technically sharp, and a very reliable team for VAPT and cloud hardening.",
    name: "Rohit Sharma",
    role: "Founder, SaaS Platform",
  },
  {
    text: "Highly recommend SecureNode for audit quality, clear reporting, and on-time delivery.",
    name: "Sneha Verma",
    role: "Project Head, Enterprise IT",
  },
  {
    text: "Their rapid incident response and engineering rigor exceeded our expectations in every way.",
    name: "Vikas Patil",
    role: "Product Manager",
  },
  {
    text: "Amazing communication, structured compliance guidance, and fast turnaround.",
    name: "Ritu Shah",
    role: "Operations Head",
  },
  {
    text: "Clean engineering, deep security insight, and very professional execution.",
    name: "Aditya Mehta",
    role: "Technology Lead",
  },
];

export const COMPLIANCE_BADGES = [
  "ISO 27001",
  "SOC 2 TYPE II",
  "GDPR READY",
  "HIPAA",
  "PCI DSS",
  "RBI GUIDELINES",
  "OWASP TOP 10",
  "ZERO TRUST",
];

export interface FeaturedProjectItem {
  id: string;
  title: string;
  image: string;
  href: string;
  category: "Offensive" | "Cloud & SOC" | "Compliance";
  size: "largest" | "large" | "medium" | "small";
  tags: string[];
}

export const FEATURED_PROJECTS: FeaturedProjectItem[] = [
  {
    id: "fintech-vapt",
    title: "Enterprise Fintech Red-Team & VAPT (85% Exposure Reduction)",
    image: "/images/service-vapt.jpg",
    href: "/services/penetration-testing",
    category: "Offensive",
    size: "largest",
    tags: ["Penetration Testing", "42 Vulnerabilities Fixed", "PCI DSS"],
  },
  {
    id: "zero-trust-cloud",
    title: "SaaS Multi-Cloud Zero-Trust Mesh (90% Leak Reduction)",
    image: "/images/service-cloud.jpg",
    href: "/services/cloud-security",
    category: "Cloud & SOC",
    size: "medium",
    tags: ["Cloud Security", "AWS / Azure / GCP", "IAM Control"],
  },
  {
    id: "managed-soc-24x7",
    title: "24/7 Autonomous SIEM & SOC (87% Fewer Threats)",
    image: "/images/hero-soc.jpg",
    href: "/solutions/managed-security-services",
    category: "Cloud & SOC",
    size: "large",
    tags: ["Managed SOC", "SIEM Integration", "Threat Hunting"],
  },
  {
    id: "rapid-ir-vault",
    title: "30-Minute Ransomware Containment & Recovery",
    image: "/images/service-incident.jpg",
    href: "/services/incident-response",
    category: "Offensive",
    size: "small",
    tags: ["Incident Response", "4-Hour Recovery"],
  },
  {
    id: "healthcare-hipaa",
    title: "Healthcare HIPAA & ISO 27001 Readiness (100% Compliant)",
    image: "/images/bento-defense.jpg",
    href: "/industries/healthcare",
    category: "Compliance",
    size: "large",
    tags: ["ISO 27001", "HIPAA", "24/7 IoT Defense"],
  },
  {
    id: "network-9999-uptime",
    title: "Enterprise Network Defense & 99.99% Uptime",
    image: "/images/blog-zerotrust.jpg",
    href: "/solutions/network-security-solutions",
    category: "Compliance",
    size: "medium",
    tags: ["Zero Trust", "25,000+ Malware Blocked", "DDoS Shield"],
  },
];
