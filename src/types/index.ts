export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  role: string;
  timeline: string;
  keyFeatures: string[];
  featured: boolean;
}
