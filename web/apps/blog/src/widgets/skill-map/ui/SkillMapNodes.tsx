import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { SystemIcon } from "@goraebap/ui-react/icons";
import type { SkillEntry, SkillGlossaryLeaf, SkillLayer } from "@/entities/plugin-catalog";

export interface PluginNodeData extends Record<string, unknown> {
  kind: "plugin";
  name: string;
  marketName: string;
  version: string;
  logoUrl: string;
  skillCount: number;
  totalDocs: number;
  active: boolean;
  dimmed: boolean;
}

export interface SkillNodeData extends Record<string, unknown> {
  kind: "skill";
  skill: SkillEntry;
  layer: SkillLayer;
  active: boolean;
  connected: boolean;
  dimmed: boolean;
}

export interface GlossaryNodeData extends Record<string, unknown> {
  kind: "glossary";
  leaf: SkillGlossaryLeaf;
  active: boolean;
  connected: boolean;
  dimmed: boolean;
}

export type SkillMapNode =
  | Node<PluginNodeData, "pluginNode">
  | Node<SkillNodeData, "skillNode">
  | Node<GlossaryNodeData, "glossaryNode">;

export function PluginMapNode({ data }: NodeProps<Node<PluginNodeData, "pluginNode">>) {
  return (
    <div
      className={[
        "corner-squircle bg-card flex w-[184px] flex-col gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition-all duration-200",
        data.active
          ? "border-foreground ring-foreground/20 shadow-sm ring-2"
          : "border-border hover:border-foreground/40 shadow-xs",
        data.dimmed ? "opacity-45" : "opacity-100",
      ].join(" ")}
    >
      <div className="flex items-center gap-2.5">
        <img
          src={data.logoUrl}
          alt={`${data.name} 로고`}
          width={28}
          height={28}
          className="corner-squircle ring-border/60 size-7 shrink-0 rounded-lg ring-1"
        />
        <div className="min-w-0">
          <div className="text-foreground truncate font-mono text-xs font-semibold">
            {data.name}@{data.marketName}
          </div>
          <div className="text-muted-foreground truncate font-mono text-[10px] whitespace-nowrap tabular-nums">
            v{data.version} · 통합 패키지
          </div>
        </div>
      </div>

      <div className="text-muted-foreground border-border/60 flex items-center justify-between border-t pt-2 font-mono text-[10px] tabular-nums">
        <span>공개 스킬 {data.skillCount}</span>
        <span>문서 {data.totalDocs}</span>
      </div>

      <Handle type="source" position={Position.Right} id="right" />
    </div>
  );
}

export function SkillMapNodeCard({ data }: NodeProps<Node<SkillNodeData, "skillNode">>) {
  const { skill, layer, active, connected, dimmed } = data;
  const isOrchestrator = layer === "orchestrator";
  const isUtility = layer === "utility";

  const countBadge =
    skill.playbooks.length > 0
      ? `플레이북 ${skill.playbooks.length}`
      : skill.references.length > 0
        ? `레퍼런스 ${skill.references.length}`
        : "단일 SKILL";

  const roleLabel = isOrchestrator ? "오케스트레이터" : isUtility ? "명시 호출" : skill.category;

  return (
    <div
      className={[
        "corner-squircle flex w-[220px] flex-col gap-1.5 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200",
        isOrchestrator ? "bg-card" : isUtility ? "bg-muted/35 border-dashed" : "bg-card",
        active
          ? "border-foreground ring-foreground/20 shadow-sm ring-2"
          : connected
            ? "border-foreground/55 shadow-xs"
            : "border-border hover:border-foreground/40 shadow-xs",
        dimmed ? "opacity-45" : "opacity-100",
      ].join(" ")}
    >
      <Handle type="target" position={Position.Left} id="left" />
      <Handle type="target" position={Position.Top} id="top" />

      <div className="flex items-center justify-between gap-2">
        <span
          className={[
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
            isOrchestrator ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
          ].join(" ")}
        >
          <SystemIcon
            name={isOrchestrator ? "rocket" : isUtility ? "code" : "book"}
            className="size-2.5"
          />
          {roleLabel}
        </span>
        <span className="text-muted-foreground font-mono text-[10px] tabular-nums">
          {countBadge}
        </span>
      </div>

      <div className="min-w-0">
        <div className="text-foreground truncate text-[13px] font-semibold tracking-tight">
          {skill.title.replace(/\s*\([^)]*\)$/, "")}
        </div>
        <div className="text-muted-foreground truncate font-mono text-[10px]">{skill.name}</div>
      </div>

      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </div>
  );
}

export function GlossaryMapNode({ data }: NodeProps<Node<GlossaryNodeData, "glossaryNode">>) {
  const { leaf, active, connected, dimmed } = data;

  return (
    <div
      className={[
        "corner-squircle bg-muted/35 flex w-[178px] items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-left transition-all duration-200",
        active
          ? "border-foreground ring-foreground/20 bg-card shadow-sm ring-2"
          : connected
            ? "border-foreground/55 bg-card shadow-xs"
            : "border-border/80 hover:border-foreground/40",
        dimmed ? "opacity-45" : "opacity-100",
      ].join(" ")}
    >
      <Handle type="target" position={Position.Left} id="left" />

      <div className="min-w-0">
        <div className="text-foreground flex items-center gap-1.5 text-xs font-semibold">
          <SystemIcon name="book" className="text-muted-foreground size-3.5 shrink-0" />
          <span className="truncate">{leaf.title}</span>
        </div>
        <div className="text-muted-foreground mt-0.5 font-mono text-[10px] tabular-nums">
          용어 {leaf.termCount}개 · 외부 링크 0
        </div>
      </div>
    </div>
  );
}
