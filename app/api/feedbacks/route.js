import { NextRequest, NextResponse } from 'next/server';
import connect from '@/lib/mongodb';
import { Feedback } from '@/modals/Feedback';

export async function GET(request) {
  try {
    await connect();

    const { searchParams } = new URL(request.url);
    const imageId = searchParams.get('imageId');

    if (!imageId) {
      return NextResponse.json(
        { error: 'imageId query parameter is required' },
        { status: 400 }
      );
    }

    const feedbacks = await Feedback.find({ imageId }).sort({ createdAt: -1 });

    return NextResponse.json({ feedbacks }, { status: 200 });
  } catch (error) {
    console.error('Error fetching feedbacks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch feedbacks' },
      { status: 500 }
    );
  }
}
