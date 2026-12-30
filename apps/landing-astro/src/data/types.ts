export type Proficiency = "EXPERT" | "ADVANCED" | "INTERMEDIATE" | "PROFICIENT";

export interface TechItem {
  /** Stable `tech_id` from technologies.json — the join key across the site. */
  id: string;
  name: string;
  /** Raw years value from the data. It can hold a placeholder, so never render it directly. */
  years: string;
  /**
   * Absent for entries added after the level scale was retired — the site no
   * longer renders it, and inventing one would be exactly the unfalsifiable
   * claim P1 removed. Only the CV generator still reads a level.
   */
  level?: Proficiency;
  /** Brand color for the tech, from ui-metadata.json. */
  color: string;
}

export interface TechCategory {
  title: string;
  items: TechItem[];
}

export type EmploymentType = "Full-time" | "Contractor" | "Freelance";

export interface WorkExperience {
  id: string;
  role: string;
  company: string;
  subtitle?: string;
  period: string;
  /**
   * Rendered as a badge so overlapping entries (a contract alongside a
   * full-time role) read as intentional rather than as a data bug.
   */
  employmentType: EmploymentType;
  /** True only for the single role with `end_date: "present"`. */
  isCurrent: boolean;
  description: string;
  highlights: string[];
  technologies: TechItem[];
}
