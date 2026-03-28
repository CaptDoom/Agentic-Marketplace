"use client";

import { forceCenter, forceLink, forceManyBody, forceSimulation } from "d3-force";
import { useEffect, useMemo, useState } from "react";

import type { NetworkLink, NetworkNode } from "@/lib/types";

type PositionedNode = NetworkNode & { x: number; y: number };

export function NetworkGraph({
  nodes,
  links
}: {
  nodes: NetworkNode[];
  links: NetworkLink[];
}) {
  const [layout, setLayout] = useState<PositionedNode[]>([]);

  const graphNodes = useMemo(() => nodes.map((node) => ({ ...node })), [nodes]);
  const graphLinks = useMemo(() => links.map((link) => ({ ...link })), [links]);

  useEffect(() => {
    const simulation = forceSimulation(graphNodes as Array<PositionedNode>)
      .force("charge", forceManyBody().strength(-150))
      .force("center", forceCenter(180, 150))
      .force("link", forceLink(graphLinks).id((d) => (d as PositionedNode).id).distance(90))
      .stop();

    for (let i = 0; i < 180; i += 1) {
      simulation.tick();
    }

    setLayout(graphNodes as PositionedNode[]);
    return () => {
      simulation.stop();
    };
  }, [graphLinks, graphNodes]);

  return (
    <svg viewBox="0 0 360 300" className="h-[300px] w-full" role="img" aria-label="Agent collaboration network">
      {graphLinks.map((link) => {
        const source = layout.find((node) => node.id === link.source);
        const target = layout.find((node) => node.id === link.target);
        if (!source || !target) return null;

        return (
          <line
            key={`${link.source}-${link.target}`}
            x1={source.x}
            y1={source.y}
            x2={target.x}
            y2={target.y}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={Math.max(1, link.value * 4)}
          />
        );
      })}

      {layout.map((node) => (
        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
          <circle
            r={node.radius}
            fill={
              node.group === "planner"
                ? "rgba(59,130,246,0.88)"
                : node.group === "verifier"
                  ? "rgba(16,185,129,0.88)"
                  : "rgba(139,92,246,0.88)"
            }
            stroke="rgba(255,255,255,0.2)"
          />
          <text textAnchor="middle" y="4" fontSize="11" fill="#fff" fontWeight="700">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
