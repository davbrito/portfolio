import type { ProjectStatus } from "@/lib/project-status";

/**
 * Row shapes for the profile data that `findProfile` adapts from YAML storage
 * into the shape consumed by the landing page.
 */

export interface ExperienceRow {
  id: string;
  profileId: string;
  title: string;
  company: string;
  location: string;
  period: string;
  highlights: readonly string[] | null;
}

export interface SkillsRow {
  id: string;
  profileId: string;
  name: string;
  level: string;
  group: string;
}

export interface ProyectsRow {
  id: string;
  profileId: string;
  title: string;
  description: string;
  problem: string;
  role: string;
  result: string;
  status: ProjectStatus;
  featured: boolean;
  url: string | null;
  repoUrl: string | null;
  image: string | null;
  imageAlt: string | null;
  tags: readonly string[] | null;
  order: number;
}

export interface ProfileWithRelations {
  userId: string;
  name: string;
  title: string;
  location: string;
  experience: string;
  description: string;
  brief: string;
  aboutImage: string | null;
  aboutImageAlt: string;
  aboutText: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  email: string | null;
  active: boolean;
  available: boolean;
  experiences: ExperienceRow[];
  skills: SkillsRow[];
  proyects: ProyectsRow[];
}
