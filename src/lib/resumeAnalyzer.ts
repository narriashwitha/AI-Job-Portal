// AI Resume Analyzer - rule-based engine that extracts skills, scores the
// resume, and suggests improvements. Runs entirely client-side.

const SKILL_DICTIONARY: Record<string, string[]> = {
  'React': ['react', 'reactjs', 'react.js', 'jsx'],
  'TypeScript': ['typescript', 'ts'],
  'JavaScript': ['javascript', 'js', 'es6'],
  'Node.js': ['node', 'nodejs', 'node.js'],
  'Express': ['express', 'expressjs'],
  'Python': ['python', 'py'],
  'Django': ['django'],
  'Flask': ['flask'],
  'FastAPI': ['fastapi'],
  'Java': ['java '],
  'C++': ['c++'],
  'Go': ['golang', 'go '],
  'Rust': ['rust'],
  'Ruby': ['ruby'],
  'Rails': ['rails', 'ruby on rails'],
  'PHP': ['php'],
  'Laravel': ['laravel'],
  'HTML': ['html', 'html5'],
  'CSS': ['css', 'css3'],
  'Tailwind CSS': ['tailwind', 'tailwindcss'],
  'Sass': ['sass', 'scss'],
  'PostgreSQL': ['postgresql', 'postgres'],
  'MySQL': ['mysql'],
  'MongoDB': ['mongodb', 'mongo'],
  'Redis': ['redis'],
  'SQL': ['sql'],
  'AWS': ['aws', 'amazon web services'],
  'Docker': ['docker'],
  'Kubernetes': ['kubernetes', 'k8s'],
  'Terraform': ['terraform'],
  'CI/CD': ['ci/cd', 'cicd', 'continuous integration'],
  'Git': ['git', 'github'],
  'REST API': ['rest api', 'restful', 'rest'],
  'GraphQL': ['graphql'],
  'Figma': ['figma'],
  'User Research': ['user research', 'ux research'],
  'Prototyping': ['prototyping', 'prototype'],
  'Design Systems': ['design system', 'design systems'],
  'Machine Learning': ['machine learning', 'ml'],
  'TensorFlow': ['tensorflow'],
  'PyTorch': ['pytorch'],
  'Pandas': ['pandas'],
  'NumPy': ['numpy'],
  'Statistics': ['statistics', 'statistical'],
  'Product Strategy': ['product strategy', 'product roadmap'],
  'Analytics': ['analytics', 'google analytics'],
  'SEO': ['seo', 'search engine optimization'],
  'Content Marketing': ['content marketing'],
  'Social Media': ['social media'],
  'Agile': ['agile', 'scrum'],
  'Jira': ['jira'],
  'Linux': ['linux'],
  'JWT': ['jwt', 'json web token'],
  'Vue.js': ['vue', 'vuejs', 'vue.js'],
  'Angular': ['angular'],
  'Next.js': ['next.js', 'nextjs', 'next'],
  'Redux': ['redux'],
  'Jest': ['jest'],
  'Cypress': ['cypress'],
  'Selenium': ['selenium'],
  'Webpack': ['webpack'],
  'Vite': ['vite'],
  'Leadership': ['leadership', 'team lead', 'led team'],
  'Communication': ['communication'],
  'Project Management': ['project management', 'pmp'],
};

export type ResumeAnalysis = {
  extractedSkills: string[];
  score: number;
  matchedKeywords: string[];
  missingSections: string[];
  suggestions: string[];
  wordCount: number;
  hasQuantifiedAchievements: boolean;
  summary: string;
};

export function analyzeResume(text: string): ResumeAnalysis {
  const lower = text.toLowerCase();
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  const extractedSkills: string[] = [];
  const matchedKeywords: string[] = [];
  for (const [skill, aliases] of Object.entries(SKILL_DICTIONARY)) {
    for (const alias of aliases) {
      if (lower.includes(alias)) {
        if (!extractedSkills.includes(skill)) extractedSkills.push(skill);
        if (!matchedKeywords.includes(alias)) matchedKeywords.push(alias);
        break;
      }
    }
  }

  const sections = [
    { name: 'Experience/Work History', patterns: [/experience/i, /work history/i, /employment/i, /professional experience/i] },
    { name: 'Education', patterns: [/education/i, /university/i, /degree/i, /bachelor/i, /master/i] },
    { name: 'Skills Section', patterns: [/skills/i, /technical skills/i, /competencies/i] },
    { name: 'Projects', patterns: [/projects/i, /portfolio/i, /project work/i] },
    { name: 'Contact Info', patterns: [/@/i, /phone/i, /email/i] },
  ];

  const missingSections: string[] = [];
  for (const section of sections) {
    if (!section.patterns.some((p) => p.test(text))) {
      missingSections.push(section.name);
    }
  }

  const hasQuantifiedAchievements = /(\d+%|\d+x|\d+,\d+|\$\d+|increased|decreased|reduced|improved|saved|generated)/i.test(text);

  const suggestions: string[] = [];
  if (wordCount < 200) suggestions.push('Your resume seems short. Aim for 300-600 words with concrete details about your experience.');
  if (wordCount > 900) suggestions.push('Your resume may be too long. Consider trimming to 1-2 pages focusing on the most relevant experience.');
  if (extractedSkills.length < 5) suggestions.push('Add more specific technical skills. Recruiters search by keywords, so include the tools and frameworks you know.');
  if (!hasQuantifiedAchievements) suggestions.push('Quantify your achievements with numbers (e.g., "Improved performance by 40%", "Led a team of 5"). This makes your impact concrete.');
  if (missingSections.includes('Experience/Work History')) suggestions.push('Add a clearly labeled Experience section with your roles, dates, and responsibilities.');
  if (missingSections.includes('Education')) suggestions.push('Include an Education section with your degree, institution, and graduation year.');
  if (missingSections.includes('Skills Section')) suggestions.push('Create a dedicated Skills section listing your technical and soft skills.');
  if (missingSections.includes('Projects')) suggestions.push('Add a Projects section showcasing practical work, especially if you are early in your career.');
  if (matchedKeywords.length > 0 && extractedSkills.length < 8) suggestions.push('Consider adding more keywords relevant to your target roles to improve ATS (Applicant Tracking System) visibility.');
  if (suggestions.length === 0) suggestions.push('Your resume looks well-structured. Tailor keywords to each specific job you apply for.');

  let score = 0;
  if (wordCount >= 200 && wordCount <= 900) score += 20;
  else if (wordCount > 0) score += 10;
  score += Math.min(extractedSkills.length * 6, 30);
  score += (5 - missingSections.length) * 6;
  if (hasQuantifiedAchievements) score += 12;
  const hasActionVerbs = /developed|built|designed|implemented|managed|led|created|launched|optimized|architected/i.test(text);
  if (hasActionVerbs) score += 8;
  const hasContact = /@/.test(text);
  if (hasContact) score += 5;
  score = Math.min(score, 100);

  let summary = '';
  if (score >= 80) summary = 'Excellent resume. It is well-structured and keyword-rich, positioning you well for most roles.';
  else if (score >= 60) summary = 'Good resume with solid foundations. A few targeted improvements will make it stand out more.';
  else if (score >= 40) summary = 'Fair resume. There are several areas to strengthen to improve your chances with recruiters and ATS systems.';
  else summary = 'Your resume needs significant work. Focus on adding detail, skills, and structure to present yourself effectively.';

  return {
    extractedSkills,
    score,
    matchedKeywords,
    missingSections,
    suggestions,
    wordCount,
    hasQuantifiedAchievements,
    summary,
  };
}
