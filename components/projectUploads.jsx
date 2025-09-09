// components/ProjectUpload.tsx
'use client';
import { useState, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Image, Loader2, CheckCircle, AlertCircle } from 'lucide-react';



export function ProjectUpload({ projectId, onFileUploaded }) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef(null);
  const { user } = useUser();

  const handleFileUpload = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !user) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.match(/^image\/(png|jpg|jpeg)$/)) {
          alert('Only PNG and JPG files are allowed');
          continue;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('projectId', projectId);
        formData.append('userId', user.id);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          setUploadedFiles(prev => [...prev, file.name]);
          onFileUploaded?.();
        } else {
          console.error('Failed to upload file:', file.name);
        }
      }
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAnalyze = async () => {
    if (uploadedFiles.length === 0) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId,
          userId: user?.id,
        }),
      });

      if (response.ok) {
        // Handle successful analysis
        console.log('Analysis started successfully');
      } else {
        console.error('Failed to start analysis');
      }
    } catch (error) {
      console.error('Error starting analysis:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="w-5 h-5 mr-2" />
            Upload Design Files
          </CardTitle>
          <CardDescription>
            Upload PNG or JPG files to get AI-powered design feedback
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                Click to upload files
              </p>
              <p className="text-sm text-gray-600">
                PNG and JPG files up to 10MB each
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".png,.jpg,.jpeg"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
            
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Uploaded Files:</h4>
                {uploadedFiles.map((filename, index) => (
                  <div key={index} className="flex items-center text-sm text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    {filename}
                  </div>
                ))}
              </div>
            )}
            
            <div className="flex space-x-3">
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                variant="outline"
              >
                {isUploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {isUploading ? 'Uploading...' : 'Choose Files'}
              </Button>
              
              {uploadedFiles.length > 0 && (
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isAnalyzing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isAnalyzing ? 'Analyzing...' : 'Analyze Design'}
                </Button>
              )}
            </div>
            
            {isAnalyzing && (
              <div className="flex items-center text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
                <AlertCircle className="w-4 h-4 mr-2" />
                AI analysis in progress. This may take a few moments...
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}