// app/api/analyze-image-ai/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import OpenAI from 'openai';
import { Feedback } from '@/modals/Feedback';
import { Image } from '@/modals/Image';
import connect from '@/lib/mongodb';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Define feedback categories and their descriptions
const FEEDBACK_CATEGORIES = {
  'Typography Hierarchy': 'Issues with font sizes, weights, and text organization',
  'Color Accessibility': 'Problems with color contrast and accessibility standards',
  'Layout Spacing': 'Inconsistent or poor spacing between elements',
  'Call-to-Action': 'Issues with button prominence and CTA effectiveness',
  'Mobile Responsiveness': 'Problems with mobile device compatibility',
  'Visual Hierarchy': 'Issues with content prioritization and visual flow',
  'Brand Consistency': 'Deviations from brand guidelines and standards',
  'User Experience': 'General usability and user experience concerns',
  'Content Structure': 'Problems with content organization and readability'
};

// Function to convert file buffer to base64
function bufferToBase64(buffer, mimeType) {
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
}

// Function to parse OpenAI response and structure feedback
function parseFeedbackResponse(aiResponse, imageId) {
  try {
    // The AI response should be in JSON format
    const parsedResponse = JSON.parse(aiResponse);
    
    if (!Array.isArray(parsedResponse.feedbacks)) {
      throw new Error('Invalid response format');
    }

    return parsedResponse.feedbacks.map((feedback) => ({
      imageId,
      category: feedback.category || 'General',
      severity: feedback.severity || 'medium',
      coordinates: feedback.coordinates || { x: 0, y: 0, width: 100, height: 100 },
      message: feedback.message,
      roles: feedback.roles || ['reviewer'],
      createdAt: new Date()
    }));
  } catch (error) {
    console.error('Error parsing AI response:', error);
    // Return a fallback feedback if parsing fails
    return [{
      imageId,
      category: 'General',
      severity: 'medium' ,
      coordinates: { x: 0, y: 0, width: 100, height: 100 },
      message: 'AI analysis completed but response format was unexpected. Please review manually.',
      roles: ['reviewer'],
      createdAt: new Date()
    }];
  }
}

// Function to create the prompt for OpenAI
function createAnalysisPrompt(context) {
  return `You are an expert design reviewer analyzing a UI/UX design image. 

Context provided by user: ${context}

Please analyze this image for design issues and provide feedback in the following JSON format.
IMPORTANT: Respond ONLY with valid JSON, no markdown formatting, no code blocks, no additional text:

{
  "feedbacks": [
    {
      "category": "like: Typography Hierarchy, Color Accessibility, Layout Spacing, Call-to-Action, Mobile Responsiveness, Visual Hierarchy, Brand Consistency, User Experience, Content Structure",
      "severity": "high|medium|low",
      "coordinates": {
        "x": number,
        "y": number,
        "width": number,
        "height": number
      },
      "message": "specific, actionable feedback message",
      "roles": ["array of relevant roles: designer, developer, product-manager, reviewer"]
    }
  ]
}


Provide 3-8 specific, actionable feedback items. Each feedback should include approximate coordinates where the issue is located in the image. Be constructive and specific in your feedback messages.

Return only the JSON object, no other text or formatting.`;
}

export async function POST(request) {
  try {
    await connect();
    
    // Parse JSON data instead of form data since we're working with stored images
    const { imageId, context, userId } = await request.json();


    // Validate required fields
    if (!imageId || !userId) {
      return NextResponse.json(
        { error: 'imageId and userId are required' },
        { status: 400 }
      );
    }

    // Check if image exists in database
    const existingImage = await Image.findById(imageId);
    if (!existingImage) {
      return NextResponse.json(
        { error: 'Image not found' },
        { status: 404 }
      );
    }

    // Update image status to processing
    await Image.findByIdAndUpdate(imageId, {
      $set: {
        analysisStatus: 'processing',
        updatedAt: new Date()
      }
    });

    // Read the image file from server storage
    const imagePath = join(process.cwd(), 'public', 'uploads', existingImage.filename);
    
    let imageBuffer;
    try {
      imageBuffer = await readFile(imagePath);
    } catch (fileError) {
      console.error('Error reading image file:', fileError);
      
      // Update status to failed
      await Image.findByIdAndUpdate(imageId, {
        $set: {
          analysisStatus: 'failed',
          updatedAt: new Date()
        }
      });
      
      return NextResponse.json(
        { error: 'Image file not found on server' },
        { status: 404 }
      );
    }

    // Convert image buffer to base64 data URL
    const base64Image = bufferToBase64(imageBuffer, existingImage.type);

    // Create the analysis prompt
    const prompt = createAnalysisPrompt(context || 'No specific context provided');

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini", // or 'gpt-4o' if you have access
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt
            },
            {
              type: 'image_url',
              image_url: {
                url: base64Image,
                detail: 'high' 
              }
            }
          ]
        }
      ],
      max_tokens: 2000,
      temperature: 0.3,
    });

    const aiResponse = response.choices[0]?.message?.content;

    
    if (!aiResponse) {
      throw new Error('No response from OpenAI');
    }

    // Parse the AI response into structured feedback
    const feedbackData = parseFeedbackResponse(aiResponse, imageId);
    
    // Save feedbacks to database
    const feedbacks = await Feedback.insertMany(feedbackData);

    // Update image status to completed
    await Image.findByIdAndUpdate(imageId, {
      $set: {
        analysisStatus: 'completed',
        updatedAt: new Date()
      }
    });
    
    return NextResponse.json({ 
      message: 'AI analysis completed successfully',
      feedbacks,
      totalFeedbacks: feedbacks.length
    });

  } catch (error) {
    console.error('Error analyzing image with AI:', error);
    
    // Try to update image status to failed if we have the imageId
    try {
      const body = await request.json();
      const imageId = body.imageId;
      
      if (imageId) {
        await Image.findByIdAndUpdate(imageId, {
          $set: {
            analysisStatus: 'failed',
            updatedAt: new Date()
          }
        });
      }
    } catch (updateError) {
      console.error('Error updating image status:', updateError);
    }
    
    // Return appropriate error response
    if (error instanceof Error) {
      if (error.message.includes('OpenAI')) {
        return NextResponse.json(
          { error: 'AI service temporarily unavailable. Please try again later.' },
          { status: 503 }
        );
      }
      
      return NextResponse.json(
        { error: `Analysis failed: ${error.message}` },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to analyze image' },
      { status: 500 }
    );
  }
}

