# Dynamic Hierarchy Explorer (Tree View)

A polished, high-performance Tree View component built with **React**, **TypeScript**, and **Framer Motion**. Designed for recursive data structures with support for deep nesting, smooth animations, and advanced drag-and-drop functionality.

## 🚀 Live Demo
**Check it out here: [https://ez-test-explorer.vercel.app](https://ez-test-explorer.vercel.app)**

## ✨ Key Features

-   **Recursive Tree Structure**: Support for infinite nesting of nodes.
-   **Advanced Drag & Drop**:
    -   Reorder nodes within the same hierarchy.
    -   Move nodes across different parent nodes.
    -   **Hierarchy Integrity**: Prevents invalid moves (e.g., dropping a parent into its own child).
-   **Smooth Animations**:
    -   Framer Motion powered entry/exit animations.
    -   Snappy "ChatGPT-like" text entrance effect.
    -   Smooth displacement of siblings during drag operations.
-   **Inline Editing**: Double-click any node to rename it instantly.
-   **Dynamic CRUD Operations**: Add and delete subtrees with instant UI updates.
-   **Lazy Loading Ready**: Integrated with a mock API structure for easy connection to real backends.

## 🛠️ Tech Stack

-   **Frontend**: React 19 (TypeScript)
-   **Animations**: Framer Motion
-   **Drag & Drop**: @hello-pangea/dnd
-   **Icons**: Lucide React
-   **Building**: Vite

## 📦 How to Run Locally

1.  **Clone the Repo**:
    ```bash
    git clone [your-repo-link]
    cd EZ_Test
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Run Dev Server**:
    ```bash
    npm run dev
    ```
4.  **Build for Production**:
    ```bash
    npm run build
    ```

## 📐 Design Decisions

-   **Visual Continuity**: Connecting lines bridge the gap between sibling nodes using precise CSS calculations, ensuring a "circuit-board" aesthetic.
-   **Optical Centering**: Toggle buttons use grid centering and manual offsets to ensure perfectly balanced icons.
-   **Performance**: Optimized rendering with specialized utilities for immutable tree updates.
