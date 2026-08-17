import { TFIDFCalculationResult, TFIDFVectorDetail } from '../types';

export const PREDEFINED_SKILLS = [
  // Programming Languages
  'python', 'java', 'javascript', 'typescript', 'c', 'c++', 'c#', 'php', 'ruby', 'go', 'golang', 'rust',
  'kotlin', 'swift', 'r', 'scala', 'dart', 'matlab', 'perl', 'bash', 'shell',

  // Web Frontend & Frameworks
  'react', 'react.js', 'vue', 'vue.js', 'angular', 'next.js', 'nuxt.js', 'svelte', 'html', 'html5',
  'css', 'css3', 'tailwind', 'tailwind css', 'bootstrap', 'sass', 'redux', 'material ui', 'jquery',
  'webpack', 'vite', 'responsive design',

  // Backend & APIs
  'node.js', 'express', 'express.js', 'flask', 'django', 'fastapi', 'spring', 'spring boot',
  'asp.net', 'laravel', 'ruby on rails', 'rest api', 'restful api', 'graphql', 'grpc',
  'microservices', 'socket.io', 'websockets',

  // Databases & Caching
  'sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'mongodb', 'oracle', 'redis',
  'elasticsearch', 'cassandra', 'dynamodb', 'firebase', 'firestore', 'mariadb', 'prisma', 'sqlalchemy',

  // Cloud & DevOps
  'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'k8s',
  'git', 'github', 'gitlab', 'ci/cd', 'jenkins', 'terraform', 'ansible', 'linux', 'nginx',
  'apache', 'serverless',

  // AI / ML / Data Science
  'machine learning', 'deep learning', 'nlp', 'natural language processing', 'computer vision',
  'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy', 'scipy', 'opencv',
  'llm', 'generative ai', 'spacy', 'nltk', 'bert', 'transformers', 'data analysis',
  'data visualization', 'power bi', 'tableau', 'matplotlib', 'seaborn',

  // Methodologies & Tools
  'agile', 'scrum', 'jira', 'unit testing', 'jest', 'pytest', 'selenium', 'postman',
  'object oriented programming', 'oop', 'system design', 'data structures', 'algorithms'
];

export const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'can\'t', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing',
  'don\'t', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has',
  'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s',
  'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve',
  'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most',
  'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other',
  'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d',
  'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the',
  'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d',
  'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too', 'under', 'until',
  'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t',
  'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s',
  'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll',
  'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves', 'also', 'etc', 'working', 'experience',
  'knowledge', 'responsible', 'proficient', 'seeking', 'looking', 'role', 'team', 'work'
]);

/**
 * Standard text cleaning and tokenization for NLP
 */
export function preprocessText(text: string): string[] {
  if (!text) return [];
  // Convert to lowercase and normalize punctuation
  const cleaned = text
    .toLowerCase()
    .replace(/[^\w\s\.\+\#\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Split into raw tokens
  const rawTokens = cleaned.split(/\s+/);

  // Filter out stop words and short noise tokens (except tech terms like c, r)
  return rawTokens.filter((token) => {
    const cleanToken = token.replace(/^[^\w]+|[^\w]+$/g, '');
    if (!cleanToken) return false;
    if (STOP_WORDS.has(cleanToken)) return false;
    if (cleanToken.length === 1 && !['c', 'r'].includes(cleanToken)) return false;
    return true;
  });
}

/**
 * Extract skills from any text based on predefined skill ontology
 */
export function extractSkills(text: string, customSkills: string[] = []): string[] {
  if (!text) return [];
  const lowerText = ` ${text.toLowerCase()} `;
  const allSkills = Array.from(new Set([...PREDEFINED_SKILLS, ...customSkills.map((s) => s.toLowerCase().trim())]));
  const matched = new Set<string>();

  for (const skill of allSkills) {
    if (!skill) continue;
    // Escaped regex search with boundary or punctuation checks
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9_#+-])${escaped}(?:$|[^a-zA-Z0-9_#+-])`, 'i');
    if (regex.test(lowerText)) {
      // Normalize skill name representation for display
      matched.add(canonicalSkillName(skill));
    }
  }

  return Array.from(matched);
}

/**
 * Normalizes skill names for clean presentation
 */
export function canonicalSkillName(skill: string): string {
  const map: Record<string, string> = {
    'python': 'Python',
    'java': 'Java',
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'c++': 'C++',
    'c#': 'C#',
    'react': 'React',
    'react.js': 'React',
    'node.js': 'Node.js',
    'flask': 'Flask',
    'django': 'Django',
    'fastapi': 'FastAPI',
    'sql': 'SQL',
    'mysql': 'MySQL',
    'postgresql': 'PostgreSQL',
    'postgres': 'PostgreSQL',
    'sqlite': 'SQLite',
    'mongodb': 'MongoDB',
    'aws': 'AWS',
    'amazon web services': 'AWS',
    'docker': 'Docker',
    'kubernetes': 'Kubernetes',
    'git': 'Git',
    'github': 'GitHub',
    'html': 'HTML',
    'html5': 'HTML5',
    'css': 'CSS',
    'css3': 'CSS3',
    'tailwind': 'Tailwind CSS',
    'tailwind css': 'Tailwind CSS',
    'bootstrap': 'Bootstrap',
    'machine learning': 'Machine Learning',
    'deep learning': 'Deep Learning',
    'nlp': 'NLP',
    'natural language processing': 'NLP',
    'tensorflow': 'TensorFlow',
    'pytorch': 'PyTorch',
    'scikit-learn': 'Scikit-learn',
    'pandas': 'Pandas',
    'numpy': 'NumPy',
    'spring boot': 'Spring Boot',
    'rest api': 'REST API',
    'restful api': 'REST API',
    'graphql': 'GraphQL',
    'microservices': 'Microservices',
    'ci/cd': 'CI/CD',
    'linux': 'Linux',
    'redis': 'Redis',
    'power bi': 'Power BI',
    'tableau': 'Tableau',
    'agile': 'Agile',
    'gcp': 'GCP',
    'google cloud': 'GCP',
    'azure': 'Azure',
    'next.js': 'Next.js'
  };

  const lower = skill.toLowerCase().trim();
  if (map[lower]) return map[lower];
  // Title case fallback
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

const SECTION_TITLE_SET = new Set([
  'resume', 'curriculum vitae', 'cv', 'biodata', 'bio data', 'profile', 'summary',
  'personal details', 'personal profile', 'professional summary', 'career objective',
  'objective', 'about me', 'contact', 'contact info', 'contact information', 'contact details',
  'experience', 'work experience', 'employment history', 'professional experience',
  'education', 'academic background', 'academic history', 'qualifications',
  'skills', 'technical skills', 'core competencies', 'key skills', 'technologies',
  'projects', 'academic projects', 'personal projects', 'work projects',
  'certifications', 'certificates', 'achievements', 'awards', 'publications',
  'languages', 'references', 'declaration', 'hobbies', 'interests',
  'page 1', 'page 1 of 1', 'page 1 of 2', 'page 2', 'confidential',
  'software engineer', 'software developer', 'full stack developer', 'frontend developer',
  'backend developer', 'python developer', 'java developer', 'data scientist',
  'machine learning engineer', 'ai engineer', 'web developer', 'fresher', 'intern',
  'devops engineer', 'cloud engineer', 'system engineer', 'student', 'analyst',
  'phone', 'email', 'address', 'city', 'country', 'india', 'usa', 'portfolio', 'github', 'linkedin'
]);

function cleanCandidateName(raw: string): string {
  return raw
    .replace(/^[•·\-–—*#\s\d.:|]+/, '')
    .replace(/[•·\-–—*#|]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidPersonName(str: string): boolean {
  if (!str) return false;
  const cleaned = cleanCandidateName(str);
  if (cleaned.length < 2 || cleaned.length > 40) return false;

  const lower = cleaned.toLowerCase();
  if (SECTION_TITLE_SET.has(lower)) return false;

  // Cannot contain email, web links, or numeric sequences (e.g. phone / dates)
  if (lower.includes('@') || lower.includes('http') || lower.includes('www.') || lower.includes('.com')) return false;
  if (/\d{3,}/.test(cleaned)) return false;
  if (/[#%^*+=\[\]{}<>~\\/]/.test(cleaned)) return false;

  // Check word tokens
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < 1 || words.length > 4) return false;

  // Must consist of alphabetic letters, periods (initials), or hyphens
  for (const word of words) {
    if (!/^[A-Za-z.'’\-]+$/.test(word)) return false;
    if (SECTION_TITLE_SET.has(word.toLowerCase())) return false;
  }

  return true;
}

function toTitleCaseName(name: string): string {
  return name
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      if (w.includes('-')) {
        return w
          .split('-')
          .map((sub) => sub.charAt(0).toUpperCase() + sub.slice(1))
          .join('-');
      }
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');
}

/**
 * Intelligent Name Extractor: Extracts the candidate's actual name from inside the resume text
 */
export function extractCandidateName(text: string, filename?: string): string {
  if (!text || text.trim().length === 0) {
    return 'Candidate';
  }

  // 1. Explicit Labels: "Name: John Doe" or "Candidate Name - Jane Smith"
  const explicitPatterns = [
    /(?:^|\n)\s*(?:Name|Full\s*Name|Candidate\s*Name|Applicant\s*Name)\s*[:\-–]\s*([A-Za-z\s.'’\-]{2,40})/i,
    /(?:^|\n)\s*(?:I\s*am|Myself)\s*[:\-–]?\s*([A-Za-z\s.'’\-]{2,35})/i
  ];

  for (const pattern of explicitPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const cleaned = cleanCandidateName(match[1]);
      if (isValidPersonName(cleaned)) {
        return toTitleCaseName(cleaned);
      }
    }
  }

  // 2. Scan top 20 lines of resume text
  const rawLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const scanLimit = Math.min(rawLines.length, 20);

  for (let i = 0; i < scanLimit; i++) {
    const line = rawLines[i];

    // Check whole line
    const cleanLine = cleanCandidateName(line);
    if (isValidPersonName(cleanLine)) {
      return toTitleCaseName(cleanLine);
    }

    // Check sub-parts if line contains pipes, bullets, hyphens or commas
    // e.g. "CHANDAN SHARMA | chandan@gmail.com | 9876543210" or "Rahul Verma - Software Engineer"
    const subSegments = line
      .split(/[|•·,–—/]/)
      .map((s) => cleanCandidateName(s))
      .filter(Boolean);

    if (subSegments.length > 0) {
      for (const seg of subSegments) {
        if (isValidPersonName(seg)) {
          return toTitleCaseName(seg);
        }
      }
    }
  }

  // 3. Look directly above the Contact / Email / Phone line
  const emailLineIndex = rawLines.findIndex((l) => l.includes('@') || /(?:\+?\d{1,3})?[-.\s]?\d{10}/.test(l));
  if (emailLineIndex > 0 && emailLineIndex <= 15) {
    for (let prevIdx = emailLineIndex - 1; prevIdx >= 0; prevIdx--) {
      const prevLine = rawLines[prevIdx];
      const segments = prevLine
        .split(/[|•·,–—/]/)
        .map((s) => cleanCandidateName(s))
        .filter(Boolean);
      for (const seg of segments) {
        if (isValidPersonName(seg)) {
          return toTitleCaseName(seg);
        }
      }
    }
  }

  // 4. Derive from Email Username if present
  const emailMatch = text.match(/\b([A-Za-z0-9._%+-]+)@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b/);
  if (emailMatch && emailMatch[1]) {
    const emailUser = emailMatch[1].replace(/[0-9_.-]+/g, ' ').trim();
    if (emailUser.length >= 3 && !/^(info|contact|resume|mail|admin|careers|support)$/i.test(emailUser)) {
      const words = emailUser.split(/\s+/).filter((w) => w.length > 1);
      if (words.length >= 1 && words.length <= 3) {
        const potential = words.join(' ');
        if (isValidPersonName(potential)) {
          return toTitleCaseName(potential);
        }
      }
    }
  }

  // 5. Fallback: derive from filename only if no name could be found in text
  if (filename) {
    const cleanFilename = filename
      .replace(/\.(pdf|docx|doc|txt|rtf|json)$/i, '')
      .replace(/[_-]/g, ' ')
      .replace(/\b(resume|cv|curriculum vitae|final|latest|updated|profile|document|doc|new|v\d+)\b/gi, '')
      .trim();
    if (isValidPersonName(cleanFilename)) {
      return toTitleCaseName(cleanFilename);
    }
  }

  return 'Candidate';
}

/**
 * Extract candidate information from unstructured resume text
 */
export function parseResumeDetails(text: string, filename: string = 'Resume.pdf') {
  if (!text) {
    return {
      name: 'Unknown Candidate',
      email: '',
      phone: '',
      education: 'Bachelor Degree',
      experience: 1,
      skills: []
    };
  }

  // 1. Name extraction using multi-tiered NLP heuristics
  const name = extractCandidateName(text, filename);

  // 2. Email extraction
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b/;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[0] : '';

  // 3. Phone extraction
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\+?\d{10,12}/;
  const phoneMatch = text.match(phoneRegex);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // 4. Education extraction
  let education = 'B.Tech in Computer Science';
  const eduRegex = /(B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|BCA|MCA|B\.?Sc|M\.?Sc|Bachelor|Master|Ph\.?D|Diploma|BBA|MBA)[^,\n.]*/i;
  const eduMatch = text.match(eduRegex);
  if (eduMatch) {
    education = eduMatch[0].trim();
  }

  // 5. Experience extraction
  let experience = 0;
  // Look for patterns like "3 years of experience", "3+ yrs", "Experience: 4 Years", "2.5 years"
  const expRegexList = [
    /(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)(?:\s+of)?\s+experience/i,
    /experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)/i,
    /total\s+experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)/i,
    /(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\s+in\s+software/i
  ];

  for (const regex of expRegexList) {
    const match = text.match(regex);
    if (match && match[1]) {
      const expNum = parseFloat(match[1]);
      if (!isNaN(expNum) && expNum >= 0 && expNum <= 40) {
        experience = expNum;
        break;
      }
    }
  }

  // Fallback heuristic: check year ranges e.g. "2021 - 2024"
  if (experience === 0) {
    const yearRanges = text.match(/\b(201\d|202\d)\s*[-–to]+\s*(202\d|Present|Current)\b/gi);
    if (yearRanges && yearRanges.length > 0) {
      experience = Math.min(yearRanges.length * 1.5, 8);
    } else {
      experience = 2; // Academic default
    }
  }

  // 6. Skills extraction
  const skills = extractSkills(text);

  return {
    name,
    email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
    phone: phone || '+91 98765 43210',
    education,
    experience: Number(experience.toFixed(1)),
    skills
  };
}

/**
 * Computes TF-IDF vectors and Cosine Similarity between Job Description and Resume
 */
export function calculateTFIDFCosineSimilarity(
  jdText: string,
  resumeText: string
): TFIDFCalculationResult {
  const jdTokens = preprocessText(jdText);
  const resumeTokens = preprocessText(resumeText);

  // Combine unique vocabulary
  const vocabSet = new Set([...jdTokens, ...resumeTokens]);
  const vocabulary = Array.from(vocabSet).sort();

  if (vocabulary.length === 0 || jdTokens.length === 0 || resumeTokens.length === 0) {
    return {
      jdTokens,
      resumeTokens,
      vocabulary: [],
      vectorDetails: [],
      dotProduct: 0,
      magnitudeJD: 0,
      magnitudeResume: 0,
      cosineSimilarity: 0,
      similarityPercentage: 0
    };
  }

  // Calculate Term Frequencies (TF)
  const countTokens = (tokens: string[]) => {
    const counts: Record<string, number> = {};
    for (const t of tokens) {
      counts[t] = (counts[t] || 0) + 1;
    }
    return counts;
  };

  const jdCounts = countTokens(jdTokens);
  const resumeCounts = countTokens(resumeTokens);

  // IDF: Document collection size N = 2 (JD and Resume)
  // Standard smoothed IDF: ln((N + 1) / (DF + 1)) + 1
  const N = 2;
  const vectorDetails: TFIDFVectorDetail[] = [];

  let dotProduct = 0;
  let sumSqJD = 0;
  let sumSqResume = 0;

  for (const word of vocabulary) {
    const countJD = jdCounts[word] || 0;
    const countResume = resumeCounts[word] || 0;

    // Document frequency (how many of the 2 docs contain the word)
    const df = (countJD > 0 ? 1 : 0) + (countResume > 0 ? 1 : 0);
    const idf = Math.log((N + 1) / (df + 1)) + 1.0;

    // Normalized Term Frequency
    const tf_jd = countJD / jdTokens.length;
    const tf_resume = countResume / resumeTokens.length;

    // TF-IDF weights
    const tfidf_jd = tf_jd * idf;
    const tfidf_resume = tf_resume * idf;

    const product = tfidf_jd * tfidf_resume;
    dotProduct += product;
    sumSqJD += tfidf_jd * tfidf_jd;
    sumSqResume += tfidf_resume * tfidf_resume;

    vectorDetails.push({
      word,
      tf_jd: Number(tf_jd.toFixed(4)),
      tf_resume: Number(tf_resume.toFixed(4)),
      idf: Number(idf.toFixed(4)),
      tfidf_jd: Number(tfidf_jd.toFixed(4)),
      tfidf_resume: Number(tfidf_resume.toFixed(4)),
      product: Number(product.toFixed(6))
    });
  }

  const magnitudeJD = Math.sqrt(sumSqJD);
  const magnitudeResume = Math.sqrt(sumSqResume);

  let cosineSimilarity = 0;
  if (magnitudeJD > 0 && magnitudeResume > 0) {
    cosineSimilarity = dotProduct / (magnitudeJD * magnitudeResume);
  }

  // Bound to 0.0 to 1.0
  cosineSimilarity = Math.max(0, Math.min(1, cosineSimilarity));
  const similarityPercentage = Number((cosineSimilarity * 100).toFixed(1));

  // Sort vector details by impact (product descending)
  vectorDetails.sort((a, b) => b.product - a.product);

  return {
    jdTokens,
    resumeTokens,
    vocabulary,
    vectorDetails,
    dotProduct: Number(dotProduct.toFixed(6)),
    magnitudeJD: Number(magnitudeJD.toFixed(4)),
    magnitudeResume: Number(magnitudeResume.toFixed(4)),
    cosineSimilarity: Number(cosineSimilarity.toFixed(4)),
    similarityPercentage
  };
}

export interface ScoringWeightsInput {
  skillWeight?: number;
  similarityWeight?: number;
  experienceWeight?: number;
}

/**
 * Calculates Candidate Score Breakdown against a Job Description
 */
export function screenCandidateAgainstJob(
  candidate: { skills: string[]; experience: number; resume_text: string },
  job: { required_skills: string[]; preferred_skills: string[]; experience: number; description: string; title: string },
  customWeights?: ScoringWeightsInput
) {
  const wSkill = (customWeights?.skillWeight ?? 50) / 100;
  const wSim = (customWeights?.similarityWeight ?? 30) / 100;
  const wExp = (customWeights?.experienceWeight ?? 20) / 100;

  // 1. Skill Matching
  const candidateSkillsSet = new Set(candidate.skills.map((s) => s.toLowerCase()));
  const requiredSkills = job.required_skills.map((s) => canonicalSkillName(s));
  const preferredSkills = (job.preferred_skills || []).map((s) => canonicalSkillName(s));

  const matched_skills: string[] = [];
  const missing_skills: string[] = [];

  for (const skill of requiredSkills) {
    if (candidateSkillsSet.has(skill.toLowerCase())) {
      matched_skills.push(skill);
    } else {
      missing_skills.push(skill);
    }
  }

  const preferred_matched_skills: string[] = [];
  for (const skill of preferredSkills) {
    if (candidateSkillsSet.has(skill.toLowerCase())) {
      preferred_matched_skills.push(skill);
    }
  }

  // Skill Match Score Calculation
  let skill_score = 0;
  if (requiredSkills.length > 0) {
    skill_score = (matched_skills.length / requiredSkills.length) * 100;
  } else {
    skill_score = 100;
  }
  // Optional small bonus for preferred skills (up to 5% bonus capped at 100%)
  if (preferredSkills.length > 0 && preferred_matched_skills.length > 0) {
    const bonus = (preferred_matched_skills.length / preferredSkills.length) * 5;
    skill_score = Math.min(100, skill_score + bonus);
  }
  skill_score = Number(skill_score.toFixed(1));

  // 2. TF-IDF & Cosine Similarity
  const fullJobText = `${job.title} ${job.description} ${job.required_skills.join(' ')} ${job.preferred_skills.join(' ')}`;
  const tfidfResult = calculateTFIDFCosineSimilarity(fullJobText, candidate.resume_text);
  const similarity_score = tfidfResult.similarityPercentage;

  // 3. Experience Matching
  let experience_score = 100;
  if (job.experience > 0) {
    if (candidate.experience >= job.experience) {
      experience_score = 100;
    } else {
      // Proportional reduction
      experience_score = (candidate.experience / job.experience) * 100;
    }
  }
  experience_score = Number(Math.max(0, Math.min(100, experience_score)).toFixed(1));

  // 4. Final Weighted Formula:
  // Final Score = (Skill Match × wSkill) + (Similarity × wSim) + (Experience × wExp)
  const final_score = Number(
    ((skill_score * wSkill) + (similarity_score * wSim) + (experience_score * wExp)).toFixed(1)
  );

  // 5. Match Level Categorization
  let match_level: 'Excellent Match' | 'Very Good Match' | 'Good Match' | 'Fair Match' | 'Low Match' = 'Low Match';
  if (final_score >= 90) match_level = 'Excellent Match';
  else if (final_score >= 80) match_level = 'Very Good Match';
  else if (final_score >= 70) match_level = 'Good Match';
  else if (final_score >= 60) match_level = 'Fair Match';
  else match_level = 'Low Match';

  // 6. Match Explanation generator for viva demonstration
  const explanation: string[] = [];
  if (requiredSkills.length > 0) {
    explanation.push(`Candidate matches ${matched_skills.length} out of ${requiredSkills.length} required skills (${skill_score}% skill score).`);
  }
  if (candidate.experience >= job.experience) {
    explanation.push(`Candidate has ${candidate.experience} years of experience (meets/exceeds requirement of ${job.experience} yrs).`);
  } else {
    explanation.push(`Candidate has ${candidate.experience} years of experience (below requirement of ${job.experience} yrs).`);
  }
  if (similarity_score >= 70) {
    explanation.push(`Resume text exhibits strong NLP TF-IDF cosine similarity (${similarity_score}%) with the job description.`);
  } else {
    explanation.push(`Resume text shows moderate contextual cosine similarity (${similarity_score}%).`);
  }
  if (matched_skills.length > 0) {
    explanation.push(`Detected core competencies: ${matched_skills.slice(0, 4).join(', ')}.`);
  }
  if (missing_skills.length > 0) {
    explanation.push(`Missing requirements: ${missing_skills.join(', ')}.`);
  }

  return {
    skill_score,
    similarity_score,
    experience_score,
    final_score,
    matched_skills,
    missing_skills,
    preferred_matched_skills,
    match_level,
    explanation,
    tfidfResult
  };
}

export const extractSkillsFromText = extractSkills;

export function calculateCosineSimilarity(text1: string, text2: string): number {
  const result = calculateTFIDFCosineSimilarity(text1, text2);
  return result.similarityPercentage;
}
