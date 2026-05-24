import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileSearch,
  Loader2,
  Radar,
  ShieldAlert,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import type { AnalysisResult } from "../lib/types";

interface AgentTraceProps {
  result: AnalysisResult;
  activeStep: number;
  analyzing: boolean;
}

const agentMeta: Record<
  string,
  { icon: React.ElementType; color: string; label: string }
> = {
  "Orchestrator Agent": {
    icon: Sparkles,
    color: "#a78bfa",
    label: "任务编排",
  },
  "Investigator Agent": {
    icon: FileSearch,
    color: "#38bdf8",
    label: "实体与证据抽取",
  },
  "Risk Officer Agent": {
    icon: Radar,
    color: "#f472b6",
    label: "规则评分",
  },
  "Red Team Agent": {
    icon: Swords,
    color: "#fb7185",
    label: "诱导路径推演",
  },
  "Coach Agent": {
    icon: BrainCircuit,
    color: "#34d399",
    label: "行动建议",
  },
  "Compliance Agent": {
    icon: ClipboardCheck,
    color: "#fbbf24",
    label: "合规审查",
  },
};

function getAgentMeta(agentName: string) {
  for (const key of Object.keys(agentMeta)) {
    if (agentName.includes(key.replace(" Agent", ""))) {
      return agentMeta[key];
    }
  }
  return { icon: Eye, color: "#94a3b8", label: "Agent" };
}

export function AgentTrace({
  result,
  activeStep,
  analyzing,
}: AgentTraceProps) {
  const traces = result.agentTrace?.length ? result.agentTrace : [];

  return (
    <section className="agent-band" aria-label="Agent Teams 推理轨迹">
      <div className="agent-band-title">
        <strong>Agent Teams</strong>
        <span>
          {analyzing
            ? "协同推理中..."
            : traces.length > 0
              ? `${traces.length} 个 Agent 已参与推理`
              : `${result.matchedRules.length} 条规则证据已归档`}
        </span>
      </div>

      {analyzing && traces.length === 0 && (
        <div className="agent-thinking">
          <Loader2 className="agent-thinking-spinner" size={20} />
          <span>多 Agent 正在并行分析输入文本...</span>
        </div>
      )}

      <div className="agent-timeline">
        <AnimatePresence>
          {traces.map((trace, index) => {
            const meta = getAgentMeta(trace.agent);
            const AgentIcon = meta.icon;
            const isLast = index === traces.length - 1;

            return (
              <motion.div
                className="agent-timeline-item"
                key={`${trace.agent}-${index}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: index * 0.08, duration: 0.35 }}
              >
                <div className="agent-timeline-left">
                  <div
                    className="agent-timeline-dot"
                    style={{ borderColor: meta.color, color: meta.color }}
                  >
                    <AgentIcon size={14} />
                  </div>
                  {!isLast && (
                    <div
                      className="agent-timeline-line"
                      style={{ backgroundColor: meta.color + "33" }}
                    />
                  )}
                </div>
                <div className="agent-timeline-content">
                  <div className="agent-timeline-header">
                    <strong style={{ color: meta.color }}>{trace.agent}</strong>
                    <span className="agent-timeline-role">{trace.action}</span>
                    <CheckCircle2
                      size={14}
                      className="agent-timeline-check"
                      style={{ color: meta.color }}
                    />
                  </div>
                  <p className="agent-timeline-summary">{trace.summary}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {result.redTeamNotes.length > 0 && (
        <motion.div
          className="redteam-notes"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="redteam-notes-title">
            <ShieldAlert size={15} />
            <strong>红队推演笔记</strong>
          </div>
          {result.redTeamNotes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </motion.div>
      )}
    </section>
  );
}
