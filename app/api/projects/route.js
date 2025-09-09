// app/api/projects/route.ts
import { NextResponse } from 'next/server';
import connect from '../../../lib/mongodb';
import Projects from '@/modals/Projects';


export async function GET(request) {
  try {
    await connect();
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const projects = await Projects.find({ userId }).sort({ createdAt: -1 });
    
    return NextResponse.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}


export async function POST(request) {
  try {
    await connect();
    
    const { name, userId } = await request.json();
    
    if (!name || !userId) {
      return NextResponse.json(
        { error: 'Name and userId are required' },
        { status: 400 }
      );
    }

    const project = new Projects({
      name,
      userId,
    });

    await project.save();
    
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    );
  }
}




