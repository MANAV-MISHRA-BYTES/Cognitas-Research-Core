import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ConceptNode } from '../types';

interface ConceptMapProps {
  data: ConceptNode[];
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  relation: string;
}

const ConceptMap: React.FC<ConceptMapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });

  useEffect(() => {
    if (wrapperRef.current) {
      const { width } = wrapperRef.current.getBoundingClientRect();
      setDimensions({ width, height: 400 });
    }
  }, []);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    const width = dimensions.width;
    const height = dimensions.height;

    // Process Data
    const nodesMap = new Map<string, Node>();
    const links: Link[] = [];

    data.forEach(item => {
      if (!nodesMap.has(item.source)) nodesMap.set(item.source, { id: item.source, group: 1 });
      if (!nodesMap.has(item.target)) nodesMap.set(item.target, { id: item.target, group: 2 });
      links.push({ source: item.source, target: item.target, relation: item.relation });
    });

    const nodes = Array.from(nodesMap.values());

    // Simulation
    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(30));

    // Arrow marker
    svg.append("defs").selectAll("marker")
      .data(["end"])
      .enter().append("marker")
      .attr("id", "arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 25)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#00E5FF");

    // Lines
    const link = svg.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", "#475569")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 1.5)
      .attr("marker-end", "url(#arrow)");

    // Link Labels
    const linkLabel = svg.append("g")
      .selectAll("text")
      .data(links)
      .join("text")
      .text((d) => d.relation)
      .attr("font-size", "10px")
      .attr("fill", "#94A3B8")
      .attr("text-anchor", "middle")
      .attr("dy", -5);

    // Nodes
    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 8)
      .attr("fill", (d) => d.group === 1 ? "#00E5FF" : "#F472B6")
      .attr("stroke", "#0B0F19")
      .attr("stroke-width", 2)
      .call(drag(simulation) as any);

    // Node Labels
    const label = svg.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text((d) => d.id)
      .attr("x", 12)
      .attr("y", 4)
      .attr("font-family", "JetBrains Mono")
      .attr("font-size", "11px")
      .attr("fill", "#E2E8F0");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkLabel
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);

      label
        .attr("x", (d: any) => d.x + 12)
        .attr("y", (d: any) => d.y + 4);
    });

    function drag(simulation: d3.Simulation<Node, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }

      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }

      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }

      return d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }

    return () => {
      simulation.stop();
    };
  }, [data, dimensions]);

  return (
    <div ref={wrapperRef} className="w-full h-[400px] border border-slate-800 bg-slate-900/30 rounded-lg overflow-hidden relative">
      <div className="absolute top-2 left-2 text-xs font-mono text-slate-500 uppercase tracking-wider">Concept Graph</div>
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} />
    </div>
  );
};

export default ConceptMap;
