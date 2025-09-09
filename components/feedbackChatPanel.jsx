// components/FeedbackChatPanel.tsx
'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X, Send, MessageCircle, Loader2 } from 'lucide-react';
import { ROLE_CONFIGS } from '@/types/roles';
import { useUser } from '@clerk/nextjs';

export function FeedbackChatPanel({ feedback, onClose }) {
  const [newMessage, setNewMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useUser()



 useEffect(()=>{
  if(feedback?._id){
    loadComments()
  }
 },[feedback])

  const loadComments = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/comments?feedbackId=${feedback._id}`);
      const data = await response.json();
      
      if (response.ok) {
        setChatMessages(data.comments.map(comment => ({
          id: comment._id,
          message: comment.content,
          timestamp: new Date(comment.timestamp),
          user: comment.userName
        })));
      } else {
        setError(data.error || 'Failed to load comments');
      }
    } catch (err) {
      setError('Failed to load comments');
      console.error('Error loading comments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    setError(null);

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          feedbackId: feedback._id,
          userName: user.fullName, 
          content: newMessage.trim()
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Add the new message to the chat
        const message = {
          id: data.comment._id,
          message: data.comment.content,
          timestamp: new Date(data.comment.timestamp),
          user: data.comment.userName
        };

        setChatMessages(prev => [...prev, message]);
        setNewMessage('');
      } else {
        setError(data.error || 'Failed to send message');
      }
    } catch (err) {
      setError('Failed to send message');
      console.error('Error sending message:', err);
    } finally {
      setIsSending(false);
    }
  };

  const getSeverityBadgeColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!feedback) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl border-l border-gray-200 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <MessageCircle className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Feedback Discussion</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Feedback Details */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Badge className={getSeverityBadgeColor(feedback.severity)}>
              {feedback.severity.toUpperCase()} PRIORITY
            </Badge>
            <span className="text-xs text-gray-500">
              {new Date(feedback.createdAt).toLocaleDateString()}
            </span>
          </div>
          
          <h4 className="font-medium text-gray-900">{feedback.category}</h4>
          <p className="text-sm text-gray-600">{feedback.message}</p>
          
          <div className="flex flex-wrap gap-1 mt-2">
            {feedback.roles.map(role => (
              <Badge 
                key={role}
                variant="outline" 
                className={`text-xs ${ROLE_CONFIGS[role]?.color || 'bg-gray-100'}`}
              >
                {ROLE_CONFIGS[role]?.icon} {ROLE_CONFIGS[role]?.label}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border-b border-gray-200">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <Loader2 className="w-8 h-8 text-gray-300 mx-auto mb-3 animate-spin" />
            <p className="text-gray-500 text-sm">Loading comments...</p>
          </div>
        ) : chatMessages.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Start a discussion about this feedback</p>
          </div>
        ) : (
          chatMessages.map((message) => (
            <div key={message.id} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm text-gray-900">{message.user}</span>
                <span className="text-xs text-gray-500">
                  {message.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm text-gray-700">{message.message}</p>
            </div>
          ))
        )}
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            className="flex-1"
            disabled={isSending}
          />
          <Button 
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || isSending}
            size="sm"
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}