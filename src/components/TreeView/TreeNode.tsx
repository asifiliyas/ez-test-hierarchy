import React, { useState, useRef, useEffect } from 'react';
import type { TreeData } from './types';
import { Plus, Trash, Edit2, ChevronRight, ChevronDown, Loader2 } from 'lucide-react';
import { Draggable, Droppable } from '@hello-pangea/dnd';
import { motion, AnimatePresence, Variants } from 'framer-motion';

interface TreeNodeProps {
    node: TreeData;
    index: number;
    onAdd: (parentId: string, depth: number) => void;
    onDelete: (id: string) => void;
    onRename: (id: string, newName: string) => void;
    onToggleExpand: (id: string) => void;
    onLoadChildren: (id: string, currentLevel: number) => void;
    depth: number;
}

const TreeNode: React.FC<TreeNodeProps> = ({
    node,
    index,
    onAdd,
    onDelete,
    onRename,
    onToggleExpand,
    onLoadChildren,
    depth
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editingName, setEditingName] = useState(node.name);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleRenameSubmit = () => {
        if (editingName.trim() && editingName !== node.name) {
            onRename(node.id, editingName);
        }
        setIsEditing(false);
    };

    const handleExpandToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!node.isExpanded && (!node.children || node.children.length === 0) && node.hasChildren) {
            onLoadChildren(node.id, depth);
        } else {
            onToggleExpand(node.id);
        }
    };

    const badgeClass = `icon-badge level-${node.levelIndicator}`;

    // Animation variants for smooth, non-stretching entry/exit
    const nodeVariants: Variants = {
        initial: { opacity: 0, y: 12 },
        animate: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.35,
                ease: [0.23, 1, 0.32, 1]
            }
        },
        exit: {
            opacity: 0,
            y: -20,
            scale: 0.95,
            transition: { duration: 0.45, ease: "easeInOut" }
        }
    };

    const childrenVariants: Variants = {
        closed: { height: 0, opacity: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
        open: {
            height: "auto",
            opacity: 1,
            transition: {
                duration: 0.5,
                ease: [0.23, 1, 0.32, 1],
                staggerChildren: 0.1 // Creates the "building" effect
            }
        }
    };

    // ChatGPT-like text animation variant
    const textVariants: Variants = {
        initial: { width: 0, opacity: 0 },
        animate: {
            width: "auto",
            opacity: 1,
            transition: { duration: 0.15, ease: "easeOut" }
        }
    };

    return (
        <motion.div
            variants={nodeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={`tree-node-wrapper ${depth === 0 ? 'root-node-wrapper' : ''}`}
        >
            <Draggable draggableId={node.id} index={index}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`tree-node-content ${depth === 0 ? 'root-node-content' : ''}`}
                        style={{
                            ...provided.draggableProps.style,
                            cursor: snapshot.isDragging ? 'grabbing' : 'grab'
                        }}
                    >
                        {node.hasChildren && (
                            <button
                                className="expand-toggle"
                                onClick={handleExpandToggle}
                            >
                                {node.isLoading ? (
                                    <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
                                ) : node.isExpanded ? (
                                    <ChevronDown size={14} />
                                ) : (
                                    <ChevronRight size={14} />
                                )}
                            </button>
                        )}

                        <div className={`node-card ${isEditing ? 'edit-mode' : ''}`} onDoubleClick={() => setIsEditing(true)}>
                            <div className={badgeClass}>{node.levelIndicator}</div>

                            <motion.div className="node-label" variants={textVariants}>
                                {isEditing ? (
                                    <input
                                        ref={inputRef}
                                        className="node-input-edit"
                                        value={editingName}
                                        onChange={(e) => setEditingName(e.target.value)}
                                        onBlur={handleRenameSubmit}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleRenameSubmit();
                                            if (e.key === 'Escape') {
                                                setEditingName(node.name);
                                                setIsEditing(false);
                                            }
                                        }}
                                    />
                                ) : (
                                    <span>{node.name}</span>
                                )}
                            </motion.div>

                            <div className="node-actions">
                                {!isEditing && (
                                    <div className="action-btn" onClick={() => setIsEditing(true)}>
                                        <Edit2 size={14} />
                                    </div>
                                )}
                                <div className="action-btn" onClick={() => setShowConfirmDelete(true)}>
                                    <Trash size={14} />
                                </div>
                                <button className="add-btn" onClick={() => onAdd(node.id, depth + 1)}>
                                    <Plus size={18} />
                                </button>
                            </div>

                            <AnimatePresence>
                                {showConfirmDelete && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 5 }}
                                        className="delete-confirmation"
                                    >
                                        <span className="confirm-text">Delete subtree?</span>
                                        <div className="confirm-actions">
                                            <button className="btn-confirm" onClick={() => onDelete(node.id)}>Delete</button>
                                            <button className="btn-cancel" onClick={() => setShowConfirmDelete(false)}>No</button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                )}
            </Draggable>

            <AnimatePresence>
                {node.isExpanded && (
                    <motion.div
                        variants={childrenVariants}
                        initial="closed"
                        animate="open"
                        exit="closed"
                        style={{ overflow: 'hidden' }}
                    >
                        <Droppable droppableId={node.id} type="node">
                            {(provided) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className="sub-nodes"
                                >
                                    <AnimatePresence>
                                        {node.children?.map((child, idx) => (
                                            <TreeNode
                                                key={child.id}
                                                node={child}
                                                index={idx}
                                                onAdd={onAdd}
                                                onDelete={onDelete}
                                                onRename={onRename}
                                                onToggleExpand={onToggleExpand}
                                                onLoadChildren={onLoadChildren}
                                                depth={depth + 1}
                                            />
                                        ))}
                                    </AnimatePresence>
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default TreeNode;
