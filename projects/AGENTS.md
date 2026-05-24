## 项目概述

RiskRadar 是一个面向大学生的个人金融风险控制 Agent 全栈原型。核心目标是在用户付款、借贷、提交敏感资料或跟风投资之前，提供可解释的风险评估与冷静建议。

## 技术栈

- **前端**：Vite + React 19 + TypeScript + Framer Motion + Lucide React
- **后端**：Python FastAPI + LangGraph + LangChain + DeepAgents
- **构建工具**：Vite
- **包管理器**：pnpm（Node.js 侧）
- **Python 环境**：uv + Python >= 3.11

## 目录结构

```
.
├── backend/                          # 后端服务
│   ├── agent_service/                # FastAPI 服务
│   └── risk-radar-finance-control/   # ArkClaw Skill 包
│       ├── agents/                   # Agent 实现
│       ├── assets/                   # 样本数据与测试提示
│       ├── references/               # 风控规则与策略文档
│       └── scripts/                  # 评分引擎与评测脚本
├── docs/                             # 项目文档
├── src/                              # 前端源码
│   ├── components/                   # React 组件
│   ├── data/                         # 静态数据
│   ├── lib/                          # 工具函数与前端评分逻辑
│   ├── App.tsx                       # 应用入口
│   ├── main.tsx                      # React 挂载点
│   └── styles.css                    # 全局样式
├── index.html                        # HTML 入口
├── package.json                      # 前端依赖
├── pyproject.toml                    # Python 项目配置
├── tsconfig.json                     # TypeScript 配置
└── vite.config.ts                    # Vite 配置
```

## 关键入口 / 核心模块

- **前端入口**：`src/main.tsx` -> `src/App.tsx`
- **前端评分逻辑**：`src/lib/analyzer.ts`（与后端 Python 评分引擎对齐）
- **后端评分引擎**：`backend/risk-radar-finance-control/scripts/risk_score.py`
- **后端服务**：`backend/agent_service/`

## 运行与预览

- **前端开发**：`pnpm dev`（Vite dev server，默认端口 5173）
- **前端构建**：`pnpm build`
- **前端预览**：`pnpm preview`
- **后端开发**：`uv run uvicorn backend.agent_service.main:app --reload`

## 用户偏好与长期约束

- 前端评分逻辑（`src/lib/analyzer.ts`）必须与后端 Python 评分引擎保持语义对齐，确保前后端结果一致。
- 风控输出遵循固定输出契约：风险等级、风险分数、场景判断、判断依据、可疑证据/信息缺口、三问冷静卡、下一步行动、安全回复模板。
- Node.js 侧必须使用 pnpm 管理依赖，禁止 npm/yarn。
- 预览服务仅允许暴露 5000 端口。

## 预览链路

- **预览判定**：本项目为 Web 预览型项目（Vite + React 前端），核心结果需通过浏览器交互验证。
- **预览入口**：`.coze` 的 `[dev]` 段指向 `scripts/coze-preview-build.sh` 和 `scripts/coze-preview-run.sh`。
- **预览行为**：
  - `dev.build`：执行 `pnpm install` 安装依赖。
  - `dev.run`：启动 Vite dev server，绑定 `0.0.0.0:5000`，具备幂等性（每次执行前先清理 5000 端口残留进程）。
- **验证方式**：`curl -s -o /dev/null -w '%{http_code}' http://localhost:5000` 应返回 `200`，且 `ss -lptn 'sport = :5000'` 显示监听地址为 `0.0.0.0:5000`。

## 部署链路

- **部署判定**：Vite 纯前端项目按 `service` 方式部署，`deploy.profile.kind = "service"`，`deploy.profile.flavor = "web"`。
- **部署入口**：`.coze` 的 `[deploy]` 段指向 `scripts/build.sh` 和 `scripts/run.sh`。
- **部署行为**：
  - `deploy.build`：执行 `pnpm install` 和 `pnpm vite build`，产物输出到 `dist/`。
  - `deploy.run`：使用 `npx serve dist -l 5000` 在 5000 端口提供静态产物。

## 前后端数据流适配

- **Vite Proxy**：`vite.config.ts` 配置 `/api` 代理到 `http://localhost:8000`，解决浏览器预览环境无法直接访问后端 8000 端口的问题。
- **前端 API 路径**：`src/lib/api.ts` 使用相对路径调用 `/api/analyze`，由 Vite dev server 在服务端转发给后端。
- **后端追问机制**：后端 `AnalyzeResponse` 包含 `needs_follow_up` 和 `follow_up_questions`。前端 `AnalysisResult` 已添加 `needsFollowUp` / `followUpQuestions` 字段，`RiskGauge` 组件会展示追问提示。
- **字段映射对齐**：
  - `redTeamNotes` 仅提取 `agent_trace` 中 `Red Team Agent` 的 `summary`，而非所有 agent 的混合内容。
  - `paymentRelated` / `creditRelated` / `investmentRelated` 由前端根据后端返回的 `scene` 与 `features` 联合判断，保持与后端语义一致。
  - `matchedRules` 的 `tag` 支持 `[规则命中] / [核验状态] / [红队推演] / [合规检查]` 四种类型。
- **默认分析行为**：组件挂载和切换 Demo Case 时，前端默认调用后端 `analyzeWithBackend` 获取完整 Agent 分析；后端不可用时回退到 `analyzer.ts` 本地规则引擎。

## 常见问题和预防

- 前端开发服务器默认监听 5173，预览/部署环境需统一适配到 5000 端口。
- 项目同时包含 Node.js 和 Python 运行时，环境配置需同时覆盖两者。
- 预览脚本与部署脚本职责分离，不要混用：`coze-preview-*` 用于开发预览（Vite dev server），`build.sh` / `run.sh` 用于部署（静态产物 + serve）。
- 后端未配置 `OPENAI_API_KEY` 时，`llm_enabled=false`，Deep Agents 自动降级为本地规则引擎，不影响基础分析能力。
