"use client";

import { useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  BackgroundVariant,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useResearchStore } from "@/lib/store";
import ResearchNodeCard from "./ResearchNodeCard";

const nodeTypes = {
  researchNode: ResearchNodeCard,
};

// Fixed positions for initial tree layout
function layoutNodes(
  treeNodes: { id: string; title: string; type: string; summary: string; details: string; status: string; children: string[]; suggestedActions: string[]; score?: number }[],
  treeEdges: { id: string; source: string; target: string; label?: string }[]
): { nodes: Node[]; edges: Edge[] } {
  const positions: Record<string, { x: number; y: number }> = {};

  // BFS-like layout with levels
  const levels: Record<string, number> = { seed: 0 };
  const visited = new Set<string>();
  const queue = ["seed"];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    const currentLevel = levels[current] ?? 0;

    const children = treeEdges
      .filter((e) => e.source === current)
      .map((e) => e.target);

    children.forEach((child) => {
      if (!(child in levels)) {
        levels[child] = currentLevel + 1;
        queue.push(child);
      }
    });
  }

  // Group by level
  const byLevel: Record<number, string[]> = {};
  for (const [nodeId, level] of Object.entries(levels)) {
    if (!byLevel[level]) byLevel[level] = [];
    byLevel[level].push(nodeId);
  }

  const X_SPACING = 300;
  const Y_SPACING = 220;

  for (const [levelStr, nodeIds] of Object.entries(byLevel)) {
    const level = parseInt(levelStr);
    const count = nodeIds.length;
    const totalWidth = (count - 1) * X_SPACING;
    const startX = -totalWidth / 2;

    nodeIds.forEach((nodeId, i) => {
      positions[nodeId] = {
        x: startX + i * X_SPACING,
        y: level * Y_SPACING,
      };
    });
  }

  // Add positions for nodes not in the BFS tree (expanded children)
  for (const node of treeNodes) {
    if (!(node.id in positions)) {
      // Find parent
      const parentEdge = treeEdges.find((e) => e.target === node.id);
      if (parentEdge && parentEdge.source in positions) {
        const parentPos = positions[parentEdge.source];
        positions[node.id] = {
          x: parentPos.x + (Math.random() - 0.5) * 400,
          y: parentPos.y + Y_SPACING,
        };
      } else {
        positions[node.id] = { x: Math.random() * 300, y: Math.random() * 300 };
      }
    }
  }

  const nodes: Node[] = treeNodes.map((n) => ({
    id: n.id,
    type: "researchNode",
    position: positions[n.id] ?? { x: 0, y: 0 },
    data: { ...n },
  }));

  const edges: Edge[] = treeEdges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    animated: true,
    style: {
      stroke: "rgba(139, 92, 246, 0.25)",
      strokeWidth: 1.5,
    },
    labelStyle: {
      fill: "rgba(161, 161, 170, 0.5)",
      fontSize: 9,
    },
    labelBgStyle: { fill: "rgba(24, 24, 27, 0.9)" },
  }));

  return { nodes, edges };
}

export function ResearchGraph() {
  const tree = useResearchStore((s) => s.tree);
  const selectedNodeId = useResearchStore((s) => s.selectedNodeId);
  const selectNode = useResearchStore((s) => s.selectNode);
  const { fitView } = useReactFlow();

  const { initialNodes, initialEdges } = useMemo(() => {
    if (!tree) return { initialNodes: [], initialEdges: [] };
    const { nodes, edges } = layoutNodes(tree.nodes, tree.edges);
    return { initialNodes: nodes, initialEdges: edges };
  }, [tree]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    if (!tree) return;
    const { nodes: newNodes, edges: newEdges } = layoutNodes(tree.nodes, tree.edges);
    setNodes(newNodes);
    setEdges(newEdges);
    setTimeout(() => fitView({ padding: 0.2, duration: 300 }), 100);
  }, [tree, setNodes, setEdges, fitView]);

  // Update selected state
  useEffect(() => {
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        selected: n.id === selectedNodeId,
      }))
    );
  }, [selectedNodeId, setNodes]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  if (!tree) return null;

  return (
    <div className="flex-1 w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={1.5}
        defaultEdgeOptions={{
          type: "smoothstep",
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(139, 92, 246, 0.08)" />
        <Controls className="!bg-zinc-900 !border-zinc-700 !rounded-xl [&>button]:!bg-zinc-800 [&>button]:!border-zinc-700 [&>button]:!text-zinc-300 [&>button:hover]:!bg-zinc-700" />
        <MiniMap
          className="!bg-zinc-900 !border-zinc-700 !rounded-xl"
          maskColor="rgba(0,0,0,0.7)"
          nodeColor={(n) => {
            const type = n.data?.type as string | undefined;
            const colors: Record<string, string> = {
              seed: "#f59e0b",
              problem: "#ef4444",
              literature: "#3b82f6",
              gap: "#f97316",
              method: "#8b5cf6",
              experiment: "#10b981",
              metric: "#06b6d4",
              risk: "#f43f5e",
              writing: "#64748b",
              plan: "#14b8a6",
            };
            return type ? (colors[type] ?? "#71717a") : "#71717a";
          }}
        />
      </ReactFlow>
    </div>
  );
}
