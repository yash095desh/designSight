// app/dashboard/project/[id]/page.tsx (Enhanced Version with Context Modal)
"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, BarChart3, Loader2, Sparkles, MessageSquare } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/header";
import { EnhancedProjectUpload } from "@/components/enhancedProjectUpload";
import { InteractiveImageViewer } from "@/components/interactiveImageViewer";
import { FeedbackChatPanel } from "@/components/feedbackChatPanel";
import { RoleSelector } from "@/components/roleSelector";

export default function EnhancedProjectPage() {
  const params = useParams();
  const projectId = params.id;
  const [project, setProject] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [selectedRole, setSelectedRole] = useState("designer");
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Context Modal State
  const [showContextModal, setShowContextModal] = useState(false);
  const [context, setContext] = useState("");
  const [analysisError, setAnalysisError] = useState("");
  
  const { user } = useUser();

  // Context suggestions based on common use cases
  const contextSuggestions = [
    "Landing page for a SaaS product targeting small businesses",
    "Mobile app interface for a fitness tracking application",
    "E-commerce product page for fashion retail",
    "Dashboard interface for a project management tool",
    "Marketing website for a tech startup",
    "User onboarding flow for a social media app"
  ];

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      }
    } catch (error) {
      console.error("Error fetching project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchImageAndFeedbacks = async (imageId) => {
    try {
      const [imageResponse, feedbackResponse] = await Promise.all([
        fetch(`/api/image/${imageId}`),
        fetch(`/api/feedbacks?imageId=${imageId}`),
      ]);

      if (imageResponse.ok) {
        const imageData = await imageResponse.json();
        setUploadedImage(imageData);
      }

      if (feedbackResponse.ok) {
        const feedbackData = await feedbackResponse.json();
        setFeedbacks(feedbackData.feedbacks || feedbackData);
      }
    } catch (error) {
      console.error("Error fetching image and feedbacks:", error);
    }
  };

  const handleImageUploaded = (imageData) => {
    setUploadedImage(imageData);
    if (imageData) {
      setFeedbacks([]);
      setAnalysisError("");
    }
  };

  // Open context modal
  const openContextModal = () => {
    setShowContextModal(true);
    setContext("");
    setAnalysisError("");
  };

  // Handle context submission and start analysis
  const handleAnalyzeWithContext = async () => {
    if (!uploadedImage || !user) return;

    setShowContextModal(false);
    setIsAnalyzing(true);
    setAnalysisError("");

    try {
      // Send JSON data since image is already stored on server
      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageId: uploadedImage._id,
          context: context.trim() || 'General design review',
          userId: user.id,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setFeedbacks(result.feedbacks);
        
        // Show success message
        console.log(`Analysis completed successfully! Generated ${result.totalFeedbacks} feedback points.`);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze image');
      }
    } catch (error) {
      console.error("Error analyzing image:", error);
      setAnalysisError(error.message || 'Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Legacy analyze function (fallback)
  const handleAnalyzeFallback = async () => {
    if (!uploadedImage || !user) return;

    setIsAnalyzing(true);
    setAnalysisError("");

    try {
      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageId: uploadedImage._id,
          userId: user.id,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setFeedbacks(result.feedbacks);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze image');
      }
    } catch (error) {
      console.error("Error analyzing image:", error);
      setAnalysisError(error.message || 'Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFeedbackClick = (feedback) => {
    setSelectedFeedback(feedback);
  };

  const applySuggestion = (suggestion) => {
    setContext(suggestion);
  };

  useEffect(() => {
    if (projectId) {
      fetchProject();
    }
  }, [projectId]);

  useEffect(() => {
    if (project?._id && project?.imageId) {
      fetchImageAndFeedbacks(project?.imageId)
    }
  }, [project]);

  if (isLoading) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header showCreateButton={false} />
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header showCreateButton={false} />
        <div className="p-6">
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Project not found
            </h3>
            <p className="text-gray-600 mb-4">
              The project you're looking for doesn't exist or you don't have
              access to it.
            </p>
            <Link href="/dashboard">
              <Button>Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={`flex-1 bg-gray-50 transition-all duration-300 ${
          selectedFeedback ? "mr-96" : ""
        }`}
      >
        <Header showCreateButton={false} />

        <div className="p-6">
          {/* Breadcrumb */}
          <div className="mb-6">
            <Link
              href="/dashboard"
              className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-2"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <p className="text-gray-600 flex items-center mt-1">
              Created {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Upload Section */}
          {!uploadedImage && (
            <div className="mb-6">
              <EnhancedProjectUpload
                projectId={projectId}
                onImageUploaded={handleImageUploaded}
              />
            </div>
          )}

          {/* Error Display */}
          {analysisError && (
            <div className="mb-6">
              <Card className="border-red-200 bg-red-50">
                <CardContent className="py-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <p className="text-red-700 text-sm">{analysisError}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Analysis Section */}
          {uploadedImage && (
            <div className="space-y-6">
              {/* Controls */}
              <div className="flex items-center justify-between">
                <RoleSelector
                  selectedRole={selectedRole}
                  onRoleChange={setSelectedRole}
                />

                <div className="space-x-3">
                  {feedbacks.length === 0 && (
                    <>
                      <Button
                        onClick={openContextModal}
                        disabled={isAnalyzing}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing Design...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            AI Analyze Design
                          </>
                        )}
                      </Button>
                      
                      <Button
                        onClick={handleAnalyzeFallback}
                        disabled={isAnalyzing}
                        variant="outline"
                      >
                        Quick Analysis
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Loading State */}
              {isAnalyzing && (
                <Card>
                  <CardContent className="py-8">
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        AI Analysis in Progress
                      </h3>
                      <p className="text-gray-600">
                        Analyzing your design with AI-powered insights. This
                        may take a few moments...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Interactive Image Viewer */}
              {feedbacks.length > 0 && (
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <BarChart3 className="w-5 h-5 mr-2" />
                        Interactive Feedback Analysis
                      </CardTitle>
                      <CardDescription>
                        Click on the highlighted areas to view detailed feedback
                        and start discussions
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <InteractiveImageViewer
                        imageUrl={uploadedImage.url}
                        feedbacks={feedbacks}
                        selectedRole={selectedRole}
                        onFeedbackClick={handleFeedbackClick}
                      />
                    </CardContent>
                  </Card>

                  {/* Feedback Summary */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Feedback Summary</CardTitle>
                      <CardDescription>
                        Overview of all feedback points for the selected role
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {feedbacks
                          .filter((f) => f.roles.includes(selectedRole))
                          .map((feedback) => (
                            <div
                              key={feedback._id}
                              className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                              onClick={() => handleFeedbackClick(feedback)}
                            >
                              <div
                                className={`w-3 h-3 rounded-full mt-1 ${
                                  feedback.severity === "high"
                                    ? "bg-red-500"
                                    : feedback.severity === "medium"
                                    ? "bg-yellow-500"
                                    : "bg-blue-500"
                                }`}
                              ></div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-medium text-sm">
                                    {feedback.category}
                                  </span>
                                  <Badge variant="outline" className="text-xs">
                                    {feedback.severity}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600">
                                  {feedback.message}
                                </p>
                              </div>
                            </div>
                          ))}

                        {feedbacks.filter((f) => f.roles.includes(selectedRole))
                          .length === 0 && (
                          <p className="text-gray-500 text-center py-4">
                            No feedback available for {selectedRole} role
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Image without feedback */}
              {feedbacks.length === 0 && !isAnalyzing && (
                <Card>
                  <CardContent className="py-8">
                    <div className="text-center">
                      <img
                        src={uploadedImage.url}
                        alt="Uploaded design"
                        className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
                      />
                      <p className="text-gray-600 mt-4">
                        Click "AI Analyze Design" to get intelligent, context-aware feedback
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Context Modal */}
      <Dialog open={showContextModal} onOpenChange={setShowContextModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <MessageSquare className="w-5 h-5 mr-2" />
              Provide Context for AI Analysis
            </DialogTitle>
            <DialogDescription>
              Help our AI understand your design better by providing context about your project, 
              target audience, and specific areas you'd like feedback on.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="context" className="text-sm font-medium">
                Project Context
              </Label>
              <Textarea
                id="context"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Describe your project, target audience, design goals, or specific areas you'd like feedback on..."
                className="mt-1 min-h-[120px] resize-none"
                maxLength={500}
              />
              <div className="text-xs text-gray-500 mt-1">
                {context.length}/500 characters
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">
                Quick Context Suggestions
              </Label>
              <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto">
                {contextSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => applySuggestion(suggestion)}
                    className="text-left text-xs p-2 bg-gray-50 hover:bg-gray-100 rounded border transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowContextModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAnalyzeWithContext}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Start AI Analysis
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Feedback Chat Panel */}
      <FeedbackChatPanel
        feedback={selectedFeedback}
        onClose={() => setSelectedFeedback(null)}
      />
    </>
  );
}