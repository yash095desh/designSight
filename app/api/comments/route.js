import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connect from "@/lib/mongodb";
import Comment from '@/modals/Comment';

// POST - Create a new comment
export async function POST(request) {
  try {
    await connect();
    
    const body = await request.json();
    const { feedbackId, userName, content } = body;

    // Validate required fields
    if (!feedbackId || !userName || !content) {
      return NextResponse.json(
        { error: 'feedbackId, userName, and content are required' },
        { status: 400 }
      );
    }

    // Validate feedbackId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(feedbackId)) {
      return NextResponse.json(
        { error: 'Invalid feedbackId format' },
        { status: 400 }
      );
    }



    // Create new comment
    const newComment = new Comment({
      feedbackId,
      userName,
      content: content.trim(),
      timestamp: new Date()
    });

    const savedComment = await newComment.save();

    return NextResponse.json(
      { 
        message: 'Comment created successfully',
        comment: savedComment
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - Retrieve comments for a specific feedback
export async function GET(request) {
  try {
    await connect();
    
    const { searchParams } = new URL(request.url);
    const feedbackId = searchParams.get('feedbackId');

    if (!feedbackId) {
      return NextResponse.json(
        { error: 'feedbackId parameter is required' },
        { status: 400 }
      );
    }

    // Validate feedbackId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(feedbackId)) {
      return NextResponse.json(
        { error: 'Invalid feedbackId format' },
        { status: 400 }
      );
    }

    // Build query
    const query = { feedbackId };
    

    const comments = await Comment.find(query)
      .sort({ timestamp: 1 }) // Sort by oldest first
      .lean(); // Use lean() for better performance

    return NextResponse.json({
      comments,
      count: comments.length
    });

  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}