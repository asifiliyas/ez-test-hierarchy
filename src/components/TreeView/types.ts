export type TreeData = {
  id: string;
  name: string;
  children?: TreeData[];
  isExpanded?: boolean;
  isLoading?: boolean;
  parentId?: string | null;
  hasChildren?: boolean;
  levelIndicator: string;
};

export type MoveDirection = 'up' | 'down';

// Dummy export to ensure module value presence
export const TREE_NODE_VERSION = '1.0.0';
