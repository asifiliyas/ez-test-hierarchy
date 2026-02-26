import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import type { TreeData } from './types';
import { initialData, fetchChildren } from './mockApi';
import { updateNodeInTree, removeNodeFromTree, createNewNode, findNodeById, isDescendant } from './treeUtils';
import TreeNode from './TreeNode';
import './treeStyles.css';

const TreeView: React.FC = () => {
    const [data, setData] = useState<TreeData[]>(initialData);

    const handleAdd = (parentId: string, depth: number) => {
        const newNode = createNewNode(parentId, depth);
        setData(prev => updateNodeInTree(prev, parentId, (node) => ({
            ...node,
            isExpanded: true,
            hasChildren: true,
            children: [...(node.children || []), newNode]
        })));
    };

    const handleDelete = (id: string) => {
        setData(prev => removeNodeFromTree(prev, id));
    };

    const handleRename = (id: string, newName: string) => {
        setData(prev => updateNodeInTree(prev, id, (node) => ({ ...node, name: newName })));
    };

    const handleToggleExpand = (id: string) => {
        setData(prev => updateNodeInTree(prev, id, (node) => ({ ...node, isExpanded: !node.isExpanded })));
    };

    const handleLoadChildren = async (id: string, depth: number) => {
        setData(prev => updateNodeInTree(prev, id, (node) => ({ ...node, isLoading: true })));

        try {
            const children = await fetchChildren(id, depth);
            setData(prev => updateNodeInTree(prev, id, (node) => ({
                ...node,
                isLoading: false,
                isExpanded: true,
                children: children,
                hasChildren: children.length > 0
            })));
        } catch (error) {
            console.error('Failed to load children:', error);
            setData(prev => updateNodeInTree(prev, id, (node) => ({ ...node, isLoading: false })));
        }
    };

    const onDragEnd = (result: DropResult) => {
        const { source, destination, draggableId } = result;

        if (!destination) return;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        // (3) Maintain hierarchy integrity: prevent dropping a node into its own subtree
        if (destination.droppableId !== 'root-droppable') {
            if (draggableId === destination.droppableId) return;
            if (isDescendant(data, draggableId, destination.droppableId)) return;
        }

        const movingNode = findNodeById(data, draggableId);
        if (!movingNode) return;

        // (1) Reorder within same level — same droppableId, different index
        if (source.droppableId === destination.droppableId) {
            const reorder = (tree: TreeData[]): TreeData[] => {
                if (source.droppableId === 'root-droppable') {
                    const reordered = [...tree];
                    const [moved] = reordered.splice(source.index, 1);
                    reordered.splice(destination.index, 0, moved);
                    return reordered;
                }
                return tree.map(node => {
                    if (node.id === source.droppableId && node.children) {
                        const reordered = [...node.children];
                        const [moved] = reordered.splice(source.index, 1);
                        reordered.splice(destination.index, 0, moved);
                        return { ...node, children: reordered };
                    }
                    if (node.children) {
                        return { ...node, children: reorder(node.children) };
                    }
                    return node;
                });
            };
            setData(prev => reorder(prev));
            return;
        }

        // (2) Move across different parents — different droppableId
        const dataWithoutNode = removeNodeFromTree(data, draggableId);

        const insertNode = (tree: TreeData[]): TreeData[] => {
            if (destination.droppableId === 'root-droppable') {
                const newTree = [...tree];
                const cleanedNode = { ...movingNode, parentId: null };
                newTree.splice(destination.index, 0, cleanedNode);
                return newTree;
            }

            return tree.map(node => {
                if (node.id === destination.droppableId) {
                    const newChildren = [...(node.children || [])];
                    const updatedNode = { ...movingNode, parentId: node.id };
                    newChildren.splice(destination.index, 0, updatedNode);
                    return { ...node, children: newChildren, hasChildren: true, isExpanded: true };
                }
                if (node.children) {
                    return { ...node, children: insertNode(node.children) };
                }
                return node;
            });
        };

        setData(insertNode(dataWithoutNode));
    };

    return (
        <div className="tree-container">
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <h1 style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: '#111827',
                    marginBottom: '48px',
                    textAlign: 'center',
                    letterSpacing: '-0.025em'
                }}>
                    Dynamic Hierarchy Explorer
                </h1>

                <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="root-droppable" type="node">
                        {(provided) => (
                            <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                className="root-level"
                            >
                                <AnimatePresence>
                                    {data.map((node, index) => (
                                        <TreeNode
                                            key={node.id}
                                            node={node}
                                            index={index}
                                            onAdd={handleAdd}
                                            onDelete={handleDelete}
                                            onRename={handleRename}
                                            onToggleExpand={handleToggleExpand}
                                            onLoadChildren={handleLoadChildren}
                                            depth={0}
                                        />
                                    ))}
                                </AnimatePresence>
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>
            </div>
        </div>
    );
};

export default TreeView;
