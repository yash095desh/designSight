
'use client';
import { useState, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Image as ImageIcon, Loader2, CheckCircle } from 'lucide-react';



export function EnhancedProjectUpload({ projectId, onImageUploaded }) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const fileInputRef = useRef(null);
  const { user } = useUser();

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.match(/^image\/(png|jpg|jpeg)$/)) {
      alert('Only PNG and JPG files are allowed');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', projectId);
      formData.append('userId', user.id);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const imageData = await response.json();
        setUploadedImage(imageData);
        onImageUploaded(imageData);
      } else {
        console.error('Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (uploadedImage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
            Image Uploaded Successfully
          </CardTitle>
          <CardDescription>
            Your image is ready for analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              {uploadedImage.originalName}
            </p>
            <Button
              onClick={() => {
                setUploadedImage(null);
                onImageUploaded(null);
              }}
              variant="outline"
            >
              Upload Different Image
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Upload className="w-5 h-5 mr-2" />
          Upload Design Image
        </CardTitle>
        <CardDescription>
          Upload a single PNG or JPG file to get role-based design feedback
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">
            Click to upload your design
          </p>
          <p className="text-sm text-gray-600">
            PNG and JPG files up to 10MB
          </p>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.jpg,.jpeg"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
        
        {isUploading && (
          <div className="mt-4 flex items-center justify-center text-sm text-blue-600">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Uploading image...
          </div>
        )}
      </CardContent>
    </Card>
  );
}