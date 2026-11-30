// In-memory registered project cache for serverless runtime
export interface StoredProject {
  id: string;
  name: string;
  description?: string;
  targetBaseUrl: string;
  isVerified: boolean;
  organizationId: string;
  createdAt: number;
  scenarios: any[];
}

const globalProjects: StoredProject[] = (global as any).__SCALELAB_PROJECTS || [];
(global as any).__SCALELAB_PROJECTS = globalProjects;

export function getProjectsByOrg(orgId?: string): StoredProject[] {
  if (!orgId) return globalProjects;
  return globalProjects.filter((p) => p.organizationId === orgId);
}

export function saveProject(project: StoredProject): void {
  // Avoid duplicate by ID
  const existingIndex = globalProjects.findIndex((p) => p.id === project.id);
  if (existingIndex >= 0) {
    globalProjects[existingIndex] = project;
  } else {
    globalProjects.unshift(project);
  }
}
