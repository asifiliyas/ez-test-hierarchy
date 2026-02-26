import { v4 as uuidv4 } from 'uuid';
import type { TreeData } from './types';

const getLevelIndicator = (level: number): string => {
  return String.fromCharCode(65 + level); // 0 -> A, 1 -> B, etc.
};

export const initialData: TreeData[] = [
  {
    id: 'root-1',
    name: 'Level A',
    levelIndicator: 'A',
    isExpanded: true,
    hasChildren: true,
    children: [
      {
        id: 'node-b-1',
        name: 'Level A',
        levelIndicator: 'B',
        parentId: 'root-1',
        isExpanded: true,
        hasChildren: true,
        children: [
          {
            id: 'node-c-1',
            name: 'Level A',
            levelIndicator: 'C',
            parentId: 'node-b-1',
            isExpanded: true,
            hasChildren: true,
            children: [
              {
                id: 'node-d-1',
                name: 'Level A',
                levelIndicator: 'D',
                parentId: 'node-c-1',
                hasChildren: false,
                children: []
              }
            ]
          },
          {
            id: 'node-c-2',
            name: 'Level A',
            levelIndicator: 'C',
            parentId: 'node-b-1',
            hasChildren: false,
            children: []
          },
          {
            id: 'node-c-3',
            name: 'Level A',
            levelIndicator: 'C',
            parentId: 'node-b-1',
            hasChildren: false,
            children: []
          }
        ]
      },
      {
        id: 'node-b-2',
        name: 'Level A',
        levelIndicator: 'B',
        parentId: 'root-1',
        hasChildren: false,
        children: []
      }
    ]
  }
];

export const fetchChildren = async (parentId: string, level: number): Promise<TreeData[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Return some mock child data
  return [
    {
      id: uuidv4(),
      name: 'Level A',
      levelIndicator: getLevelIndicator(level + 1),
      parentId: parentId,
      hasChildren: Math.random() > 0.5,
      children: []
    }
  ];
};
