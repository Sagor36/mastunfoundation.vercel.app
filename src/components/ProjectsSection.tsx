import { useState } from 'react';
import type { Language, Project } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ProjectsSectionProps {
  lang: Language;
  projects: Project[];
  onDonateProject: (categoryId: string) => void;
}

export function ProjectsSection({
  lang,
  projects,
  onDonateProject,
}: ProjectsSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const visibleProjects = showAll ? projects : projects.slice(0, 3);

  return (
    <section id="projects-section" className="max-w-[1160px] mx-auto px-4 pt-12 pb-6">
      <div className="text-center mb-8">
        <h2 className="inline-block text-xl sm:text-2xl font-bold text-[#0B70B8] border-b-2 border-[#0B70B8] pb-1.5">
          {lang === 'bn' ? 'আমাদের প্রকল্প ও কর্মসূচি' : 'Our Projects & Programs'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleProjects.map((project) => {
          const title = lang === 'bn' ? project.titleBn : project.titleEn;
          const desc = lang === 'bn' ? project.descriptionBn : project.descriptionEn;
          return (
            <article
              key={project.id}
              className="bg-white border border-slate-200 rounded-md overflow-hidden flex flex-col shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <ResilientImage
                  src={project.imageUrl}
                  alt={title}
                  fallbackTitle={title}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>

              <div className="p-4 flex-1 flex flex-col">
                {project.isDemo && (
                  <div className="text-[11px] font-medium text-slate-500 mb-1">
                    {lang === 'bn'
                      ? 'নমুনা কর্মসূচি · Demo Program'
                      : 'Demo Program · Sample'}
                  </div>
                )}
                <h3 className="text-base font-bold text-slate-900 text-center mb-2 line-clamp-1">
                  {title}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed text-center line-clamp-3 mb-4 flex-1">
                  {desc}
                </p>

                <button
                  type="button"
                  onClick={() => onDonateProject(project.categoryId)}
                  className="w-full py-2 px-4 bg-[#0B70B8] hover:bg-[#095a94] text-white text-sm font-semibold rounded transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'দান করুন' : 'Donate'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {projects.length > 3 && (
        <div className="text-center mt-8">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center justify-center px-6 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
          >
            {showAll
              ? lang === 'bn'
                ? 'কম দেখুন'
                : 'Show Less'
              : lang === 'bn'
              ? 'আরও দেখুন'
              : 'See More'}
          </button>
        </div>
      )}
    </section>
  );
}
