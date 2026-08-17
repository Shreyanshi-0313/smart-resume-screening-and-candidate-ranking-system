import { Job } from '../types';

export interface JobPreset extends Omit<Job, 'id' | 'created_at'> {
  presetId: string;
  category: 'Software Development' | 'Data & AI' | 'Cloud & DevOps' | 'Frontend & Mobile' | 'Security & Infrastructure' | 'Quality & Systems';
  icon: string;
  summary: string;
}

export const TARGET_JOB_PRESETS: JobPreset[] = [
  {
    presetId: 'preset-python-dev',
    title: 'Python Backend Developer',
    company: 'Apex Cloud Innovations',
    category: 'Software Development',
    department: 'Engineering',
    experience: 2,
    icon: '🐍',
    summary: 'Build REST APIs, manage SQL databases, and write modular Python/Flask services.',
    required_skills: ['Python', 'Flask', 'SQL', 'Git', 'REST API'],
    preferred_skills: ['AWS', 'Docker', 'PostgreSQL', 'Redis'],
    description: 'We are seeking a talented Python Developer to join our backend engineering team. The ideal candidate will build scalable REST APIs with Python and Flask, manage relational SQL databases (PostgreSQL/MySQL), optimize backend query execution, and collaborate using Git. Experience with Docker containerization and AWS cloud deployment is a strong plus.'
  },
  {
    presetId: 'preset-fullstack-mern',
    title: 'Full Stack React & Node Developer',
    company: 'CloudSphere Labs',
    category: 'Software Development',
    department: 'Web Applications',
    experience: 3,
    icon: '🌐',
    summary: 'MERN stack engineer building responsive React UIs and Node.js microservices.',
    required_skills: ['React', 'JavaScript', 'Node.js', 'REST API', 'MongoDB', 'HTML', 'CSS'],
    preferred_skills: ['TypeScript', 'Docker', 'Tailwind CSS', 'Next.js'],
    description: 'Looking for a passionate Full Stack Developer with strong frontend capabilities in React and backend development in Node.js/Express. Responsibilities include building responsive user interfaces, designing RESTful APIs, optimizing MongoDB queries, and ensuring seamless CI/CD integration.'
  },
  {
    presetId: 'preset-ml-ai',
    title: 'Machine Learning & AI Engineer',
    company: 'NeuralCore Systems',
    category: 'Data & AI',
    department: 'Artificial Intelligence',
    experience: 2,
    icon: '🧠',
    summary: 'Develop predictive models, NLP text classifiers, and deep neural architectures.',
    required_skills: ['Python', 'Machine Learning', 'TensorFlow', 'Scikit-learn', 'SQL', 'Pandas', 'NumPy'],
    preferred_skills: ['Deep Learning', 'PyTorch', 'NLP', 'Docker'],
    description: 'We are looking for an AI/ML Engineer to develop predictive models and natural language processing pipelines. You will utilize Python, Scikit-learn, TensorFlow, and PyTorch to preprocess unstructured text, train neural networks, and deploy machine learning models in production.'
  },
  {
    presetId: 'preset-devops-cloud',
    title: 'DevOps & Cloud Infrastructure Engineer',
    company: 'ScaleOps Networks',
    category: 'Cloud & DevOps',
    department: 'Platform Engineering',
    experience: 3,
    icon: '🐳',
    summary: 'Automate CI/CD pipelines, Docker containers, Kubernetes clusters, and AWS cloud.',
    required_skills: ['Docker', 'Kubernetes', 'AWS', 'Linux', 'Git', 'CI/CD'],
    preferred_skills: ['Terraform', 'Python', 'Nginx', 'Jenkins'],
    description: 'Responsible for managing containerized microservices deployments with Docker & Kubernetes, provisioning AWS cloud infrastructure, setting up automated CI/CD pipelines, writing Infrastructure-as-Code (Terraform), and ensuring system observability.'
  },
  {
    presetId: 'preset-frontend-react',
    title: 'Frontend React / Next.js Specialist',
    company: 'PixelCraft UI Studios',
    category: 'Frontend & Mobile',
    department: 'Product Experience',
    experience: 2,
    icon: '⚛️',
    summary: 'Craft high-performance user interfaces with React, TypeScript, and Tailwind CSS.',
    required_skills: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
    preferred_skills: ['Next.js', 'Redux', 'REST API', 'Figma'],
    description: 'Seeking a creative Frontend Engineer with deep expertise in React.js, modern TypeScript, and responsive design using Tailwind CSS. You will translate UI/UX designs into pixel-perfect components, manage global client-side state, and integrate RESTful microservices.'
  },
  {
    presetId: 'preset-java-spring',
    title: 'Java Spring Boot Enterprise Developer',
    company: 'FinTech Global Solutions',
    category: 'Software Development',
    department: 'Core Banking & Fintech',
    experience: 3,
    icon: '☕',
    summary: 'Enterprise backend development with Java, Spring Boot, Microservices, and SQL.',
    required_skills: ['Java', 'Spring Boot', 'SQL', 'REST API', 'Git', 'Microservices'],
    preferred_skills: ['Kafka', 'Docker', 'Hibernate', 'AWS', 'PostgreSQL'],
    description: 'We are looking for a Senior Java Backend Developer to engineer high-throughput financial microservices. Must have strong expertise in Java 17+, Spring Boot, Spring Security, Hibernate ORM, SQL query optimization, and distributed systems.'
  },
  {
    presetId: 'preset-data-analyst',
    title: 'Data Analyst & Business Intelligence Specialist',
    company: 'Vantage Data Analytics',
    category: 'Data & AI',
    department: 'Business Intelligence',
    experience: 2,
    icon: '📊',
    summary: 'Extract insights from relational databases, build BI dashboards, and analyze trends.',
    required_skills: ['SQL', 'Python', 'Pandas', 'Excel', 'Tableau'],
    preferred_skills: ['Power BI', 'Statistics', 'R', 'Data Warehousing'],
    description: 'Seeking a Data Analyst to translate raw complex datasets into actionable business dashboards and predictive insights. You will query SQL databases, build interactive Tableau dashboards, conduct cohort statistical analysis, and present executive metrics.'
  },
  {
    presetId: 'preset-cyber-security',
    title: 'Cyber Security & Penetration Analyst',
    company: 'Fortress Cyber Guard',
    category: 'Security & Infrastructure',
    department: 'Information Security',
    experience: 2.5,
    icon: '🛡️',
    summary: 'Identify vulnerabilities, conduct vulnerability assessments, and secure network services.',
    required_skills: ['Linux', 'Python', 'Network Security', 'Security', 'Git'],
    preferred_skills: ['OWASP', 'Penetration Testing', 'Wireshark', 'Docker'],
    description: 'Looking for a Cyber Security Analyst to monitor infrastructure logs, perform vulnerability scans, ensure compliance with security baselines, and safeguard cloud networks from malicious threats and unauthorized access.'
  },
  {
    presetId: 'preset-mobile-react-native',
    title: 'Mobile App Developer (React Native / Flutter)',
    company: 'AppVibe Digital',
    category: 'Frontend & Mobile',
    department: 'Mobile Engineering',
    experience: 2,
    icon: '📱',
    summary: 'Cross-platform iOS and Android mobile application development with React Native.',
    required_skills: ['React Native', 'JavaScript', 'TypeScript', 'REST API', 'Git'],
    preferred_skills: ['Flutter', 'iOS', 'Android', 'Redux', 'Firebase'],
    description: 'Join our mobile product team building cross-platform apps for iOS and Android using React Native and TypeScript. Experience with mobile navigation, offline synchronization, push notifications, and app store deployment is essential.'
  },
  {
    presetId: 'preset-qa-automation',
    title: 'QA Automation & Test Engineer',
    company: 'QualiTech Assurance',
    category: 'Quality & Systems',
    department: 'Quality Engineering',
    experience: 2,
    icon: '🧪',
    summary: 'Design automated regression suites, API integration tests, and CI test pipelines.',
    required_skills: ['Python', 'Selenium', 'SQL', 'Git', 'REST API'],
    preferred_skills: ['Postman', 'CI/CD', 'Jenkins', 'Docker', 'PyTest'],
    description: 'We are hiring a QA Automation Engineer to build reliable automated test frameworks for web applications and backend APIs. You will author test scripts using Selenium and Python, run integration tests with Postman, and integrate testing into CI/CD workflows.'
  }
];
