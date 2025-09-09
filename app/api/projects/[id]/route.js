import { NextRequest, NextResponse } from 'next/server';
import connect from '@/lib/mongodb';
import Projects from '@/modals/Projects';

export async function GET(
  request,
  { params }
) {
  try {
    await connect();

    const { id } = await params;
    
    const project = await Projects.findById(id);
    
    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(project);
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      { error: 'Failed to fetch project' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request,
  { params }
) {
  try {
    await connect();
    
    const updates = await request.json();
    const { id } = await params;
    
    const project = await Projects.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    );
    
    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(project);
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 }
    );
  }
}