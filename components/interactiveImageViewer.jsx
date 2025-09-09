'use client';
import { useState, useRef, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { X, MessageCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { ROLE_CONFIGS } from '@/types/roles';

export function InteractiveImageViewer({
  imageUrl,
  feedbacks,
  selectedRole,
  onFeedbackClick
}) {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [hoveredFeedback, setHoveredFeedback] = useState(null);
  const [expandedComments, setExpandedComments] = useState(new Set());
  const imageRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const updateSizes = () => {
      if (imageRef.current && containerRef.current) {
        const img = imageRef.current;
        const container = containerRef.current;
        
        setImageSize({
          width: img.clientWidth,
          height: img.clientHeight
        });
        
        setContainerSize({
          width: container.clientWidth,
          height: container.clientHeight
        });
      }
    };

    const img = imageRef.current;
    if (img) {
      img.onload = updateSizes;
      if (img.complete) updateSizes();
    }

    window.addEventListener('resize', updateSizes);
    return () => window.removeEventListener('resize', updateSizes);
  }, [imageUrl]);

  const filteredFeedbacks = feedbacks.filter(feedback => 
    feedback.roles.includes(selectedRole)
  );

  const getSeverityConfig = (severity) => {
    switch (severity) {
      case 'high': 
        return { 
          color: 'bg-red-500 border-red-600 text-white', 
          icon: AlertTriangle,
          bgColor: 'bg-red-50 border-red-200',
          textColor: 'text-red-800'
        };
      case 'medium': 
        return { 
          color: 'bg-yellow-500 border-yellow-600 text-white', 
          icon: Info,
          bgColor: 'bg-yellow-50 border-yellow-200',
          textColor: 'text-yellow-800'
        };
      case 'low': 
        return { 
          color: 'bg-blue-500 border-blue-600 text-white', 
          icon: CheckCircle,
          bgColor: 'bg-blue-50 border-blue-200',
          textColor: 'text-blue-800'
        };
      default: 
        return { 
          color: 'bg-gray-500 border-gray-600 text-white', 
          icon: MessageCircle,
          bgColor: 'bg-gray-50 border-gray-200',
          textColor: 'text-gray-800'
        };
    }
  };


  const calculatePosition = (coords, index) => {
    if (!containerSize.width || !containerSize.height) return { display: 'none' };

    let left, top;

    // Method 1: Treat coordinates as direct pixel values relative to container
    if (coords.useDirectPixels) {
      left = coords.x;
      top = coords.y;
    }
    
    // Method 2: Treat coordinates as percentage of container (0-1 range)
    else if (coords.x <= 1 && coords.y <= 1) {
      left = coords.x * containerSize.width;
      top = coords.y * containerSize.height;
    }
    
    // Method 3: Treat coordinates as percentage (0-100 range)
    else if (coords.x <= 100 && coords.y <= 100) {
      left = (coords.x / 100) * containerSize.width;
      top = (coords.y / 100) * containerSize.height;
    }
    
    // Method 4: Scale based on a fixed coordinate system (e.g., design mockup dimensions)
    else {
      // Assuming coordinates are based on a standard design dimension
      // Adjust these values based on your design system
      const designWidth = coords.designWidth || 1920;  // Your design canvas width
      const designHeight = coords.designHeight || 1080; // Your design canvas height
      
      // Scale to container size
      const scaleX = containerSize.width / designWidth;
      const scaleY = containerSize.height / designHeight;
      
      left = coords.x * scaleX;
      top = coords.y * scaleY;
    }

    // Ensure pins stay within container bounds
    const pinRadius = 16;
    
    const adjustedLeft = Math.max(
      pinRadius,
      Math.min(left, containerSize.width - pinRadius)
    );
    
    const adjustedTop = Math.max(
      pinRadius,
      Math.min(top, containerSize.height - pinRadius)
    );
    
    return {
      left: adjustedLeft,
      top: adjustedTop,
    };
  };


  const toggleComment = (feedbackId) => {
    const newExpanded = new Set(expandedComments);
    if (newExpanded.has(feedbackId)) {
      newExpanded.delete(feedbackId);
    } else {
      newExpanded.add(feedbackId);
    }
    setExpandedComments(newExpanded);
  };

  const truncateText = (text, maxLength = 60) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div ref={containerRef} className="relative w-full bg-gray-50 rounded-lg p-6">
      <img
        ref={imageRef}
        src={imageUrl}
        alt="Design for analysis"
        className="w-full h-auto max-w-full"
        style={{ maxHeight: '600px', objectFit: 'contain' }}
      />
      
      {/* Feedback Comments */}
      {filteredFeedbacks.map((feedback, index) => {
        const position = calculatePosition(feedback.coordinates, index);
        const severityConfig = getSeverityConfig(feedback.severity);
        const SeverityIcon = severityConfig.icon;
        const isExpanded = expandedComments.has(feedback._id);
        const isHovered = hoveredFeedback === feedback._id;
        
        if (position.display === 'none') return null;
        
        return (
          <div
            key={feedback._id}
            className="absolute z-50"
            style={{ 
              left: position.left, 
              top: position.top,
            }}
          >
            {/* Comment Pin/Marker */}
            <div
              className={`relative cursor-pointer transition-all duration-200 ${
                isHovered ? 'scale-110' : ''
              }`}
              onMouseEnter={() => setHoveredFeedback(feedback._id)}
              onMouseLeave={() => setHoveredFeedback(null)}
            >
              {/* Pin/Dot */}
              <div
                className={`w-8 h-8 rounded-full border-3 ${severityConfig.color} shadow-lg flex items-center justify-center animate-pulse hover:animate-none`}
                onClick={() => toggleComment(feedback._id)}
              >
                <span className="text-xs font-bold text-white">{index + 1}</span>
              </div>
              
              {/* Comment Card */}
              <Card
                className={`absolute z-50 top-10 left-1/2 transform -translate-x-1/2 w-72 shadow-lg transition-all duration-300 ${
                  isExpanded || isHovered 
                    ? 'opacity-100 visible translate-y-0' 
                    : 'opacity-0 invisible -translate-y-2'
                } ${severityConfig.bgColor} border-2`}
              >
                <div className="p-4">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <SeverityIcon className={`w-4 h-4 ${severityConfig.textColor}`} />
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${severityConfig.textColor} border-current`}
                      >
                        {feedback.category}
                      </Badge>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${ROLE_CONFIGS[selectedRole]?.color || 'text-gray-600'}`}
                      >
                        {feedback.severity.toUpperCase()}
                      </Badge>
                    </div>
                    
                    {isExpanded && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 hover:bg-transparent"
                        onClick={() => toggleComment(feedback._id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  
                  {/* Message */}
                  <div className={`${severityConfig.textColor} mb-3`}>
                    <p className="text-sm leading-relaxed">
                      {isExpanded 
                        ? feedback.message 
                        : truncateText(feedback.message)
                      }
                    </p>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {feedback.message.length > 60 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`text-xs ${severityConfig.textColor} hover:bg-white/50 h-6 px-2`}
                          onClick={() => toggleComment(feedback._id)}
                        >
                          {isExpanded ? 'Show Less' : 'Read More'}
                        </Button>
                      )}
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`text-xs ${severityConfig.textColor} hover:bg-white/50 h-6 px-2`}
                      onClick={() => onFeedbackClick && onFeedbackClick(feedback)}
                    >
                      <MessageCircle className="w-3 h-3 mr-1" />
                      Discuss
                    </Button>
                  </div>
                </div>
                
                {/* Arrow pointing to the pin */}
                <div 
                  className={`absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 ${severityConfig.bgColor} border-t-2 border-l-2 ${
                    feedback.severity === 'high' ? 'border-red-200' :
                    feedback.severity === 'medium' ? 'border-yellow-200' :
                    feedback.severity === 'low' ? 'border-blue-200' : 'border-gray-200'
                  } rotate-45`}
                ></div>
              </Card>
            </div>
          </div>
        );
      })}
      

      
      {/* No Feedback Message */}
      {filteredFeedbacks.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-10">
          <Card className="p-6 bg-white shadow-lg">
            <div className="text-center text-gray-600">
              <MessageCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No feedback available for {selectedRole} role</p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}