
// components/Header.tsx
'use client';
import { useUser } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Plus, User } from 'lucide-react';
import useSyncUser from '@/hooks/useSyncUser';


export function Header({ onCreateProject, showCreateButton = true }) {
  const { user } = useUser();
  useSyncUser();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Dashboard</h2>
          <p className="text-sm text-gray-600">Welcome back, {user?.firstName || 'User'}</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <User className="w-4 h-4" />
            <span>{user?.primaryEmailAddress?.emailAddress}</span>
          </div>
          
          {showCreateButton && (
            <Button 
              onClick={onCreateProject}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Project
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}