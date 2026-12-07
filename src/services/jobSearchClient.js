import { SKILL_CATALOG } from '../data/skillCatalog.js';
import { crawlGitHubArtifacts } from './githubClient.js';

/**
 * Live Job Discovery Service aggregating:
 * - /api/jobs (Adzuna Regional API + Public Greenhouse ATS Boards)
 * - Remotive Public API
 * - Arbeitnow Public Job Board API
 */

function stripHtml(html) {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function inferDomainKeywordsFromProfile(languages = [], extraBioText = '', track = 'all') {
  const combined = `${languages.join(' ')} ${extraBioText}`.toLowerCase();
  const matched = [];

  for (const rule of SKILL_CATALOG) {
    if (rule.keywords.some((kw) => combined.includes(kw))) {
      matched.push(rule.name);
    }
  }

  let searchTerm = 'software developer';
  if (track && track !== 'all') {
    searchTerm = track;
  } else if (combined.includes('python') || combined.includes('fastapi') || combined.includes('django')) {
    searchTerm = 'python backend';
  } else if (combined.includes('react') || combined.includes('typescript')) {
    searchTerm = 'react frontend';
  } else if (combined.includes('node') || combined.includes('express') || combined.includes('full-stack')) {
    searchTerm = 'full stack';
  } else if (combined.includes('docker') || combined.includes('devops')) {
    searchTerm = 'devops';
  }

  return {
    searchTerm,
    inferredSkills: matched.length > 0 ? matched.slice(0, 6) : ['Python', 'TypeScript', 'REST API Design'],
  };
}

function scoreJobMatch(jobText, inferredSkills) {
  const lower = (jobText || '').toLowerCase();
  if (inferredSkills.length === 0) return 62;
  let hits = 0;
  for (const sk of inferredSkills) {
    const firstWord = sk.toLowerCase().split(/[\s&/]+/)[0];
    if (firstWord && lower.includes(firstWord)) hits += 1;
  }
  return Math.min(96, Math.max(48, Math.round(45 + (hits / inferredSkills.length) * 52)));
}

function matchesLocationCriteria(jobLocation, country, remoteOnly) {
  const loc = (jobLocation || '').toLowerCase();
  if (remoteOnly && !loc.includes('remote') && !loc.includes('worldwide') && !loc.includes('anywhere')) {
    return false;
  }
  if (!country || country === 'any') return true;
  if (country === 'india') return loc.includes('india') || loc.includes('in') || loc.includes('apac') || loc.includes('worldwide') || loc.includes('anywhere');
  if (country === 'usa') return loc.includes('usa') || loc.includes('us') || loc.includes('united states') || loc.includes('americas') || loc.includes('worldwide');
  if (country === 'europe') return loc.includes('europe') || loc.includes('uk') || loc.includes('gb') || loc.includes('germany') || loc.includes('eu') || loc.includes('worldwide');
  if (country === 'worldwide') return loc.includes('worldwide') || loc.includes('anywhere') || loc.includes('remote');
  return true;
}

function matchesLevelCriteria(jobTitle, jobDesc, level) {
  if (!level || level === 'any') return true;
  const text = `${jobTitle} ${jobDesc}`.toLowerCase();
  if (level === 'intern') return /intern|trainee|graduate|entry|junior|fresher/.test(text);
  if (level === 'junior') return /junior|entry|associate|0-2|1-2|software engineer/.test(text);
  if (level === 'mid') return /mid|senior|lead|staff/.test(text);
  return true;
}

const CURATED_FALLBACK_JOBS = [
  {
    id: 'fallback-job-1',
    title: 'Backend Python / FastAPI Engineer (Junior)',
    company: 'CloudScale Campus Labs',
    location: 'India / Remote',
    source: 'Curated Fallback Feed',
    url: 'https://remotive.com/remote-jobs/software-dev',
    tags: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    description:
      'Build scalable RESTful microservices using Python and FastAPI backed by PostgreSQL. Write automated pytest integration suites, containerize services with Docker, and collaborate via GitHub Actions CI/CD workflows.',
  },
  {
    id: 'fallback-job-2',
    title: 'Frontend React & TypeScript Developer Intern',
    company: 'PixelCraft Studio',
    location: 'Worldwide / Remote',
    source: 'Curated Fallback Feed',
    url: 'https://www.arbeitnow.com/',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Vitest'],
    description:
      'Develop accessible, responsive web dashboards using React 18, TypeScript, and Tailwind CSS. Integrate REST APIs with clean error boundaries and write Vitest / React Testing Library component specs.',
  },
  {
    id: 'fallback-job-3',
    title: 'Full-Stack Software Engineer (Entry Level)',
    company: 'LaunchPad Systems',
    location: 'Bengaluru, India / Remote',
    source: 'Curated Fallback Feed',
    url: 'https://remotive.com/remote-jobs/software-dev',
    tags: ['React', 'Node.js', 'SQL', 'JWT', 'Docker'],
    description:
      'Own full-stack product features using React, TypeScript, Node.js/Express, and PostgreSQL. Implement JWT authentication, API input validation, Dockerfiles, and automated CI test suites.',
  },
  {
    id: 'fallback-job-4',
    title: 'Junior Platform & DevOps Engineer',
    company: 'NimbusOps EU',
    location: 'Europe / Remote',
    source: 'Curated Fallback Feed',
    url: 'https://www.arbeitnow.com/',
    tags: ['Docker', 'CI/CD', 'Python', 'GitHub Actions'],
    description:
      'Maintain Dockerized services, GitHub Actions CI/CD workflows, automated smoke tests, and observability dashboards for cloud microservices.',
  },
];

export async function discoverLiveJobs({
  username,
  bioText = '',
  country = 'any',
  level = 'any',
  track = 'all',
  remoteOnly = false,
}) {
  let detectedLanguages = [];
  let githubBio = '';
  let profileUrl = '';

  if (username) {
    try {
      const crawl = await crawlGitHubArtifacts(username);
      detectedLanguages = Array.from(crawl.evidenceIndex.repoLanguages.keys());
      githubBio = crawl.user.bio || '';
      profileUrl = crawl.user.html_url || `https://github.com/${crawl.user.login}`;
    } catch {
      // Proceed using bioText if GitHub lookup fails
    }
  }

  const { searchTerm, inferredSkills } = inferDomainKeywordsFromProfile(
    detectedLanguages,
    `${githubBio} ${bioText}`,
    track
  );

  const liveJobs = [];

  // 1. Server-side aggregated boards (Adzuna + Greenhouse ATS)
  try {
    const apiRes = await fetch(
      `/api/jobs?q=${encodeURIComponent(searchTerm)}&country=${encodeURIComponent(country)}`
    );
    if (apiRes.ok) {
      const apiData = await apiRes.json();
      for (const item of apiData?.jobs || []) {
        if (!matchesLocationCriteria(item.location, country, remoteOnly)) continue;
        if (!matchesLevelCriteria(item.title, item.description, level)) continue;
        liveJobs.push({
          ...item,
          matchScore: scoreJobMatch(`${item.title} ${item.description}`, inferredSkills),
        });
      }
    }
  } catch {
    // Continue to client-accessible public APIs
  }

  // 2. Remotive Public API
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(
      `https://remotive.com/api/remote-jobs?category=software-dev&search=${encodeURIComponent(searchTerm)}&limit=18`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.jobs)) {
        for (const item of data.jobs) {
          const cleanDesc = stripHtml(item.description).slice(0, 1400);
          const loc = item.candidate_required_location || 'Remote';
          if (!matchesLocationCriteria(loc, country, remoteOnly)) continue;
          if (!matchesLevelCriteria(item.title, cleanDesc, level)) continue;

          liveJobs.push({
            id: `remotive-${item.id}`,
            title: item.title,
            company: item.company_name,
            location: loc,
            source: 'Remotive Live API',
            url: item.url,
            tags: Array.isArray(item.tags) && item.tags.length > 0 ? item.tags.slice(0, 4) : inferredSkills.slice(0, 3),
            description: `${item.title} at ${item.company_name} — ${cleanDesc}`,
            matchScore: scoreJobMatch(`${item.title} ${cleanDesc}`, inferredSkills),
          });
        }
      }
    }
  } catch {
    // Try Arbeitnow below
  }

  // 3. Arbeitnow Public API
  if (liveJobs.length < 4) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const res = await fetch('https://www.arbeitnow.com/api/job-board-api', { signal: controller.signal });
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.data)) {
          const filtered = data.data.filter((j) =>
            /engineer|developer|python|react|full|backend|frontend|devops/i.test(`${j.title} ${j.tags?.join(' ')}`)
          );
          for (const item of filtered) {
            const cleanDesc = stripHtml(item.description).slice(0, 1400);
            const loc = item.location || (item.remote ? 'Remote' : 'Europe');
            const effectiveLoc = item.remote ? `${loc} (Remote)` : loc;
            if (!matchesLocationCriteria(effectiveLoc, country, remoteOnly)) continue;
            if (!matchesLevelCriteria(item.title, cleanDesc, level)) continue;

            liveJobs.push({
              id: `arbeitnow-${item.slug}`,
              title: item.title,
              company: item.company_name,
              location: effectiveLoc,
              source: 'Arbeitnow Live API',
              url: item.url,
              tags: Array.isArray(item.tags) ? item.tags.slice(0, 4) : [],
              description: `${item.title} at ${item.company_name} — ${cleanDesc}`,
              matchScore: scoreJobMatch(`${item.title} ${cleanDesc}`, inferredSkills),
            });
            if (liveJobs.length >= 10) break;
          }
        }
      }
    } catch {
      // Fallback below
    }
  }

  const filteredFallback = CURATED_FALLBACK_JOBS.filter(
    (j) =>
      matchesLocationCriteria(j.location, country, remoteOnly) &&
      matchesLevelCriteria(j.title, j.description, level)
  );
  const fallbackPool = filteredFallback.length > 0 ? filteredFallback : CURATED_FALLBACK_JOBS;

  const finalJobs =
    liveJobs.length > 0
      ? liveJobs.slice(0, 9).sort((a, b) => b.matchScore - a.matchScore)
      : fallbackPool.map((j) => ({
          ...j,
          matchScore: scoreJobMatch(`${j.title} ${j.description}`, inferredSkills),
        }));

  return {
    searchTerm,
    inferredSkills,
    detectedLanguages,
    profileUrl,
    jobs: finalJobs,
    isLiveFeed: liveJobs.length > 0,
  };
}
