export const ROLE_TEMPLATES = [
  {
    id: 'frontend',
    title: 'Frontend React Intern',
    subtitle: 'UI engineering & modern web apps',
    icon: 'code-2',
    iconBgClass:
      'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Testing'],
    jobDescription: `Frontend React Intern — Role Requirements:
- Build responsive, accessible web interfaces using React 18, TypeScript, and Tailwind CSS.
- Integrate REST APIs with clean loading, empty, and error states.
- Write component and unit tests using Jest, Vitest, or React Testing Library.
- Collaborate using Git branches, clear README documentation, and pull requests.`,
  },
  {
    id: 'python',
    title: 'Python Backend Developer',
    subtitle: 'FastAPI, databases & containers',
    icon: 'terminal',
    iconBgClass:
      'bg-light-verified-container dark:bg-dark-verified-container text-light-verified dark:text-dark-verified',
    tags: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    jobDescription: `Python Backend Developer — Role Requirements:
- Design and maintain RESTful APIs using Python and FastAPI or Django.
- Implement JWT authentication and input validation middleware.
- Model relational data and write optimized SQL queries for PostgreSQL.
- Containerize applications with Docker and write automated integration tests with pytest.`,
  },
  {
    id: 'fullstack',
    title: 'Full-Stack Developer Intern',
    subtitle: 'End-to-end product engineering',
    icon: 'brain-circuit',
    iconBgClass:
      'bg-soft-lavender dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary',
    tags: ['React', 'Node.js', 'REST APIs', 'JWT', 'CI/CD'],
    jobDescription: `Full-Stack Developer Intern — Role Requirements:
- Develop full-stack features with React, TypeScript, and Node.js/Express.
- Build and document REST APIs with JWT authentication backed by PostgreSQL or MongoDB.
- Add automated testing (Jest / Vitest / Supertest) and CI/CD workflows via GitHub Actions.
- Containerize services with Docker for consistent local development.`,
  },
  {
    id: 'devops',
    title: 'Cloud & DevOps Intern',
    subtitle: 'CI/CD pipelines & containerization',
    icon: 'rocket',
    iconBgClass:
      'bg-light-partial-container dark:bg-dark-partial-container text-light-partial dark:text-dark-partial',
    tags: ['Docker', 'CI/CD', 'Python', 'Testing'],
    jobDescription: `Cloud & DevOps Intern — Role Requirements:
- Containerize Node.js or Python microservices with Docker and docker-compose.
- Build automated CI/CD workflows using GitHub Actions for linting and testing.
- Maintain clean Git repository hygiene, environment templates, and deployment documentation.
- Support backend REST API monitoring and automated integration test suites.`,
  },
];

export const QUICK_TEST_HANDLES = [
  { handle: 'tiangolo', label: '@tiangolo (Python/FastAPI)' },
  { handle: 'kamranahmedse', label: '@kamranahmedse (Full-Stack)' },
  { handle: 'bradtraversy', label: '@bradtraversy (Web/JS)' },
  { handle: 'vercel', label: '@vercel (Frontend/Next)' },
];
