import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ARCHIVE_PROJECTS, CASE_STUDIES, ProjectCategory } from '@/data/portfolio';
import { cn } from '@/lib/utils';
import { applyRouteSeo } from '@/lib/seo';

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Generative AI',
  'AI Infrastructure',
  'Machine Learning',
  'Robotics',
  'Data Science',
  'Software Engineering',
];

const ProjectArchive: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
    return applyRouteSeo({
      title: 'All Projects Archive — Rohan Datusalia',
      description:
        'Complete repository index of flagship AI systems, RAG agents, LLM infrastructure, machine learning competitions, and software engineering projects by Rohan Datusalia.',
      path: '/projects',
      type: 'website',
    });
  }, []);

  const flagshipList = Object.values(CASE_STUDIES).map((c) => ({
    id: c.slug,
    title: c.title,
    subtitle: c.tagline,
    category: c.category,
    categories: [c.category] as ProjectCategory[],
    duration: c.timeframe,
    outcome: c.outcome,
    technologies: c.technologies.slice(0, 4),
    repoUrl: c.repoUrl,
    caseStudySlug: c.slug,
  }));

  const combined = useMemo(() => [...flagshipList, ...ARCHIVE_PROJECTS], [flagshipList]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return combined;
    return combined.filter((p) => p.categories.includes(selectedCategory));
  }, [combined, selectedCategory]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main id="main-content" className="flex-1 py-12 sm:py-16">
        <div className="editorial-container space-y-10">
          <div className="space-y-4 max-w-2xl">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to overview
            </Link>
            <h1 className="section-heading font-semibold text-foreground">All Projects</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Complete index of flagship AI systems, competition pipelines, research reproductions,
              and software engineering repositories.
            </p>
          </div>

          {/* Archive Filters */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter project archive">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors',
                  selectedCategory === cat
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Compact Archive Rows */}
          <div className="divide-y divide-border border-y border-border">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
              >
                <div className="lg:col-span-3 space-y-0.5">
                  <span className="font-mono text-xs text-primary">{item.category}</span>
                  <p className="font-mono text-xs text-muted-foreground">{item.duration}</p>
                </div>

                <div className="lg:col-span-6 space-y-1">
                  <h2 className="text-base sm:text-lg font-semibold text-foreground">
                    {item.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                  <p className="text-xs text-foreground/85 pt-0.5">{item.outcome}</p>
                </div>

                <div className="lg:col-span-3 flex flex-wrap lg:justify-end items-center gap-4 text-sm">
                  {item.caseStudySlug && (
                    <Link
                      to={`/work/${item.caseStudySlug}`}
                      className="inline-flex items-center gap-1 text-foreground hover:text-primary font-medium"
                    >
                      Case study
                      <ArrowRight className="h-3.5 w-3.5 text-primary" />
                    </Link>
                  )}
                  {item.repoUrl && (
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProjectArchive;
