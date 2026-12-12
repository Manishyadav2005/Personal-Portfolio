import { getLocalProjects } from "@/services/projectService";
import { getLocalCertifications } from "@/services/certificationService";
import { getLocalSocialLinks } from "@/services/socialMediaService";

const PORTFOLIO_PROFILE = {
  name: "Manish Yadav",
  role: "Software Developer & Software Engineer",
  education:
    "B.Tech in Information Technology from Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow (Bansal Institute of Engineering and Technology, 2022–2026, CGPA 8.19)",
  summary:
    "Manish Yadav is a passionate software developer specializing in Full-Stack Web Development, Java, DevOps, and AI-driven solutions. He has completed 10+ internships/trainings, earned 25+ certifications, and built 5+ production and AI projects.",
  skills: {
    languages: ["Java", "Python", "C", "C++", "JavaScript", "TypeScript", "HTML", "CSS"],
    frameworks: ["React", "Tailwind CSS", "Framer Motion", "FastAPI", "PyTorch", "TensorFlow", "OpenCV", "NumPy", "Pandas"],
    databases: ["MySQL", "MongoDB", "Firestore", "PostgreSQL", "Supabase"],
    tools: ["Git", "GitHub", "VS Code", "Firebase", "Vercel", "Cloudinary", "Kali Linux", "MS Excel"],
  },
  experiences: [
    "Summer Intern – DevOps at Celebal Technologies (May 2025 – July 2025, Remote): CI/CD pipelines, cloud deployment, and monitoring tools.",
    "Intern – Cyber Security at Edunet Foundation | AICTE + IBM SkillsBuild (May – June 2025, Virtual): Cybersecurity fundamentals, threat analysis, and security best practices.",
    "Intern – Foundations of AI at Edunet Foundation | AICTE + Microsoft (April 2025, Virtual): AI/ML concepts, neural networks, and practical AI applications.",
    "Java Web Development with AI Trainee at HCLTech (March 2025): Advanced Java development with AI integration.",
    "Robotics Program Trainee at ERA Foundation, AKTU (March – June 2025): Robotics programming and automation.",
    "Campus Ambassador at eDC, IIT Delhi (Dec 2025 – Jan 2026): Entrepreneurship initiatives and campus events.",
    "Frontend / Web Development Intern at CodeAlpha (June 2024), TechOctaNet Services (May 2024), and CodSoft (May 2024).",
  ],
  research:
    "TrueSight AI — Published a research paper on AI-based deepfake detection (image and video manipulation analysis) in the Journal of Computer Science (2026).",
  services: [
    "Business Management Systems (unified customer, team, and workflow platforms)",
    "Healthcare Systems (hospital and clinical management)",
    "Hotel Management Systems (bookings, rooms, guest requests, staff)",
    "Restaurant & Billing Solutions (orders, payments, inventory, reports)",
    "AI & Intelligent Systems (chatbots, AI assistants, automation)",
    "Web & Digital Solutions & Custom Software Ecosystems",
  ],
  email: "ymanish6390@gmail.com",
  resumePath: "/Manish_Yadav_Resume.pdf",
};

const HINGLISH_MARKERS = [
  "kya",
  "kaun",
  "kaise",
  "batao",
  "bataiye",
  "bataye",
  "hai",
  "hain",
  "nahi",
  "baare",
  "bare",
  "mein",
  "mujhe",
  "mera",
  "meri",
  "mere",
  "apne",
  "unke",
  "unka",
  "unki",
  "uski",
  "tum",
  "aap",
  "aapka",
  "aapko",
  "aur",
  "hindi",
  "hinglish",
  "namaste",
  "namaskar",
  "shukriya",
  "dhanyawad",
  "chahiye",
  "karo",
  "kardo",
  "dikhao",
  "milega",
  "sakte",
  "kahan",
  "kon",
  "kaunsa",
  "kaunse",
];

const detectHindiOrHinglish = (text: string): boolean => {
  if (/[\u0900-\u097F]/.test(text)) return true;
  const uniqueWords = new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
  );
  let matches = 0;
  for (const w of uniqueWords) {
    if (HINGLISH_MARKERS.includes(w)) {
      matches++;
    }
  }
  return (
    matches >= 2 ||
    ["batao", "bataiye", "bataye", "namaste", "namaskar", "hindi", "hinglish", "kaun", "kahan", "shukriya", "dhanyawad"].some(
      (kw) => uniqueWords.has(kw)
    )
  );
};

const hasAny = (text: string, keywords: string[]): boolean =>
  keywords.some((kw) => {
    if (kw.includes(" ")) return text.includes(kw);
    return new RegExp(`\\b${kw}\\b`, "i").test(text);
  });

const formatProjectSummary = (isHindi: boolean): string => {
  const projects = getLocalProjects();
  const topProjects = projects.slice(0, 5);
  const list = topProjects
    .map((p, idx) => `${idx + 1}. ${p.title} (${p.subtitle}) — ${p.techStack.slice(0, 4).join(", ")}${p.liveUrl ? ` | Live: ${p.liveUrl}` : ""}`)
    .join("\n");

  return isHindi
    ? `Manish Yadav ne ${projects.length}+ impactful projects banaye hain:\n\n${list}\n\nAap kisi specific project (jaise PharmaCare, TrueSight AI, ya Essenza Pro) ke baare me detail pooch sakte hain!`
    : `Manish Yadav has built ${projects.length}+ real-world projects across Full-Stack Web and AI:\n\n${list}\n\nWould you like details on any specific project like PharmaCare, TrueSight AI, or Essenza Pro?`;
};

const formatSingleProject = (
  matchTerm: string,
  isHindi: boolean
): string | null => {
  const projects = getLocalProjects();
  const found = projects.find(
    (p) =>
      p.title.toLowerCase().includes(matchTerm) ||
      p.id.toLowerCase().includes(matchTerm) ||
      p.subtitle.toLowerCase().includes(matchTerm)
  );
  if (!found) return null;

  const tech = found.techStack.join(", ");
  const live = found.liveUrl ? `\nLive Link: ${found.liveUrl}` : "";
  const code = found.codeUrl ? `\nGitHub: ${found.codeUrl}` : "";

  return isHindi
    ? `${found.title} (${found.subtitle}):\n${found.description}\n\nTech Stack: ${tech}${live}${code}`
    : `${found.title} (${found.subtitle}):\n${found.description}\n\nTech Stack: ${tech}${live}${code}`;
};

const formatCertifications = (isHindi: boolean): string => {
  const certs = getLocalCertifications();
  const highlights = certs
    .slice(0, 6)
    .map((c) => `• ${c.name} — ${c.issuer} (${c.date})`)
    .join("\n");

  return isHindi
    ? `Manish Yadav ke paas ${certs.length} se zyada certifications hain, jinme se kuch major certifications yeh hain:\n\n${highlights}\n\nIske alawa AWS, Cisco, Kaggle, GirlScript aur Google Cloud ke certificates bhi shamil hain.`
    : `Manish Yadav holds ${certs.length}+ certifications across Cloud, AI/ML, Development, and Security. Some top highlights:\n\n${highlights}\n\nHe also holds credentials from AWS, Cisco, Kaggle, Google Cloud, and GirlScript Summer of Code.`;
};

const formatContact = (isHindi: boolean): string => {
  const socials = getLocalSocialLinks().filter((s) => s.enabled !== false);
  const linksText = socials
    .map((s) => `• ${s.name}: ${s.url.replace("mailto:", "")}`)
    .join("\n");

  return isHindi
    ? `Aap Manish Yadav se in platforms par connect kar sakte hain:\n\n• Email: ${PORTFOLIO_PROFILE.email}\n${linksText}\n• Resume: Portfolio ke About ya Sidebar me "Resume" button se view/download kar sakte hain.`
    : `You can reach out to Manish Yadav through:\n\n• Email: ${PORTFOLIO_PROFILE.email}\n${linksText}\n• You can also use the "Let's Talk" contact form on the portfolio or open his Resume from the sidebar.`;
};

/**
 * Generates an accurate portfolio response when the remote AI backend is unavailable.
 */
export const getPortfolioFallbackReply = (rawQuestion: string): string => {
  const q = rawQuestion.trim();
  const lower = q.toLowerCase();
  const isHindi = detectHindiOrHinglish(q);

  // 1. Greetings
  if (
    /^(hi|hello|hey|hii+|helo|namaste|namaskar|hola|good\s+(morning|afternoon|evening)|yo)[!.\s]*$/i.test(
      lower
    )
  ) {
    return isHindi
      ? "Namaste! Main MS AIRA hoon — Manish Yadav ki AI assistant. Aap unke projects, skills, internships, certifications ya contact details ke baare me kya jaanna chahenge?"
      : "Hi there! I'm MS AIRA, Manish Yadav's portfolio assistant. Would you like to know about his projects, skills, internships, certifications, or services?";
  }

  // 2. Who is MS AIRA / creator
  if (
    hasAny(lower, [
      "who are you",
      "what are you",
      "your name",
      "ms aira",
      "aira",
      "who made you",
      "who created you",
      "kisne banaya",
      "tum kaun",
      "aap kaun",
    ])
  ) {
    return isHindi
      ? "Namaste! Mera naam MS AIRA hai, aur mujhe Manish Yadav ne apne portfolio website ke liye banaya hai. Main aapko unke projects, internships, skills, research aur services ke baare me sab kuch bata sakti hoon!"
      : "Hello! I am MS AIRA, created by Manish Yadav for his portfolio website. I can help you explore his projects, skills, internships, research publication, certifications, and services!";
  }

  // 3. Specific project queries
  if (hasAny(lower, ["pharmacare", "medistock", "pharmacy"])) {
    return (
      formatSingleProject("pharmacare", isHindi) ||
      formatProjectSummary(isHindi)
    );
  }
  if (hasAny(lower, ["truesight", "deepfake"])) {
    if (hasAny(lower, ["research", "paper", "journal", "publish", "publication"])) {
      return isHindi
        ? `${PORTFOLIO_PROFILE.research}\n\nYeh deepfake detection ke liye AI aur computer vision models (PyTorch, FastAPI, OpenCV, FaceForensics++) ka use karta hai.`
        : `${PORTFOLIO_PROFILE.research}\n\nIt uses AI and computer vision (PyTorch, FastAPI, OpenCV, FaceForensics++) to analyze facial manipulation and tampered video regions.`;
    }
    return (
      formatSingleProject("truesight", isHindi) ||
      formatProjectSummary(isHindi)
    );
  }
  if (hasAny(lower, ["essenza", "salon", "billing"])) {
    const billing = lower.includes("billing")
      ? formatSingleProject("billing", isHindi)
      : formatSingleProject("essenza", isHindi);
    return billing || formatProjectSummary(isHindi);
  }

  // 4. Research / Publications
  if (hasAny(lower, ["research", "paper", "publication", "journal", "publish"])) {
    return isHindi
      ? `Research Publication:\n${PORTFOLIO_PROFILE.research}\n\nIs research me image aur video manipulation analysis ke zariye deepfake detection par kaam kiya gaya hai.`
      : `Research Publication:\n${PORTFOLIO_PROFILE.research}\n\nThe paper focuses on real-world AI-based deepfake detection and image/video manipulation analysis.`;
  }

  // 5. Projects
  if (hasAny(lower, ["project", "projects", "work", "built", "apps", "websites"])) {
    return formatProjectSummary(isHindi);
  }

  // 6. Internships & Experience
  if (
    hasAny(lower, [
      "internship",
      "internships",
      "intern",
      "experience",
      "experiences",
      "celebal",
      "hcl",
      "hcltech",
      "edunet",
      "iit delhi",
      "codealpha",
      "codsoft",
      "octanet",
      "era foundation",
      "company",
      "companies",
    ])
  ) {
    const expList = PORTFOLIO_PROFILE.experiences.map((e) => `• ${e}`).join("\n");
    return isHindi
      ? `Manish Yadav ne 10+ internships aur training programs complete kiye hain, jinme pramukh hain:\n\n${expList}`
      : `Manish Yadav has completed 10+ internships and training programs, including:\n\n${expList}`;
  }

  // 7. Skills & Tech Stack
  if (
    hasAny(lower, [
      "skill",
      "skills",
      "tech",
      "stack",
      "technology",
      "technologies",
      "language",
      "languages",
      "programming",
      "framework",
      "frameworks",
      "database",
      "databases",
      "tools",
      "java",
      "python",
      "react",
      "devops",
    ])
  ) {
    const { languages, frameworks, databases, tools } = PORTFOLIO_PROFILE.skills;
    return isHindi
      ? `Manish Yadav ki core technical skills yeh hain:\n\n• Languages: ${languages.join(", ")}\n• Frameworks & Libraries: ${frameworks.join(", ")}\n• Databases: ${databases.join(", ")}\n• Tools & Platforms: ${tools.join(", ")}`
      : `Here are Manish Yadav's core technical skills:\n\n• Languages: ${languages.join(", ")}\n• Frameworks & Libraries: ${frameworks.join(", ")}\n• Databases: ${databases.join(", ")}\n• Tools & Platforms: ${tools.join(", ")}`;
  }

  // 8. Certifications
  if (
    hasAny(lower, [
      "cert",
      "certificate",
      "certificates",
      "certification",
      "certifications",
      "oracle",
      "aws",
      "cisco",
      "anthropic",
      "claude",
      "forage",
      "gssoc",
    ])
  ) {
    return formatCertifications(isHindi);
  }

  // 9. Services
  if (
    hasAny(lower, [
      "service",
      "services",
      "offer",
      "offers",
      "hire",
      "freelance",
      "client",
      "custom software",
    ])
  ) {
    const servicesList = PORTFOLIO_PROFILE.services.map((s) => `• ${s}`).join("\n");
    return isHindi
      ? `Manish Yadav yeh development services offer karte hain:\n\n${servicesList}\n\nAap "Let's Talk" section ke zariye project discuss kar sakte hain!`
      : `Manish Yadav offers the following development services:\n\n${servicesList}\n\nFeel free to reach out via the Contact section to discuss your project!`;
  }

  // 10. Contact / Resume / Socials
  if (
    hasAny(lower, [
      "contact",
      "email",
      "gmail",
      "mail",
      "linkedin",
      "github",
      "instagram",
      "insta",
      "social",
      "resume",
      "cv",
      "reach",
      "connect",
      "phone",
      "number",
    ])
  ) {
    return formatContact(isHindi);
  }

  // 11. Education / About Manish
  if (
    hasAny(lower, [
      "about",
      "manish",
      "yadav",
      "who is",
      "education",
      "college",
      "btech",
      "b tech",
      "degree",
      "aktu",
      "biet",
      "lucknow",
      "cgpa",
      "study",
      "dhoni",
      "csk",
      "hobby",
      "hobbies",
      "intro",
      "introduction",
    ])
  ) {
    return isHindi
      ? `${PORTFOLIO_PROFILE.summary}\n\nEducation: ${PORTFOLIO_PROFILE.education}.\nUnhe MS Dhoni aur CSK ki calm leadership kaafi inspire karti hai.\n\nAap unke projects, skills, internships ya certifications ke baare me bhi pooch sakte hain!`
      : `${PORTFOLIO_PROFILE.summary}\n\nEducation: ${PORTFOLIO_PROFILE.education}.\nOutside tech, he is a big fan of MS Dhoni and Chennai Super Kings (CSK).\n\nFeel free to ask about his projects, internships, skills, research, or contact info!`;
  }

  // 12. Thanks / Closing
  if (hasAny(lower, ["thank", "thanks", "shukriya", "dhanyawad", "bye", "goodbye", "awesome", "great", "nice"])) {
    return isHindi
      ? "Aapka bohot dhanyawad! Agar Manish Yadav ke projects, skills ya experience ke baare me aur kuch jaanna ho toh zaroor poochiye."
      : "You're very welcome! Feel free to ask anytime if you'd like to know more about Manish Yadav's work, skills, or experience.";
  }

  // 13. Default helpful fallback
  return isHindi
    ? "Main MS AIRA hoon, Manish Yadav ki portfolio assistant. Abhi live AI server offline hai, lekin main aapko Manish ke About, Skills, 10+ Internships, Projects (PharmaCare, TrueSight AI, Essenza Pro), Research Paper, 25+ Certifications, Services aur Contact details ke baare me accurate jankari de sakti hoon. Aap kya jaanna chahenge?"
    : "I'm MS AIRA, Manish Yadav's portfolio assistant. The live AI server is currently unavailable, so I'm answering using Manish's verified portfolio data. You can ask me about his bio & education, skills, internships, projects (PharmaCare, TrueSight AI, Essenza Pro), research paper, certifications, services, or contact details!";
};
