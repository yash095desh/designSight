// components/RoleSelector.tsx
'use client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ROLE_CONFIGS } from '@/types/roles';


export function RoleSelector({ selectedRole, onRoleChange }) {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-700">View as:</span>
      <Select value={selectedRole} onValueChange={(value) => onRoleChange(value)}>
        <SelectTrigger className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(ROLE_CONFIGS).map(([role, config]) => (
            <SelectItem key={role} value={role}>
              <div className="flex items-center space-x-2">
                <span>{config.icon}</span>
                <span>{config.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}