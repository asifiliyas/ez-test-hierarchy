import { v4 as uuidv4 } from 'uuid';
import type { TreeData } from './types';

export const updateNodeInTree = (
  tree: TreeData[],
  id: string,
  updateFn: (node: TreeData) => TreeData
): TreeData[] => {
  return tree.map(node => {
    if (node.id === id) {
      return updateFn(node);
    }
    if (node.children) {
      return {
        ...node,
        children: updateNodeInTree(node.children, id, updateFn)
      };
    }
    return node;
  });
};

export const removeNodeFromTree = (tree: TreeData[], id: string): TreeData[] => {
  return tree
    .filter(node => node.id !== id)
    .map(node => ({
      ...node,
      children: node.children ? removeNodeFromTree(node.children, id) : []
    }));
};

export const getLevelId = (depth: number): string => {
  let label = '';
  let n = depth;
  while (n >= 0) {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label || 'A';
};

export const createNewNode = (parentId: string | null, depth: number): TreeData => {
  return {
    id: uuidv4(),
    name: 'New Node',
    levelIndicator: getLevelId(depth),
    parentId,
    hasChildren: false,
    children: []
  };
};

export const findNodeById = (tree: TreeData[], id: string): TreeData | undefined => {
  for (const node of tree) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
};

// Checks if targetId is a descendant of nodeId — prevents circular drops
export const isDescendant = (tree: TreeData[], nodeId: string, targetId: string): boolean => {
  const node = findNodeById(tree, nodeId);
  if (!node || !node.children) return false;
  for (const child of node.children) {
    if (child.id === targetId) return true;
    if (isDescendant(tree, child.id, targetId)) return true;
  }
  return false;
};
