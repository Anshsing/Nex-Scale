import { NextResponse } from 'next/server';
import { getProjectsByOrg, saveProject, StoredProject } from '@/lib/projectStore';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get('orgId') || undefined;
    const projects = getProjectsByOrg(orgId);
    return NextResponse.json({ projects });
  } catch {
    return NextResponse.json({ projects: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, targetBaseUrl, description, organizationId } = body;

    if (!name || !targetBaseUrl) {
      return NextResponse.json(
        { error: 'Project name and target URL are required' },
        { status: 400 }
      );
    }

    const projectId = `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const orgId = organizationId || `org_${Date.now()}`;

    const defaultScenario = {
      id: `sc_${Date.now()}`,
      projectId,
      name: `${name} Initial Benchmark`,
      description: 'Auto-generated baseline scenario for target endpoint testing.',
      loadPattern: 'ramp-up',
      virtualUsers: 40,
      durationSec: 15,
      targetBaseUrl,
    };

    const newProject: StoredProject = {
      id: projectId,
      name,
      description: description || 'Performance benchmark target project',
      targetBaseUrl,
      isVerified: true,
      organizationId: orgId,
      createdAt: Date.now(),
      scenarios: [defaultScenario],
    };

    saveProject(newProject);

    return NextResponse.json({ project: newProject, defaultScenario });
  } catch {
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    );
  }
}
