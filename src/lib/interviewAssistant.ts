// AI Interview Preparation Assistant - generates tailored interview questions
// and preparation tips based on job role, category, and required skills.

type Question = {
  question: string;
  category: 'technical' | 'behavioral' | 'experience' | 'role-specific';
  difficulty: 'easy' | 'medium' | 'hard';
  tips: string;
};

const BEHAVIORAL_QUESTIONS: Question[] = [
  {
    question: 'Tell me about yourself and your professional background.',
    category: 'behavioral',
    difficulty: 'easy',
    tips: 'Keep it to 2 minutes. Structure as: present role, past experience, why this role. Tailor to the job.',
  },
  {
    question: 'Describe a challenging project you worked on. How did you handle it?',
    category: 'behavioral',
    difficulty: 'medium',
    tips: 'Use the STAR method: Situation, Task, Action, Result. Quantify the outcome.',
  },
  {
    question: 'Tell me about a time you had a conflict with a teammate. How did you resolve it?',
    category: 'behavioral',
    difficulty: 'medium',
    tips: 'Show empathy, active listening, and a collaborative resolution. Avoid blaming others.',
  },
  {
    question: 'Describe a time you failed. What did you learn from it?',
    category: 'behavioral',
    difficulty: 'medium',
    tips: 'Pick a real failure, own it, and focus on the lesson and how you applied it since.',
  },
  {
    question: 'Why do you want to work for this company?',
    category: 'behavioral',
    difficulty: 'easy',
    tips: 'Research the company. Mention specific products, values, or recent news. Connect to your goals.',
  },
  {
    question: 'Where do you see yourself in five years?',
    category: 'behavioral',
    difficulty: 'easy',
    tips: 'Show ambition aligned with the company growth path. Avoid saying "in your job".',
  },
  {
    question: 'Tell me about a time you had to learn something quickly for a project.',
    category: 'behavioral',
    difficulty: 'medium',
    tips: 'Highlight your learning process, resourcefulness, and the successful outcome.',
  },
];

const SKILL_QUESTIONS: Record<string, Question[]> = {
  'React': [
    { question: 'Explain the difference between state and props in React.', category: 'technical', difficulty: 'easy', tips: 'Props are read-only inputs from parent; state is internal and mutable via setState.' },
    { question: 'What are React Hooks? Explain useState and useEffect.', category: 'technical', difficulty: 'medium', tips: 'Hooks let you use state and lifecycle features in function components. Give examples.' },
    { question: 'How would you optimize performance in a React application?', category: 'technical', difficulty: 'hard', tips: 'Memoization (useMemo, React.memo), code splitting, lazy loading, virtualization.' },
  ],
  'TypeScript': [
    { question: 'What is the difference between interface and type in TypeScript?', category: 'technical', difficulty: 'medium', tips: 'Both define shapes. Interfaces are extendable and better for objects; types are more flexible.' },
    { question: 'Explain generics in TypeScript with an example.', category: 'technical', difficulty: 'medium', tips: 'Generics allow reusable, type-safe components. Example: function identity<T>(arg: T): T.' },
  ],
  'Node.js': [
    { question: 'Explain the Node.js event loop.', category: 'technical', difficulty: 'medium', tips: 'Single-threaded, non-blocking. Covers call stack, callback queue, microtasks/macrotasks.' },
    { question: 'How do you handle errors in an Express application?', category: 'technical', difficulty: 'medium', tips: 'Error-handling middleware with (err, req, res, next). Centralized error handler.' },
  ],
  'Python': [
    { question: 'What are decorators in Python and how do you use them?', category: 'technical', difficulty: 'medium', tips: 'Functions that modify other functions. Used for logging, auth, caching. Use @ syntax.' },
    { question: 'Explain the difference between a list and a tuple.', category: 'technical', difficulty: 'easy', tips: 'Lists are mutable, tuples are immutable. Tuples are faster and used for fixed data.' },
  ],
  'AWS': [
    { question: 'What is the difference between EC2 and Lambda?', category: 'technical', difficulty: 'medium', tips: 'EC2 is a virtual server you manage; Lambda is serverless, event-driven, pay-per-execution.' },
  ],
  'Docker': [
    { question: 'What is a Docker container and how does it differ from a virtual machine?', category: 'technical', difficulty: 'medium', tips: 'Containers share the host OS kernel, lighter and faster. VMs have full OS, heavier.' },
  ],
  'PostgreSQL': [
    { question: 'Explain indexes in PostgreSQL and when to use them.', category: 'technical', difficulty: 'medium', tips: 'Indexes speed up reads but slow writes. Use on frequently queried columns. B-tree default.' },
  ],
  'SQL': [
    { question: 'Write a SQL query to find the second highest salary in a table.', category: 'technical', difficulty: 'medium', tips: 'Use subquery with MAX where salary < (SELECT MAX(salary)...), or LIMIT with OFFSET.' },
    { question: 'Explain JOINs in SQL.', category: 'technical', difficulty: 'easy', tips: 'INNER (intersection), LEFT (all left + matches), RIGHT, FULL OUTER. Give examples.' },
  ],
  'Figma': [
    { question: 'How do you use components and variants in Figma?', category: 'technical', difficulty: 'medium', tips: 'Components are reusable elements; variants group related components with properties.' },
  ],
  'Machine Learning': [
    { question: 'Explain overfitting and how to prevent it.', category: 'technical', difficulty: 'medium', tips: 'Model memorizes training data. Prevent with regularization, cross-validation, more data, dropout.' },
  ],
};

const ROLE_QUESTIONS: Record<string, Question[]> = {
  'Engineering': [
    { question: 'Walk me through your approach to debugging a production issue.', category: 'role-specific', difficulty: 'hard', tips: 'Reproduce, check logs, isolate, fix, test, deploy, and add monitoring. Mention postmortems.' },
    { question: 'How do you ensure code quality in your projects?', category: 'role-specific', difficulty: 'medium', tips: 'Code reviews, automated tests, CI/CD, linting, and documentation.' },
  ],
  'Design': [
    { question: 'Walk me through your design process from brief to final design.', category: 'role-specific', difficulty: 'medium', tips: 'Research, wireframes, user flows, hi-fi mockups, prototyping, testing, iteration.' },
    { question: 'How do you handle design feedback that contradicts your vision?', category: 'role-specific', difficulty: 'medium', tips: 'Listen, ask for rationale, test with users, and prioritize user needs over personal preference.' },
  ],
  'Product': [
    { question: 'How do you prioritize features in a product roadmap?', category: 'role-specific', difficulty: 'hard', tips: 'Use frameworks like RICE or MoSCoW. Balance user value, effort, and business goals.' },
    { question: 'How do you measure the success of a feature?', category: 'role-specific', difficulty: 'medium', tips: 'Define KPIs upfront: adoption, engagement, retention, revenue. Use A/B testing.' },
  ],
  'Data': [
    { question: 'Explain a machine learning project you led end-to-end.', category: 'role-specific', difficulty: 'hard', tips: 'Problem framing, data collection, EDA, modeling, evaluation, deployment, monitoring.' },
  ],
  'Marketing': [
    { question: 'How do you measure the ROI of a marketing campaign?', category: 'role-specific', difficulty: 'medium', tips: 'Track CAC, LTV, conversion rates, and attribution. Compare spend vs. revenue generated.' },
  ],
};

const GENERAL_PREP_TIPS = [
  'Research the company thoroughly: their products, recent news, values, and competitors.',
  'Review the job description and prepare examples that map to each requirement.',
  'Prepare 2-3 thoughtful questions to ask the interviewer about the role and team.',
  'Practice your answers out loud or with a friend to build confidence.',
  'Dress appropriately for the company culture and join the call/meeting 5 minutes early.',
  'Have concrete examples ready using the STAR method for behavioral questions.',
  'Be honest when you do not know something — show how you would find the answer.',
  'Send a thank-you email within 24 hours referencing specific discussion points.',
];

export type InterviewPrepResult = {
  questions: Question[];
  preparationTips: string[];
  roleOverview: string;
};

export function generateInterviewPrep(
  jobTitle: string,
  category: string,
  skills: string[],
): InterviewPrepResult {
  const questions: Question[] = [];

  // Add role-specific questions
  const catKey = Object.keys(ROLE_QUESTIONS).find(
    (k) => k.toLowerCase() === category?.toLowerCase(),
  );
  if (catKey) questions.push(...ROLE_QUESTIONS[catKey]);

  // Add skill-based technical questions
  for (const skill of skills) {
    const skillKey = Object.keys(SKILL_QUESTIONS).find(
      (k) => k.toLowerCase() === skill.toLowerCase(),
    );
    if (skillKey) {
      questions.push(...SKILL_QUESTIONS[skillKey]);
    }
  }

  // Add behavioral questions
  questions.push(...BEHAVIORAL_QUESTIONS.slice(0, 5));

  // Deduplicate by question text
  const seen = new Set<string>();
  const unique = questions.filter((q) => {
    if (seen.has(q.question)) return false;
    seen.add(q.question);
    return true;
  });

  const roleOverview = `This ${jobTitle} role${category ? ` in ${category}` : ''} will likely assess your ${
    skills.length > 0 ? skills.slice(0, 3).join(', ') + ' skills' : 'core competencies'
  }, problem-solving ability, and cultural fit. Prepare ${unique.length} questions across technical, behavioral, and role-specific areas.`;

  const preparationTips = [
    ...GENERAL_PREP_TIPS,
    ...(skills.length > 0
      ? [`Brush up on ${skills.slice(0, 4).join(', ')} — be ready to discuss real projects where you used each.`]
      : []),
  ];

  return { questions: unique.slice(0, 15), preparationTips, roleOverview };
}
