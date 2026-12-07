import { useMemo, useState } from 'react';
import { SkillRow } from './SkillRow.jsx';

export function SkillMatrix({ skills, counts }) {
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredSkills = useMemo(() => {
    if (statusFilter === 'all') return skills;
    return skills.filter((s) => s.status === statusFilter);
  }, [skills, statusFilter]);

  const filterButtons = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'verified', label: `Verified (${counts.verified})` },
    { key: 'partial', label: `Partial (${counts.partial})` },
    { key: 'missing', label: `Missing (${counts.missing})` },
  ];

  return (
    <section aria-labelledby="skill-breakdown-heading" className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2
            id="skill-breakdown-heading"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            Your Skill Proof Breakdown
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Evidence extracted from dependency manifests, routes, and repository file trees.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter skills by status">
          {filterButtons.map((btn) => {
            const active = statusFilter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => setStatusFilter(btn.key)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSkills.map((skill) => (
          <SkillRow key={skill.id} skill={skill} />
        ))}
      </div>
    </section>
  );
}
