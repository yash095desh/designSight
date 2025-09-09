export const ROLE_CONFIGS = {
  designer: {
    label: 'Designer',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    focus: ['Visual hierarchy', 'Typography', 'Spacing', 'Brand consistency'],
    icon: '🎨'
  },
  reviewer: {
    label: 'Reviewer', 
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    focus: ['Overall quality', 'Design system adherence', 'User experience'],
    icon: '👁️'
  },
  'product-manager': {
    label: 'Product Manager',
    color: 'bg-green-100 text-green-800 border-green-200', 
    focus: ['Usability', 'Content strategy', 'Conversion optimization'],
    icon: '📊'
  },
  developer: {
    label: 'Developer',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    focus: ['Accessibility requirements', 'Implementation complexity'],
    icon: '⚡'
  }
};