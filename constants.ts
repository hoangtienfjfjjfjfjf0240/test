import { ColorPalette, Template } from './types';

export const PRESET_PALETTES: ColorPalette[] = [
  // Warm / Sunset
  { name: 'Sunset', colors: ['#FF5E5E', '#FFC371', '#FF9D76', '#FFD194'] },
  { name: 'Autumn', colors: ['#D35400', '#E67E22', '#F39C12', '#F1C40F'] },
  
  // Cold / Ocean
  { name: 'Ocean', colors: ['#2E3192', '#1BFFFF', '#D4FC79', '#96E6A1'] },
  { name: 'Arctic', colors: ['#00C9FF', '#92FE9D', '#F0F2F0', '#000C40'] },

  // Nature / Forest
  { name: 'Forest', colors: ['#134E5E', '#71B280', '#D3ECA7', '#A8E063'] },
  { name: 'Floral', colors: ['#D9A7C7', '#FFFCDC', '#B3FFAB', '#12FFF7'] },

  // Modern / Tech
  { name: 'Cyber', colors: ['#FF00CC', '#333399', '#00FFFF', '#7000FF'] },
  { name: 'Neon', colors: ['#F72585', '#7209B7', '#3A0CA3', '#4361EE'] },

  // Vintage / Pastel
  { name: 'Vintage', colors: ['#CB997E', '#DDBEA9', '#FFE8D6', '#B7B7A4'] },
  { name: 'Pastel', colors: ['#FFB7B2', '#FFDAC1', '#E2F0CB', '#B5EAD7'] },

  // Corporate
  { name: 'Corporate', colors: ['#2C3E50', '#E74C3C', '#ECF0F1', '#3498DB'] },
  { name: 'Dark Mode', colors: ['#232526', '#414345', '#F1F2B5', '#135058'] }
];

export const MOCK_TEMPLATES: Template[] = [
  // Icons
  { id: 'i1', name: 'Loading Spinner', type: 'json', size: '15KB', category: 'icon' },
  { id: 'i2', name: 'Success Checkmark', type: 'json', size: '22KB', category: 'icon' },
  { id: 'i3', name: 'Notification Bell', type: 'json', size: '18KB', category: 'icon' },
  { id: 'i4', name: 'Menu Hamburger', type: 'json', size: '12KB', category: 'icon' },
  
  // Logos
  { id: 'l1', name: 'Tech Startup Logo', type: 'lottie', size: '1.2MB', category: 'logo' },
  { id: 'l2', name: 'Eco Brand Mark', type: 'json', size: '45KB', category: 'logo' },
  { id: 'l3', name: 'Game Studio Intro', type: 'json', size: '2.1MB', category: 'logo' },

  // Abstract
  { id: 'a1', name: 'Liquid Waves', type: 'json', size: '150KB', category: 'abstract' },
  { id: 'a2', name: 'Geometric Pulse', type: 'json', size: '80KB', category: 'abstract' },
  { id: 'a3', name: 'Particle Burst', type: 'json', size: '320KB', category: 'abstract' },
  
  // My Library (Mock saved items)
  { id: 'm1', name: 'My Draft V1', type: 'json', size: '40KB', category: 'mylibrary' },
];