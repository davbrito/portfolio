import { Mono, Panel, pad } from "@/components/pages/landing/primitives";
import type { Project } from "@/data/portfolio";
import { PROJECT_STATUS_LABELS } from "@/lib/project-status";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon, LockIcon } from "lucide-react";

interface Props {
  projects: Project[];
}

function CaseField({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <div>
      <Mono className="text-muted-foreground/70">{label}</Mono>
      <p className="text-muted-foreground mt-1 text-[15px] leading-relaxed text-pretty">{text}</p>
    </div>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {project.url ? (
        <a
          href={project.url}
          target="_blank"
          rel="noreferrer"
          className="pressable bg-primary text-primary-foreground hover:bg-primary/85 focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 px-3.5 text-sm font-medium focus-visible:ring-1 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Ver en vivo
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </a>
      ) : null}
      {project.repoUrl ? (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="pressable border-border text-foreground hover:border-foreground focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 border px-3.5 text-sm font-medium focus-visible:ring-1 focus-visible:outline-none"
        >
          Código
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </a>
      ) : null}
      {!project.url && !project.repoUrl ? (
        <span className="text-muted-foreground text-sm">Proyecto privado, sin enlace público</span>
      ) : null}
    </div>
  );
}

function ProjectImage({ project, sizes }: { project: Project; sizes: string }) {
  if (!project.image) return null;
  const managed = project.image.startsWith("/profile/assets/");
  const widthSet = (format: "avif" | "webp") =>
    `${project.image}?w=640&f=${format} 640w, ${project.image}?w=1280&f=${format} 1280w`;

  return (
    <picture className="absolute inset-0 block">
      {managed ? (
        <>
          <source type="image/avif" srcSet={widthSet("avif")} sizes={sizes} />
          <source type="image/webp" srcSet={widthSet("webp")} sizes={sizes} />
        </>
      ) : null}
      <img
        src={project.image}
        alt={project.imageAlt || project.title}
        className="h-full w-full object-cover"
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const tags = project.tags ?? [];
  const hasCaseStudy = Boolean(project.problem || project.role || project.result);

  return (
    <article
      className={cn(
        "project-card border-border bg-card hover:border-primary/60 group flex flex-col overflow-hidden border transition-colors duration-200",
        project.image && "lg:grid lg:grid-cols-12",
      )}
    >
      {project.image ? (
        <div className="project-media border-border relative aspect-video overflow-hidden border-b lg:col-span-6 lg:aspect-auto lg:border-r lg:border-b-0">
          <ProjectImage project={project} sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      ) : null}

      <div className={cn("flex flex-1 flex-col p-5 md:p-6", project.image && "lg:col-span-6")}>
        <div className="flex items-center justify-between gap-3">
          <Mono className="text-primary">{pad(index + 1)} · Destacado</Mono>
          <Mono className="text-muted-foreground inline-flex items-center gap-1.5">
            {!project.url && !project.repoUrl ? <LockIcon className="h-3 w-3" aria-hidden /> : null}
            {PROJECT_STATUS_LABELS[project.status]}
          </Mono>
        </div>

        <h3 className="font-display text-foreground mt-4 text-2xl font-semibold tracking-[-0.02em] md:text-3xl">
          {project.title}
        </h3>
        {project.description ? (
          <p className="text-muted-foreground mt-3 max-w-2xl text-[15px] leading-relaxed text-pretty">
            {project.description}
          </p>
        ) : null}

        {hasCaseStudy ? (
          <div className="border-border mt-5 grid gap-4 border-t pt-5 sm:grid-cols-3">
            <CaseField label="Problema" text={project.problem} />
            <CaseField label="Rol" text={project.role} />
            <CaseField label="Resultado" text={project.result} />
          </div>
        ) : null}

        {tags.length > 0 ? (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tecnologías">
            {tags.map((tag) => (
              <li key={tag} className="bg-secondary text-foreground/90 px-2 py-0.5 font-mono text-xs">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-6">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

function CompactProject({ project, index }: { project: Project; index: number }) {
  const tags = project.tags ?? [];

  return (
    <article className="border-border hover:border-primary/50 group flex flex-col gap-3 border-b py-5 transition-colors sm:flex-row sm:items-start sm:gap-5">
      <Mono className="text-muted-foreground/70 shrink-0 pt-1">{pad(index + 1)}</Mono>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-display text-foreground text-lg font-semibold tracking-[-0.01em]">{project.title}</h3>
          <Mono className="text-muted-foreground inline-flex items-center gap-1.5">
            {!project.url && !project.repoUrl ? <LockIcon className="h-3 w-3" aria-hidden /> : null}
            {PROJECT_STATUS_LABELS[project.status]}
          </Mono>
        </div>
        {project.description ? (
          <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed text-pretty">{project.description}</p>
        ) : null}
        {tags.length > 0 ? (
          <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Tecnologías">
            {tags.map((tag) => (
              <li key={tag} className="bg-secondary text-foreground/90 px-2 py-0.5 font-mono text-xs">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        {project.url ? (
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Ver ${project.title} en vivo`}
            className="pressable text-primary hover:text-foreground focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 text-sm font-medium focus-visible:ring-1 focus-visible:outline-none"
          >
            Ver
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        ) : null}
        {project.repoUrl ? (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Ver código de ${project.title}`}
            className="pressable text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 text-sm font-medium focus-visible:ring-1 focus-visible:outline-none"
          >
            Código
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        ) : null}
      </div>
    </article>
  );
}

export default function Projects({ projects }: Props) {
  if (projects.length === 0) {
    return (
      <Panel className="px-6 py-10 text-center">
        <Mono className="text-muted-foreground">Pronto: una selección de proyectos en los que he trabajado</Mono>
      </Panel>
    );
  }

  const explicitFeatured = projects.filter((project) => project.featured);
  const featured = (explicitFeatured.length > 0 ? explicitFeatured : projects.slice(0, 2)).slice(0, 3);
  const rest = projects.filter((project) => !featured.includes(project));

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        {featured.map((project) => (
          <FeaturedProject key={project.id} project={project} index={projects.indexOf(project)} />
        ))}
      </div>

      {rest.length > 0 ? (
        <div>
          <Mono className="text-muted-foreground/70">Otros proyectos</Mono>
          <div className="border-border mt-3 border-t">
            {rest.map((project) => (
              <CompactProject key={project.id} project={project} index={projects.indexOf(project)} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
