import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Gauge, ShieldAlert, FileText } from "lucide-react";
import { useState } from "react";
import type { CSSProperties } from "react";
import { getLevelClass } from "../lib/analyzer";
import type { AnalysisResult } from "../lib/types";

interface RiskGaugeProps {
  result: AnalysisResult;
  analyzing: boolean;
}

const levelIcon = {
  低风险: CheckCircle2,
  中风险: Gauge,
  高风险: AlertTriangle,
  极高风险: ShieldAlert
};

function getTagColor(tag: string): string {
  switch (tag) {
    case "硬规则": return "tag-hard";
    case "核验状态": return "tag-verify";
    case "红队推演": return "tag-redteam";
    case "合规检查": return "tag-compliance";
    default: return "tag-default";
  }
}

export function RiskGauge({ result, analyzing }: RiskGaugeProps) {
  const LevelIcon = levelIcon[result.level];
  const levelClass = getLevelClass(result.level);
  const angle = Math.round((result.score / 100) * 360);
  const [showAllRules, setShowAllRules] = useState(false);
  const visibleRules = showAllRules ? result.matchedRules : result.matchedRules.slice(0, 6);

  return (
    <section className="panel result-panel" aria-labelledby="risk-title">
      <div className="panel-title-row">
        <div>
          <span className="panel-eyebrow">
            <Gauge size={15} />
            风险雷达
          </span>
          <h2 id="risk-title">分析结果</h2>
        </div>
        <span className={`level-badge ${levelClass}`}>
          <LevelIcon size={16} />
          {result.level}
        </span>
      </div>

      <div className="risk-hero">
        <motion.div
          className={`score-orbit ${levelClass}`}
          animate={{ rotate: analyzing ? [0, 8, -8, 0] : 0 }}
          transition={{ repeat: analyzing ? Infinity : 0, duration: 1.2 }}
          style={{ "--score-angle": `${angle}deg` } as CSSProperties}
        >
          <div className="score-core">
            <strong>{result.score}</strong>
            <span>/100</span>
          </div>
        </motion.div>

        <div className="risk-meta">
          <div>
            <span>场景判断</span>
            <strong>{result.scene}</strong>
          </div>
          <div>
            <span>控制目标</span>
            <strong>决策前风险控制</strong>
          </div>
          <div className="relation-tags">
            {result.paymentRelated && <em>支付</em>}
            {result.creditRelated && <em>借贷</em>}
            {result.investmentRelated && <em>理财</em>}
          </div>
        </div>
      </div>

      <p className="summary-copy">{result.summary}</p>

      {result.needsFollowUp && result.followUpQuestions && result.followUpQuestions.length > 0 && (
        <div className="follow-up-block">
          <h3>信息不足，请先补充以下问题</h3>
          <ol className="follow-up-list">
            {result.followUpQuestions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </div>
      )}

      <div className="evidence-block">
        <h3>可疑证据 / 信息缺口</h3>
        <div className="evidence-list">
          {result.evidence.length > 0 ? (
            result.evidence.slice(0, 4).map((item) => <p key={item}>{item}</p>)
          ) : (
            <p>暂未发现明显高危原文，建议继续补充主体、渠道、费用和核验信息。</p>
          )}
        </div>
      </div>

      <div className="rule-stack">
        <div className="rule-stack-header">
          <h3>
            <FileText size={16} />
            规则证据详情
            <span className="rule-count">{result.matchedRules.length} 条已归档</span>
          </h3>
          {result.matchedRules.length > 6 && (
            <button
              className="toggle-rules-btn"
              onClick={() => setShowAllRules((v) => !v)}
              type="button"
            >
              {showAllRules ? "收起" : `查看全部 ${result.matchedRules.length} 条`}
            </button>
          )}
        </div>
        {visibleRules.length > 0 ? (
          <div className={showAllRules ? "rule-list-scrollable" : ""}>
            {visibleRules.map((rule) => (
              <div className="rule-item" key={`${rule.key}-${rule.points}`}>
                <span className={`rule-tag-badge ${getTagColor(rule.tag)}`}>
                  {rule.tag}
                </span>
                <div className="rule-body">
                  <strong>{rule.reason}</strong>
                  <small>{rule.key}</small>
                  {rule.evidence && (
                    <span className="rule-evidence">证据: {rule.evidence}</span>
                  )}
                </div>
                <span className={rule.tag === "核验状态" ? "safe-points" : "risk-points"}>
                  {rule.points > 0 ? `+${rule.points}` : rule.points}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="rule-item quiet">
            <span className="rule-tag-badge tag-verify">核验状态</span>
            <div className="rule-body">
              <strong>目前没有命中高危规则</strong>
              <small>仍需以官方凭证为准</small>
            </div>
            <span className="safe-points">0</span>
          </div>
        )}
      </div>
    </section>
  );
}
