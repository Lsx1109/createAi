// ==========================================
// 0. 单页面路由切换逻辑 (动态隐藏/展示刷题数据板)
// ==========================================
function switchPage(pageId, btnElement) {
    document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    btnElement.classList.add('active');

    // 关键控制：只有在“刷题系统”页面，才显示 0题0答 的面板
    const statsContainer = document.getElementById('quiz-stats');
    if(pageId === 'page-quiz') {
        statsContainer.style.display = 'grid';
    } else {
        statsContainer.style.display = 'none';
    }
}

// ==========================================
// 全局配置：Dify API
// ==========================================
const DIFY_API_KEY = "app-JGAWwqs980btHTgVA1YHhzxZ"; 
const API_URL = "https://api.dify.ai/v1/chat-messages";

// ==========================================
// 1. 题库数据定义区 
// ==========================================
const QUESTION_BANK_1 = {
    title: '单选题题库一', type: 'single',
    questions: [
        { id: 1, question: "在PMBOK指南第7版中，关于项目绩效域的描述，以下哪项是正确的？", options: ["A. 项目绩效域是相互独立的，每个绩效域都有明确的边界和职责范围", "B. 项目绩效域之间存在动态交互关系，需要整体考虑和协同管理", "C. 项目绩效域的数量从第6版的10个知识领域增加到了15个"], answer: "B", explanation: "PMBOK第7版提出了8个绩效域，这些绩效域之间存在复杂的相互作用关系，而非相互独立。" },
        { id: 2, question: "中国式现代化是 () 的现代化", options: ["A. 全体人民共同富裕", "B. 无贫富差距", "C. 中国人民"], answer: "A", explanation: "中国式现代化是全体人民共同富裕的现代化。" },
        // 请直接将以下代码追加到 app.js 的 QUESTION_BANK_1.questions 数组内，接在原有的第2题后面：
{ id: 3, question: "项目整合管理中，“管理项目知识”过程的核心输出是哪项？", options: ["A. 可交付成果", "B. 经验教训登记册", "C. 工作绩效报告"], answer: "B", explanation: "根据第六版整合管理规范，“管理项目知识”旨在利用现有知识并创造新知识，其最核心的输出是经验教训登记册，用以记录可在后续阶段或项目中复用的知识成果。" },
{ id: 4, question: "在制定项目章程时，以下哪项属于商业文件（Business Documents）的关键组成部分？", options: ["A. 项目工作说明书", "B. 商业论证", "C. 采购协议"], answer: "B", explanation: "制定项目章程的输入中，商业文件包含“商业论证”和“效益管理计划”，这两者通常在项目启动前由组织高层或商业分析师完成，是项目立项的合规与效益依据。" },
{ id: 5, question: "创建工作分解结构（WBS）时，关于“工作包（Work Package）”的定义，以下描述正确的是？", options: ["A. WBS最低层的组件，可对其成本和持续时间进行独立的估算、管理与控制", "B. 一个由特定职能部门承担的完整子项目模块", "C. 必须在单个完整工作周（5个工作日）内完成的活动集合"], answer: "A", explanation: "工作包是WBS最底层的组件。通过将工作分解到工作包层次，项目管理团队可以对这些工作包进行精确的成本与进度估算，并对其绩效进行跟踪控制。" },
{ id: 6, question: "采用关键路径法（CPM）编制进度计划时，若某项非关键活动的自由浮动时间（Free Float）为零，这意味着？", options: ["A. 该活动如果延误，将直接导致整个项目工期的延误", "B. 该活动如果延误，将直接影响其紧后活动的最早开始时间", "C. 该活动必须紧随其紧前活动完成，中间不能有任何时间间隔"], answer: "B", explanation: "自由浮动时间是指在不延误任何紧后活动最早开始时间（ES）的前提下，当前活动可以推迟的时间。如果其值为零，意味着任何延误都会导致紧后活动无法按最早时间启动。" },
{ id: 7, question: "在挣值管理（EVM）模型中，当进度绩效指数（SPI）小于1.0时，其客观表明的绩效状态是？", options: ["A. 项目实际进度落后于计划进度", "B. 项目实际成本超过了预算上限", "C. 项目关键路径发生了恶性蔓延"], answer: "A", explanation: "SPI = EV / PV。当SPI < 1.0时，意味着挣值（实际完成工作的计划价值）小于计划价值，说明实际进度落后于原定计划目标。" },
{ id: 8, question: "进行成本控制时，若认为当前的CPI偏差反映了未来的典型情况，则完工尚需估算（ETC）的计算公式为？", options: ["A. ETC = BAC - EV", "B. ETC = (BAC - EV) / CPI", "C. ETC = EAC - AC"], answer: "B", explanation: "在未来偏差属于典型偏差（即当前的成本绩效趋势将延续）的假设下，完工尚需估算（ETC）应通过剩余工作预算（BAC-EV）除以当前成本绩效指数（CPI）来计算。" },
{ id: 9, question: "在项目质量管理体系中，以下哪项属于规划质量管理过程的特有数据分析技术？", options: ["A. 质量审计 (Quality Audits)", "B. 成本效益分析 (Cost-Benefit Analysis)", "C. 根本原因分析 (RCA)"], answer: "B", explanation: "规划质量管理过程中，成本效益分析用于评估满足质量要求所需的成本与所能带来的收益之间的平衡，以确保质量规划具有商业合理性。质量审计属于管理质量过程。" },
{ id: 10, question: "根据PMBOK指南第六版，质量控制（Control Quality）过程的核心目标是？", options: ["A. 提高团队整体的质量管理认知与过程规范", "B. 核实项目可交付成果和相关工作是否符合特定的技术规范与质量标准", "C. 审计项目质量要求并对生产线进行流程再造"], answer: "B", explanation: "控制质量是监督并记录质量控制活动执行结果的过程，其核心目的是评估绩效，并确保项目可交付成果完整、正确且符合客户的特定质量标准。" },
{ id: 11, question: "规划资源管理过程输出的“团队章程（Team Charter）”，主要用以规范？", options: ["A. 团队成员的具体任务分配与责任矩阵（RAM）", "B. 团队的行为价值观、沟通准则及冲突解决指南", "C. 组织对团队成员的绩效考核机制与薪酬标准"], answer: "B", explanation: "团队章程是为项目团队成员确立共同的行为价值观、工作准则、沟通规范、决策流程以及冲突解决指南的共享文档，旨在促进团队凝聚力。" },
{ id: 12, question: "两名技术成员因架构设计方案产生严重冲突。项目经理引导双方搁置争议、专注于共同契合的技术目标。这种冲突解决方法是？", options: ["A. 妥协/折中 (Compromise)", "B. 缓和/包容 (Smooth/Accommodate)", "C. 强退/强制 (Force/Direct)"], answer: "B", explanation: "缓和或包容策略强调冲突双方的共识领域而非分歧领域，通过搁置争议来维持团队表面上的和谐与协作状态。" },
{ id: 13, question: "规划沟通管理过程中，用于精确量化并确定项目相关方信息需求、传递渠道及频率的技术是？", options: ["A. 相关方参与度评估矩阵", "B. 沟通需求分析 (Communication Requirements Analysis)", "C. 沟通渠道指数模型"], answer: "B", explanation: "沟通需求分析通过对相关方的位置、组织关系、参与度及潜在影响进行分析，精确确定其特定的信息沟通需求与合适的沟通渠道。" },
{ id: 14, question: "在识别风险（Identify Risks）过程中，识别出的单个项目风险的详细特征及初步应对意向应首次记录在？", options: ["A. 风险报告 (Risk Report)", "B. 风险登记册 (Risk Register)", "C. 风险管理计划"], answer: "B", explanation: "识别风险过程的输出包含风险登记册和风险报告。其中，单个项目风险的特征、潜在应对措施、责任人等详细信息均首次记录于风险登记册中。" },
{ id: 15, question: "实施定性风险分析（Perform Qualitative Risk Analysis）的核心目的在于？", options: ["A. 利用统计模型量化风险对项目总预算的概率影响", "B. 评估风险发生的概率和影响程度，对风险进行优先级排序", "C. 确定风险应对所需的应急储备与管理储备总额"], answer: "B", explanation: "定性风险分析通过评估单个项目风险发生的概率和影响，将其映射到概率影响矩阵中，以此为风险的优先级排序及后续的定量分析奠定基础。" },
{ id: 16, question: "针对消极风险（威胁），项目团队决定通过变更项目管理计划，将风险发生概率或影响彻底降低至零。该应对策略是？", options: ["A. 规避 (Avoid)", "B. 减轻 (Mitigate)", "C. 转移 (Transfer)"], answer: "A", explanation: "风险规避是指采取行动消除威胁，或保护项目免受风险影响。将概率或影响彻底降至零是规避策略的典型特征（例如取消某项高风险的特定工作）" },
{ id: 17, question: "规划采购管理过程中，评估是由项目团队自行组织研发，还是从外部供货商购买特定的软件模块，应采用？", options: ["A. 独立估算 (Independent Estimates)", "B. 自制或外购分析 (Make-or-Buy Analysis)", "C. 投标人会议 (Bidder Conferences)"], answer: "B", explanation: "自制或外购分析是一种通用的管理技术，用于确定某项特定工作是由项目团队内部自主完成，还是从外部渠道进行采购更为经济高效。" },
{ id: 18, question: "在结束项目或阶段（Close Project or Phase）过程中，以下哪项不属于行政收尾（Administrative Closure）的范畴？", options: ["A. 收集项目记录、组织经验教训总结并对资产进行最终归档", "B. 移交最终产品、服务或成果至运营状态", "C. 重新谈判采购合同的变更条款并签署付款协议"], answer: "C", explanation: "签署和结算采购合同属于控制采购（或合同收尾）过程的范畴。行政收尾主要关注项目自身管理层面的总结、转移与归档工作。" },
{ id: 19, question: "关于识别相关方（Identify Stakeholders）这一管理过程，以下说法正确的是？", options: ["A. 该过程仅在项目启动阶段执行一次，后续不允许随意更改相关方名册", "B. 该过程在项目启动阶段执行，并在整个项目生命周期中定期重复、持续迭代", "C. 该过程必须在项目范围基准完全锁定后方可启动"], answer: "B", explanation: "尽管识别相关方属于启动过程组，但由于项目环境、干系人职责和组织结构在执行过程中会动态变化，因此必须在整个生命周期中定期重复进行。" },
{ id: 20, question: "在相关方参与度评估矩阵中，若某关键相关方“知晓项目及其潜在影响，但对项目变革持不支持也不反对的中间态度”，其状态为？", options: ["A. 不明了 (Unaware)", "B. 中立 (Neutral)", "C. 领导 (Leading)"], answer: "B", explanation: "中立状态的定义是相关方了解项目情况，但既不积极支持，也不公开反对或阻碍项目的推进。" },
{ id: 21, question: "PMBOK指南第七版引入的“价值交付系统（Value Delivery System）”指出，项目的最终成功标准应当聚焦于？", options: ["A. 范围、进度和预算三大核心制约因素的绝对符合", "B. 交付预期的成果并成功为组织及业务干系人创造价值", "C. 提交所有在合同和技术规格书中明确的物理工件"], answer: "B", explanation: "第七版发生了根本性的范式跃迁，从过去的“过程和产出驱动”转向“价值和成果驱动”，强调项目是组织实现战略价值与效益的载体。" },
{ id: 22, question: "PMBOK第七版提出的12项项目管理原则中，“管家式管理（Stewardship）”的核心行为规范是？", options: ["A. 建立严密的职能等级结构以限制项目风险的蔓延", "B. 表现出诚实、正直、负责和尊重，关怀组织的资产、声誉及外部环境", "C. 确保项目团队的一切活动严格服从最初锁定的基准计划"], answer: "B", explanation: "管家式管理要求项目管理者充当组织资产与相关方利益的忠实监护人，履行诚实、守信、关怀、合规与尊重的崇高职责。" },
{ id: 23, question: "在PMBOK第七版框架中，“裁剪（Tailoring）”过程的核心内涵是？", options: ["A. 因预算超支而对项目既定的交付范围进行削减与调整", "B. 根据具体项目的背景、组织治理环境及业务需求，调整方法、流程和工件", "C. 强行在所有传统工程项目中引入敏捷Scrum的短冲迭代流程"], answer: "B", explanation: "裁剪是指根据特定项目的独特性、环境、相关方需求，对项目管理体系、生命周期、模型和工件进行有目的的适配与定制，以提高交付成功率。" },
{ id: 24, question: "第七版八大绩效域中，“不确定性绩效域（Uncertainty Performance Domain）”主要涵盖的活动是？", options: ["A. 跟踪并测算项目由于不可抗力导致的技术人员离职与考勤率波动", "B. 评估、监控并有效应对风险、模糊性、复杂性以及环境波动带来的系统性影响", "C. 审核并纠正合同文本及法务条款中存在的语言歧义"], answer: "B", explanation: "不确定性绩效域专注于理解并有效应对项目所面临的整体和单个风险、不确定性、复杂性、模糊性以及剧烈的环境波动。" },
{ id: 25, question: "在PMBOK第七版中，用于描述已经做出的决定、计划好的工作或阶段性结论的静态文档、图表或日志被称为？", options: ["A. 工件 (Artifact)", "B. 模型 (Model)", "C. 方法 (Method)"], answer: "A", explanation: "第七版将项目产物划分为模型、方法和工件。工件是指模板、文档、计划、图表、日志等代表静态记录或结论的特定产物。" },
{ id: 26, question: "项目整合管理中，“实施整体变更控制”过程的关键输入是以下哪项？", options: ["A. 批准的变更请求 (Approved Change Requests)", "B. 工作绩效数据 (Work Performance Data)", "C. 变更请求 (Change Requests)"], answer: "C", explanation: "变更请求是实施整体变更控制过程的核心输入。经过该过程的CCB评审与批准后，方能输出“批准的变更请求”。工作绩效数据是指导与管理项目工作的输出。" },
{ id: 27, question: "项目范围管理中，WBS词典（WBS Dictionary）的主要学术价值在于？", options: ["A. 收录并统一解释项目涉及的各行业标准化技术专有名词", "B. 提供关于WBS中每个组件（包括工作包）的详细描述、交付标准和控制信息", "C. 作为考核项目团队成员按时完成工作包的绩效依据说明书"], answer: "B", explanation: "WBS词典是防范范围蔓延的关键工件，它为WBS的每个节点（特别是工作包）定义了具体的账户编码、工作描述、负责人、资源、资源标准以及质量验收标准。" },
{ id: 28, question: "在进度网络拓扑图编制中，紧前关系绘图法（PDM）最常用、最符合人类传统逻辑的活动关系是？", options: ["A. 完成到开始（FS）", "B. 开始到开始（SS）", "C. 完成到完成（FF）"], answer: "A", explanation: "FS关系（紧前活动完成，紧后活动方可开始）是项目管理进度网络图中最常见、最符合线性工作流特征的逻辑依赖关系。" },
{ id: 29, question: "项目成本基准（Cost Baseline）是通过以下哪项程序最终审批确认的？", options: ["A. 将所有活动成本估算直接汇总并附加组织顶层的管理储备", "B. 汇总工作包估算与相关的应急储备，经正式批准后形成按时间分段的预算", "C. 由财务总监根据历史同类项目的经验值直接指定一个绝对总额"], answer: "B", explanation: "成本基准是经批准的、按时间分段的项目预算，它包含应急储备（应对已知风险），但不包含管理储备（应对未知未知风险）。" },
{ id: 30, question: "规划风险应对过程中，针对可为项目带来正面效益的“机会（积极风险）”，特有的积极应对策略是？", options: ["A. 减轻、接受、规避", "B. 开拓、提高、分享、接受", "C. 转移、规避、减轻"], answer: "B", explanation: "针对机会（积极风险），PMBOK规范定义的特有应对策略为：开拓（确保发生）、提高（增加概率/影响）、分享（联合第三方利益体）以及接受。" },
{ id: 31, question: "PMBOK第七版八大绩效域中，“测量绩效域（Measurement Performance Domain）”的核心活动是？", options: ["A. 测量工程物理实体的几何尺寸与材料配比数据", "B. 评估项目绩效并对比基准，采取适当的纠偏措施以确保项目价值目标的达成", "C. 审计项目团队成员每日实际在线编码与调试的工时数据"], answer: "B", explanation: "测量绩效域旨在通过建立合理的度量指标（KPI、挣值等），动态评估项目绩效，确保交付物能够顺利转化为组织的成效与商业价值。" },
{ id: 32, question: "第七版明确指出的“敏捷方法（Agile Approach）”，在项目开发方法分类中通常属于？", options: ["A. 预测型开发方法 (Predictive Approach)", "B. 适应型开发方法 (Adaptive Approach)", "C. 传统确定型生命周期生命周期"], answer: "B", explanation: "敏捷方法、迭代和增量方法均属于适应型开发方法的范畴，特别适用于需求不确定、变更频繁且需要频繁交付价值增量的项目背景。" },
{ id: 33, question: "在控制采购（Control Procurements）过程中，用于验证供应商交付成果是否合规并记录合同成败的正式管理技术是？", options: ["A. 采购审计 (Procurement Audits)", "B. 供方选择分析 (Source Selection Analysis)", "C. 投标人会议 (Bidder Conferences)"], answer: "A", explanation: "采购审计是对从规划采购到控制采购的整个采购流程进行系统审查的技术，旨在找出经验教训，并正式核实合同的所有条款是否已履行完毕。" },
{ id: 34, question: "在实施整体变更控制过程中，关于谁有权批准或拒绝项目重大变更请求的判定，取决于？", options: ["A. 提出变更的项目利害关系人的组织行政职位高低", "B. 项目变更管理计划中明确定义的变更权限边界、项目经理授权及CCB章程", "C. 项目团队内负责核心系统开发的首席架构师的技术决策意见"], answer: "B", explanation: "变更的审批权限在规划阶段的变更管理计划中就已清晰界定。重大变更通常需要提交给变更控制委员会（CCB）进行集体表决与多维度评审。" },
{ id: 35, question: "创建WBS（Create WBS）这一核心管理过程，其最终产生的合规基准输出是？", options: ["A. 项目范围说明书 (Project Scope Statement)", "B. 范围基准 (Scope Baseline)", "C. 需求跟踪矩阵 (RTM)"], answer: "B", explanation: "创建WBS过程的最终输出是范围基准。范围基准由三个关键工件构成：项目范围说明书、WBS（工作分解结构）图谱以及WBS词典。" },
{ id: 36, question: "使用三点估算法（三点估算进度）对活动持续时间进行估算，基于贝塔分布（Beta Distribution）的经典PERT公式是？", options: ["A. (tO + tM + tP) / 3", "B. (tO + 4tM + tP) / 6", "C. (tO + 2tM + tP) / 4"], answer: "B", explanation: "贝塔分布（常用于经典的PERT技术）给予最可能时间（tM）更高的权重，其标准期望值公式为：(乐观时间 + 4 * 最可能时间 + 悲观时间) / 6。" },
{ id: 37, question: "项目质量管理知识领域中，管理质量（Manage Quality）过程通常在组织生产实践中被称为？", options: ["A. 质量规划 (Quality Planning)", "B. 质量保证 (Quality Assurance)", "C. 质量控制 (Quality Control)"], answer: "B", explanation: "管理质量是把组织的质量政策映射到项目具体流程中的过程。它在行业中常被称为“质量保证（QA）”，侧重于流程改进与系统性缺陷预防。" },
{ id: 38, question: "挣值管理系统中，用于量化评估完工偏差（Variance at Completion, VAC）的正确学术公式是？", options: ["A. VAC = BAC - EAC", "B. VAC = EV - AC", "C. VAC = BAC - AC"], answer: "A", explanation: "完工偏差（VAC）是对项目在完工时是超支还是节约的预期量化。其公式为总预算（BAC）减去当前预测的完工估算（EAC）。" },
{ id: 39, question: "关于控制资源（Control Resources）这一过程的管控对象，以下描述正确的是？", options: ["A. 主要关注实物资源（如设备、材料、机房、软件授权等）的实际使用与按计划分配", "B. 主要关注项目团队人力资源日常考勤绩效、心理状态与冲突管理", "C. 主要关注外部供应商合同款项的最终审计与财务核查"], answer: "A", explanation: "控制资源过程严格专注于实物资源。人力资源的日常管理、团队建设与激励则由“管理团队”和“建设团队”过程负责。" },
{ id: 40, question: "项目沟通管理中，监督沟通（Monitor Communications）过程的最根本学术目的是？", options: ["A. 严格限制团队成员与外部人员进行非正式的技术和业务交流", "B. 确保在任何时间节点，均能满足项目及其关键相关方的特定信息需求", "C. 强制保留并审查团队所有的即时通讯软件记录"], answer: "B", explanation: "监督沟通是确保项目生命周期内所有沟通活动均能按计划执行，并实时调整沟通策略以持续满足干系人动态信息需求的关键过程。" },
{ id: 41, question: "在项目风险管理中，实施定量风险分析（Perform Quantitative Risk Analysis）通常依赖的数学技术是？", options: ["A. 风险概率和影响矩阵定性评估", "B. 蒙特卡洛模拟 (Monte Carlo Simulation) 与决策树分析", "C. 鱼骨图根本原因分析与头脑风暴法"], answer: "B", explanation: "定量风险分析是一种高度严谨的数理统计技术，它通过蒙特卡洛模拟、决策树分析及敏感性分析，量化评估风险对项目总体目标的概率影响。" },
{ id: 42, question: "相关方参与计划（Stakeholder Engagement Plan）是哪个核心管理过程的直接输出结果？", options: ["A. 识别相关方 (Identify Stakeholders)", "B. 规划相关方参与 (Plan Stakeholder Engagement)", "C. 管理相关方参与 (Manage Stakeholder Engagement)"], answer: "B", explanation: "规划相关方参与过程根据相关方的需求、利益和潜在影响，制定系统的管理策略，其直接的标准化输出物即为相关方参与计划。" }

    ]
};

const QUESTION_BANK_2 = {
    title: '多选题题库二', type: 'multiple',
    questions: [
        { id: 1, question: "推动高质量发展，最重要是加快（）自立自强，积极发展（）。", options: ["A. 制造业", "B. 高新技术产业", "C. 高水平科技", "D. 新质生产力"], answer: "CD", explanation: "最重要是加快高水平科技自立自强，积极发展新质生产力。" },
        // 请直接将以下代码追加到 app.js 的 QUESTION_BANK_2.questions 数组内，接在原有的第1题后面：
{ id: 2, question: "根据项目范围管理规范，完整的范围基准（Scope Baseline）必须由以下哪些核心组件构成？（多选）", options: ["A. 项目范围说明书 (Project Scope Statement)", "B. WBS (工作分解结构)", "C. WBS词典 (WBS Dictionary)", "D. 范围管理计划 (Scope Management Plan)"], answer: "ABC", explanation: "范围基准是经批准的范围声明、WBS和WBS词典。这三个组件紧密耦合，共同作为评估实际范围绩效的合规法定基准。范围管理计划不属于基准。" },
{ id: 3, question: "在挣值管理（EVM）绩效评估模型中，以下哪些指标可以用来直接量化项目的“成本控制绩效”？（多选）", options: ["A. 成本偏差 (Cost Variance, CV)", "B. 进度偏差 (Schedule Variance, SV)", "C. 成本绩效指数 (Cost Performance Index, CPI)", "D. 完工尚需绩效指数 (To-Complete Performance Index, TCPI)"], answer: "ACD", explanation: "CV和CPI用于评估当前的成本偏差和效率；TCPI用于预测为了在预算内完工，后续必须达到的成本绩效。而SV和SPI属于进度管控维度的度量指标。" },
{ id: 4, question: "项目进度管理知识领域中，用以估算活动持续时间（Estimate Activity Durations）的常用数理与管理技术包括？（多选）", options: ["A. 类比估算 (Analogous Estimating)", "B. 参数估算 (Parametric Estimating)", "C. 三点估算 (Three-Point Estimating)", "D. 专家判断 (Expert Judgment)"], answer: "ABCD", explanation: "这四项均属于经典进度管理中估算持续时间的标准工具与技术，可根据项目当前的数据信噪比和历史资产资产充裕度选择使用。" },
{ id: 5, question: "项目管理协会（PMI）在PMBOK指南第七版中，明确确立的通用项目管理原则包括以下哪些项？（多选）", options: ["A. 展现领导力行为 (Demonstrate Leadership Behaviors)", "B. 拥抱复杂性 (Navigate Complexity)", "C. 驱动价值交付 (Focus on Value)", "D. 优化风险应对 (Optimize Risk Responses)"], answer: "ABCD", explanation: "第七版12项管理原则涵盖了：领导力行为、驾驭复杂性、聚焦于价值交付、优化风险应对、管家式管理、团队协作、利益相关方参与等核心管理信条。" },
{ id: 6, question: "根据PMBOK指南第六版的过程框架体系，以下哪些管理过程明确属于项目整合管理知识领域？（多选）", options: ["A. 制定项目章程 (Develop Project Charter)", "B. 管理项目知识 (Manage Project Knowledge)", "C. 实施整体变更控制 (Perform Integrated Change Control)", "D. 规划整合管理 (Plan Integration Management)"], answer: "ABC", explanation: "项目整合管理包含7个过程：制定章程、制定计划、指导与管理工作、管理知识、监控工作、实施整体变更控制、结束项目或阶段。并不存在“规划整合管理”这一独立过程。" },
{ id: 7, question: "在项目质量管理体系中，质量保证层面的“管理质量（Manage Quality）”过程通常涵盖以下哪些管理活动？（多选）", options: ["A. 对特定的可交付成果进行实验物理测量以核实其尺寸误差", "B. 审计质量要求和质量控制测量结果以确保标准合理性", "C. 检查并确保生产和交付流程符合组织的标准规范", "D. 设计和精炼用于后续控制和验收的特定质量测试与评估工具"], answer: "BCD", explanation: "管理质量（QA）侧重于流程、工具设计与系统审计。而选项A（对具体产品或可交付成果进行具体的检查、测量和测试）属于控制质量（QC）过程的范畴。" },
{ id: 8, question: "根据PMBOK指南第七版的标准规范，进行管理体系“裁剪（Tailoring）”时，通常需要系统考量以下哪些特定的管理维度？（多选）", options: ["A. 开发方法与生命周期生命周期的选择", "B. 管理流程与控制节点繁简程度的调整", "C. 选用适合特定相关方特征的静态工件与沟通模板", "D. 组织治理结构、审查节点与报告机制的适配"], answer: "ABCD", explanation: "裁剪是一个系统性适配过程，其步骤和考量对象包括：选择开发方法、定制管理流程、选择特定的模型方法与工件，并根据组织治理环境进行持续改进调整。" },
{ id: 9, question: "项目风险管理中，针对已识别出的积极风险（机会/Opportunity），团队可以采用的特有应对战略包括？（多选）", options: ["A. 开拓 (Exploit)", "B. 分享 (Share)", "C. 提高 (Enhance)", "D. 转移 (Transfer)"], answer: "ABC", explanation: "针对机会，标准策略是开拓、提高、分享和接受。选项D（风险转移）是通过合同或保险将潜在的负面财务后果移交给第三方的行为，属于消极风险（威胁）的应对策略。" },
{ id: 10, question: "在规划沟通管理时，评估和选定特定沟通技术、沟通媒介时，管理团队应当深入分析哪些物理和背景因素？（多选）", options: ["A. 信息传递与沟通需求的紧迫性", "B. 现有软硬件技术的可用性与操作易用性", "C. 项目环境及传输数据流的特殊保密与安全要求", "D. 相关方（如客户、跨国团队成员）对特定沟通工具的熟练度"], answer: "ABCD", explanation: "沟通技术的选择会直接影响信息传达效果。项目经理必须多维度权衡信息的紧迫性、技术可用性、成本、人员熟练度以及信息安全环境要求。" },
{ id: 11, question: "PMBOK第七版中，“项目工作绩效域（Project Work Performance Domain）”所致力于达成的核心成效和活动包括？（多选）", options: ["A. 高效管理实物资源、设备资产并优化采购流", "B. 维持并捍卫项目团队的工作专注度，营造高效低阻的学习型工作环境", "C. 持续监控执行过程，防范非法范围蔓延与无序变更的干扰", "D. 促进团队在执行中进行持续的经验教训总结、过程改进与能力进化"], answer: "ABCD", explanation: "项目工作绩效域涵盖运行项目、管理实物资源、营造高效环境、应对变更、防范范围蔓延以及管理知识与持续改进等一系列与执行交付直接相关的核心管理活动。" }
    ]
};

const QUESTION_BANKS = [
    { id: 'bank1', name: '单选题题库一', data: QUESTION_BANK_1, count: 2 },
    { id: 'bank2', name: '多选题题库二', data: QUESTION_BANK_2, count: 1 }
];

// ==========================================
// 2. 刷题系统核心逻辑
// ==========================================
const appState = {
    currentBank: QUESTION_BANKS[0], currentMode: 'all', currentQuestionIndex: 0,
    userAnswers: {}, wrongQuestions: new Set(), currentQuestionList: [],
    autoNextEnabled: true, isAnswering: false, selectedOptions: new Set()
};

const elements = {
    questionText: document.getElementById('question-text'), optionsContainer: document.getElementById('options-container'),
    resultArea: document.getElementById('result-area'), currentQuestionLabel: document.getElementById('current-question-label'),
    questionModeTag: document.getElementById('question-mode-tag'), bankNameTag: document.getElementById('bank-name-tag'),
    questionTypeTag: document.getElementById('question-type-tag'), multiSelectArea: document.getElementById('multi-select-area'),
    submitAnswerBtn: document.getElementById('submit-answer-btn'), questionNav: document.getElementById('question-nav'),
    prevBtn: document.getElementById('prev-btn'), nextBtn: document.getElementById('next-btn'),
    autoNextToggle: document.getElementById('auto-next-toggle'), allModeBtn: document.getElementById('all-mode'),
    bankOptions: document.querySelectorAll('.bank-option'),
    totalQuestions: document.getElementById('total-questions'), answeredQuestions: document.getElementById('answered-questions'),
    wrongQuestions: document.getElementById('wrong-questions'), accuracyRate: document.getElementById('accuracy-rate')
};

function init() {
    initializeQuestionList();
    renderQuestion();
    updateStats();
    renderQuestionNav();
    setupEventListeners();
}

function initializeQuestionList() {
    appState.currentQuestionList = [...appState.currentBank.data.questions];
    appState.currentQuestionIndex = 0;
}

function renderQuestion() {
    const question = appState.currentQuestionList[appState.currentQuestionIndex];
    if (!question) return;

    appState.selectedOptions.clear();
    elements.submitAnswerBtn.disabled = true;
    elements.currentQuestionLabel.textContent = `题目 ${appState.currentQuestionIndex + 1}/${appState.currentQuestionList.length}`;
    elements.bankNameTag.textContent = appState.currentBank.name;
    elements.questionTypeTag.textContent = appState.currentBank.data.type === 'multiple' ? '多选题' : '单选题';
    elements.questionText.textContent = question.question;
    elements.optionsContainer.innerHTML = '';
    elements.multiSelectArea.style.display = appState.currentBank.data.type === 'multiple' ? 'block' : 'none';

    question.options.forEach((option) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        const optionLetter = option.charAt(0);
        const userAnswer = appState.userAnswers[question.id];

        if (userAnswer === 'answered') {
            optionElement.classList.add('disabled');
            const userSelected = appState.userAnswers[`${question.id}_selected`];
            const isCorrect = appState.currentBank.data.type === 'multiple' ? question.answer.includes(optionLetter) : question.answer === optionLetter;
            if (isCorrect) optionElement.classList.add('correct');
            else if (userSelected.includes(optionLetter)) optionElement.classList.add('incorrect');
        } else {
            optionElement.addEventListener('click', () => {
                appState.currentBank.data.type === 'multiple' ? selectMultipleOption(optionLetter, optionElement) : selectSingleOption(optionLetter, question);
            });
        }
        optionElement.innerHTML = `<div class="option-letter">${optionLetter}</div><div class="option-text">${option}</div>`;
        elements.optionsContainer.appendChild(optionElement);
    });

    elements.resultArea.style.display = 'none';
    appState.isAnswering = false;
    
    if (appState.userAnswers[question.id] === 'answered') {
        const isCorrect = appState.userAnswers[`${question.id}_selected`] === question.answer;
        showResult(question, isCorrect, appState.userAnswers[`${question.id}_selected`]);
    }
    updateNavigationButtons();
    renderQuestionNav();
}

function selectSingleOption(optionLetter, question) {
    if (appState.isAnswering) return;
    appState.isAnswering = true;
    appState.userAnswers[question.id] = 'answered';
    appState.userAnswers[`${question.id}_selected`] = optionLetter;
    
    const isCorrect = optionLetter === question.answer;
    if(!isCorrect) appState.wrongQuestions.add(question.id);
    
    showResult(question, isCorrect, optionLetter);
    updateStats();
    renderQuestionNav();
    
    if (appState.autoNextEnabled && isCorrect) {
        setTimeout(() => { if(appState.currentQuestionIndex < appState.currentQuestionList.length - 1) { appState.currentQuestionIndex++; renderQuestion(); } }, 1500);
    }
}

function selectMultipleOption(optionLetter, element) {
    if (appState.selectedOptions.has(optionLetter)) { appState.selectedOptions.delete(optionLetter); element.classList.remove('selected'); } 
    else { appState.selectedOptions.add(optionLetter); element.classList.add('selected'); }
    elements.submitAnswerBtn.disabled = appState.selectedOptions.size === 0;
}

function submitMultipleChoiceAnswer() {
    const question = appState.currentQuestionList[appState.currentQuestionIndex];
    const userAnswer = Array.from(appState.selectedOptions).sort().join('');
    appState.userAnswers[question.id] = 'answered';
    appState.userAnswers[`${question.id}_selected`] = userAnswer;
    const isCorrect = userAnswer === question.answer.split('').sort().join('');
    if(!isCorrect) appState.wrongQuestions.add(question.id);
    
    showResult(question, isCorrect, userAnswer);
    updateStats();
    renderQuestionNav();
}

function showResult(question, isCorrect, userAnswer) {
    elements.resultArea.innerHTML = `
        <div class="result-header ${isCorrect ? 'result-correct' : 'result-incorrect'}">
            <i class="fas ${isCorrect ? 'fa-check-circle' : 'fa-times-circle'}"></i> <span>${isCorrect ? '回答正确！' : '回答错误！'}</span>
        </div>
        <div class="explanation">
            <p><strong>你的答案：</strong>${userAnswer || '未选择'}</p>
            <p><strong>正确答案：</strong>${question.answer}</p>
            <p><strong>解析：</strong>${question.explanation}</p>
        </div>`;
    elements.resultArea.style.display = 'block';
}

function updateStats() {
    const total = appState.currentQuestionList.length;
    const answered = Object.keys(appState.userAnswers).filter(k => !k.includes('_selected')).length;
    const wrong = appState.wrongQuestions.size;
    const accuracy = answered > 0 ? Math.round(((answered - wrong) / answered) * 100) : 0;
    elements.totalQuestions.textContent = total;
    elements.answeredQuestions.textContent = answered;
    elements.wrongQuestions.textContent = wrong;
    elements.accuracyRate.textContent = accuracy + '%';
}

function renderQuestionNav() {
    elements.questionNav.innerHTML = '';
    appState.currentQuestionList.forEach((q, index) => {
        const btn = document.createElement('div');
        btn.className = 'question-nav-btn';
        if(index === appState.currentQuestionIndex) btn.classList.add('current');
        if(appState.userAnswers[q.id] === 'answered') btn.classList.add('answered');
        if(appState.wrongQuestions.has(q.id)) btn.classList.add('wrong');
        btn.textContent = index + 1;
        btn.addEventListener('click', () => { appState.currentQuestionIndex = index; renderQuestion(); });
        elements.questionNav.appendChild(btn);
    });
}

function updateNavigationButtons() {
    elements.prevBtn.disabled = appState.currentQuestionIndex === 0;
    elements.nextBtn.disabled = appState.currentQuestionIndex === appState.currentQuestionList.length - 1;
}

function toggleAutoNext() {
    appState.autoNextEnabled = !appState.autoNextEnabled;
    elements.autoNextToggle.innerHTML = appState.autoNextEnabled ? '<i class="fas fa-forward"></i> 自动下一题' : '<i class="fas fa-pause"></i> 手动模式';
    elements.autoNextToggle.className = appState.autoNextEnabled ? 'control-btn btn-success' : 'control-btn btn-secondary';
}

// ==========================================
// 3. 刷题页：AI 导师 API 联动
// ==========================================
function requestAiExplanation() {
    const question = appState.currentQuestionList[appState.currentQuestionIndex];
    if (!question) return;
    const prompt = `导师您好，请为我解析这道题：\n【题目】：${question.question}\n【选项】：${question.options.join(' | ')}\n【官方答案】：${question.answer}\n请指出正确答案并详细分析干扰项的错误原因。`;
    addChatMsg('user', `解析左侧题目 ${appState.currentQuestionIndex + 1} 。`);
    fetchAndShowAiResponse(prompt);
}

function handleAiKey(e) {
    if (e.key === 'Enter') sendAiMessage();
}

function sendAiMessage() {
    const input = document.getElementById('ai-chat-input');
    const text = input.value.trim();
    if(!text) return;
    addChatMsg('user', text);
    input.value = '';
    fetchAndShowAiResponse(text);
}

function addChatMsg(role, text) {
    const chatBox = document.getElementById('chat-box');
    if (role === 'user') {
        chatBox.innerHTML += `
            <div class="msg-row user">
                <div class="chat-avatar user-avatar"><i class="fas fa-user-astronaut"></i></div>
                <div class="msg-bubble user-bubble">${text}</div>
            </div>`;
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function fetchAndShowAiResponse(query) {
    const chatBox = document.getElementById('chat-box');
    const loadId = 'load-' + Date.now();
    
    chatBox.innerHTML += `
        <div class="msg-row" id="${loadId}">
            <img class="chat-avatar" src="02.jpg" style="border: 1px solid #00F0FF; object-fit: cover;">
            <div class="msg-bubble ai-bubble">
                <div class="typing"><span></span><span></span><span></span></div>
            </div>
        </div>`;
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${DIFY_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ inputs: {}, query: query, response_mode: "blocking", user: "cyber_user_01" })
        });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        const answer = data.answer || "⚠️ 知识库响应阻断，未获取有效数据。";
        
        document.getElementById(loadId).innerHTML = `
            <img class="chat-avatar" src="02.jpg" style="border: 1px solid #00F0FF; object-fit: cover;">
            <div class="msg-bubble ai-bubble">${answer.replace(/\n/g, '<br>')}</div>
        `;
    } catch (e) {
        document.getElementById(loadId).innerHTML = `
            <img class="chat-avatar" src="02.jpg" style="border: 1px solid #00F0FF; object-fit: cover;">
            <div class="msg-bubble ai-bubble" style="color: #FF1744; border-color: rgba(255,23,68,0.3);">⚠️ 神经元通信异常，请检查底层架构中的 API_KEY 凭证。</div>
        `;
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ==========================================
// 4. 新增页：智慧问答 API 联动
// ==========================================
function handleQaMainKey(e) {
    if (e.key === 'Enter') sendQaMainMessage();
}

function useQuickPrompt(text) {
    const input = document.getElementById('qa-main-input');
    input.value = text;
    // 如果需要点击快捷键直接发送，去掉下面注释的斜杠即可
    // sendQaMainMessage(); 
}

function clearQaChat() {
    if(confirm('确定要清除当前的对话历史吗？')) {
        document.getElementById('qa-main-chat-box').innerHTML = `
            <div class="qa-welcome-card">
                <i class="fas fa-satellite-dish" style="font-size: 2rem; color: #A855F7; margin-bottom: 15px;"></i>
                <h2 style="color: #E2E8F0; margin-bottom: 10px;">记忆已清空</h2>
                <p style="color: #94A3B8; font-size: 0.95rem; line-height: 1.6;">我们的会话已重新初始化，您可以开启新的话题探讨。</p>
            </div>
        `;
    }
}

function sendQaMainMessage() {
    const input = document.getElementById('qa-main-input');
    const text = input.value.trim();
    if(!text) return;
    
    const chatBox = document.getElementById('qa-main-chat-box');
    
    // 如果存在欢迎卡片，将其移除
    const welcomeCard = chatBox.querySelector('.qa-welcome-card');
    if (welcomeCard) welcomeCard.remove();
    
    chatBox.innerHTML += `
        <div class="msg-row user">
            <div class="chat-avatar user-avatar"><i class="fas fa-user-astronaut"></i></div>
            <div class="qa-msg-bubble qa-user-bubble">${text}</div>
        </div>`;
    
    input.value = '';
    chatBox.scrollTop = chatBox.scrollHeight;
    fetchQaMainResponse(text, chatBox);
}

async function fetchQaMainResponse(query, chatBox) {
    const loadId = 'qa-load-' + Date.now();
    chatBox.innerHTML += `
        <div class="msg-row" id="${loadId}">
            <img class="chat-avatar" src="02.jpg" style="border: 1px solid #A855F7; object-fit: cover; width: 40px; height: 40px;">
            <div class="qa-msg-bubble qa-ai-bubble">
                <div class="typing" style="box-shadow:none;"><span></span><span></span><span></span></div>
            </div>
        </div>`;
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${DIFY_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ inputs: {}, query: query, response_mode: "blocking", user: "cyber_user_qa_02" })
        });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        const answer = data.answer || "⚠️ 知识库响应阻断。";
        
        document.getElementById(loadId).innerHTML = `
            <img class="chat-avatar" src="02.jpg" style="border: 1px solid #A855F7; object-fit: cover; width: 40px; height: 40px;">
            <div class="qa-msg-bubble qa-ai-bubble">${answer.replace(/\n/g, '<br>')}</div>
        `;
    } catch (e) {
        document.getElementById(loadId).innerHTML = `
            <img class="chat-avatar" src="02.jpg" style="border: 1px solid #A855F7; object-fit: cover; width: 40px; height: 40px;">
            <div class="qa-msg-bubble qa-ai-bubble" style="color: #FF1744;">⚠️ 通信异常，无法连接全知中枢。</div>
        `;
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ==========================================
// 5. 事件绑定
// ==========================================
function setupEventListeners() {
    elements.prevBtn.addEventListener('click', () => { if(appState.currentQuestionIndex > 0) { appState.currentQuestionIndex--; renderQuestion(); } });
    elements.nextBtn.addEventListener('click', () => { if(appState.currentQuestionIndex < appState.currentQuestionList.length - 1) { appState.currentQuestionIndex++; renderQuestion(); } });
    elements.submitAnswerBtn.addEventListener('click', submitMultipleChoiceAnswer);
    elements.autoNextToggle.addEventListener('click', toggleAutoNext);
    
    document.getElementById('reset-btn').addEventListener('click', () => {
        if(confirm('警告：执行此操作将重置当前节点状态，是否继续？')) {
            appState.userAnswers = {}; appState.wrongQuestions.clear(); 
            appState.currentQuestionIndex = 0; renderQuestion(); updateStats();
        }
    });
    
    elements.bankOptions.forEach(opt => opt.addEventListener('click', () => {
        elements.bankOptions.forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        appState.currentBank = QUESTION_BANKS.find(b => b.id === opt.dataset.bankId);
        initializeQuestionList(); renderQuestion(); updateStats();
    }));
    
    document.getElementById('ai-explain-btn').addEventListener('click', requestAiExplanation);
}

document.addEventListener('DOMContentLoaded', init);




// ==========================================
// 6. 知识图谱 (Knowledge Graph) 渲染与联动模块
// ==========================================
let kgInstance = null;

function initKnowledgeGraph() {
    const canvas = document.getElementById('kg-canvas');
    if (!canvas) return;
    
    // 避免重复初始化
    if (kgInstance != null) {
        kgInstance.resize();
        return;
    }
    
    kgInstance = echarts.init(canvas);
    
    // 构建《工程项目管理》示例拓扑数据
    // 构建 PMBOK 双核版本拓扑数据
    const graphData = {
        nodes: [
            // 中心节点
            { id: '0', name: 'PMBOK 知识体系', symbolSize: 70, itemStyle: { color: '#0057FF', shadowBlur: 20, shadowColor: '#0057FF' } },
            
            // ================= 第六版核心分支 (科技青蓝系) =================
            { id: 'v6', name: '第六版 (过程驱动)', symbolSize: 55, itemStyle: { color: '#00F0FF', shadowBlur: 15, shadowColor: '#00F0FF' } },
            { id: 'v6_pg', name: '五大过程组', symbolSize: 45, itemStyle: { color: '#00B0FF' } },
            { id: 'v6_ka', name: '十大知识领域', symbolSize: 45, itemStyle: { color: '#00B0FF' } },
            
            // 五大过程组节点
            { id: 'pg1', name: '启动过程组', symbolSize: 30, itemStyle: { color: '#82B1FF' } },
            { id: 'pg2', name: '规划过程组', symbolSize: 30, itemStyle: { color: '#82B1FF' } },
            { id: 'pg3', name: '执行过程组', symbolSize: 30, itemStyle: { color: '#82B1FF' } },
            { id: 'pg4', name: '监控过程组', symbolSize: 30, itemStyle: { color: '#82B1FF' } },
            { id: 'pg5', name: '收尾过程组', symbolSize: 30, itemStyle: { color: '#82B1FF' } },
            
            // 十大知识领域节点
            { id: 'ka1', name: '整合管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka2', name: '范围管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka3', name: '进度管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka4', name: '成本管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka5', name: '质量管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka6', name: '资源管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka7', name: '沟通管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka8', name: '风险管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka9', name: '采购管理', symbolSize: 35, itemStyle: { color: '#00E676' } },
            { id: 'ka10', name: '相关方管理', symbolSize: 35, itemStyle: { color: '#00E676' } },

            // 第六版核心工具与概念锚点（可触发具体问答）
            { id: 't1', name: '项目章程 (Charter)', symbolSize: 25, itemStyle: { color: '#B2EBF2' } },
            { id: 't2', name: 'WBS 工作分解', symbolSize: 25, itemStyle: { color: '#B2EBF2' } },
            { id: 't3', name: '关键路径法 (CPM)', symbolSize: 25, itemStyle: { color: '#B2EBF2' } },
            { id: 't4', name: '挣值分析 (EVM)', symbolSize: 25, itemStyle: { color: '#B2EBF2' } },

            // ================= 第七版核心分支 (霓虹紫粉系) =================
            { id: 'v7', name: '第七版 (价值驱动)', symbolSize: 55, itemStyle: { color: '#A855F7', shadowBlur: 15, shadowColor: '#A855F7' } },
            { id: 'v7_pr', name: '12项管理原则', symbolSize: 45, itemStyle: { color: '#D8B4FE' } },
            { id: 'v7_pd', name: '8大绩效域', symbolSize: 45, itemStyle: { color: '#D8B4FE' } },
            
            // 8大绩效域节点
            { id: 'pd1', name: '相关方绩效域', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            { id: 'pd2', name: '团队绩效域', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            { id: 'pd3', name: '开发方法与生命周期', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            { id: 'pd4', name: '规划绩效域', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            { id: 'pd5', name: '项目工作绩效域', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            { id: 'pd6', name: '交付绩效域', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            { id: 'pd7', name: '测量绩效域', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            { id: 'pd8', name: '不确定性绩效域', symbolSize: 35, itemStyle: { color: '#F472B6' } },
            
            // 第七版核心概念锚点
            { id: 'c1', name: '价值交付系统', symbolSize: 25, itemStyle: { color: '#FBCFE8' } },
            { id: 'c2', name: '裁剪 (Tailoring)', symbolSize: 25, itemStyle: { color: '#FBCFE8' } }
        ],
        links: [
            // 根节点连接
            { source: '0', target: 'v6', lineStyle: { width: 3 } }, 
            { source: '0', target: 'v7', lineStyle: { width: 3 } },
            
            // 第六版结构连线
            { source: 'v6', target: 'v6_pg', lineStyle: { color: '#00F0FF' } },
            { source: 'v6', target: 'v6_ka', lineStyle: { color: '#00F0FF' } },
            { source: 'v6_pg', target: 'pg1' }, { source: 'v6_pg', target: 'pg2' }, 
            { source: 'v6_pg', target: 'pg3' }, { source: 'v6_pg', target: 'pg4' }, { source: 'v6_pg', target: 'pg5' },
            { source: 'v6_ka', target: 'ka1' }, { source: 'v6_ka', target: 'ka2' }, 
            { source: 'v6_ka', target: 'ka3' }, { source: 'v6_ka', target: 'ka4' }, 
            { source: 'v6_ka', target: 'ka5' }, { source: 'v6_ka', target: 'ka6' }, 
            { source: 'v6_ka', target: 'ka7' }, { source: 'v6_ka', target: 'ka8' }, 
            { source: 'v6_ka', target: 'ka9' }, { source: 'v6_ka', target: 'ka10' },
            
            // 工具与领域挂载
            { source: 'ka1', target: 't1' }, { source: 'ka2', target: 't2' }, 
            { source: 'ka3', target: 't3' }, { source: 'ka4', target: 't4' },
            
            // 第七版结构连线
            { source: 'v7', target: 'v7_pr', lineStyle: { color: '#A855F7' } },
            { source: 'v7', target: 'v7_pd', lineStyle: { color: '#A855F7' } },
            { source: 'v7_pd', target: 'pd1' }, { source: 'v7_pd', target: 'pd2' },
            { source: 'v7_pd', target: 'pd3' }, { source: 'v7_pd', target: 'pd4' },
            { source: 'v7_pd', target: 'pd5' }, { source: 'v7_pd', target: 'pd6' },
            { source: 'v7_pd', target: 'pd7' }, { source: 'v7_pd', target: 'pd8' },
            { source: 'v7_pr', target: 'c1' }, { source: 'v7_pd', target: 'c2' },

            // 跨版本知识映射连线 (使用虚线表示概念演进或关联)
            { source: 'ka10', target: 'pd1', lineStyle: { type: 'dashed', color: '#FFF', opacity: 0.3 } },
            { source: 'ka6', target: 'pd2', lineStyle: { type: 'dashed', color: '#FFF', opacity: 0.3 } },
            { source: 'ka8', target: 'pd8', lineStyle: { type: 'dashed', color: '#FFF', opacity: 0.3 } }
        ]
    };

    const option = {
        tooltip: { formatter: '点击节点获取AI解析：{b}' },
        // 【新增功能 1】可视化工具箱：提供一键居中还原和保存图片按钮
        toolbox: {
            show: true,
            right: 20,
            top: 20,
            feature: {
                restore: { 
                    title: '重置视角/居中', 
                    iconStyle: { borderColor: '#00F0FF', borderWidth: 2 } 
                },
                saveAsImage: { 
                    title: '保存图谱为图片', 
                    iconStyle: { borderColor: '#A855F7', borderWidth: 2 },
                    backgroundColor: '#020617' // 保存图片时的深色背景
                }
            }
        },
        series: [{
            type: 'graph',
            layout: 'force',
            data: graphData.nodes,
            links: graphData.links,
            roam: true, // 核心机制：允许鼠标滚轮缩放和左键拖拽平移
            label: {
                show: true,
                position: 'right',
                color: '#E2E8F0',
                fontSize: 13,
                fontWeight: 'bold'
            },
            force: {
                repulsion: 300,  // 节点之间的排斥力
                edgeLength: 80, // 稍微缩短节点连线，让图谱更紧凑
                gravity: 0.1    // 【新增功能 2】向心引力：数值越大，所有节点越会往屏幕正中心靠拢，防止飞出屏幕
            },
            lineStyle: {
                color: 'source',
                curveness: 0.15,
                width: 2,
                opacity: 0.6
            },
            emphasis: {
                focus: 'adjacency',
                lineStyle: { width: 4, opacity: 1 }
            }
        }]
    };
    
    kgInstance.setOption(option);
    
    // 【核心联动交互】：监听节点点击事件
    kgInstance.on('click', function (params) {
        if (params.dataType === 'node') {
            const nodeName = params.data.name;
            
            // 1. 模拟点击顶部的“智慧问答”导航按钮
            const qaNavBtn = document.querySelectorAll('.nav-tab')[0]; // 假设智慧问答是第一个按钮
            switchPage('page-qa', qaNavBtn);
            
            // 2. 将节点名称转化为 Prompt 并自动发送给大模型
            const prompt = `老师您好，请详细为我讲解一下《工程项目管理》体系中的【${nodeName}】这个知识点，包括其核心定义、应用场景以及常见考点。`;
            
            // 将问题填入输入框并触发发送
            const inputEl = document.getElementById('qa-main-input');
            inputEl.value = prompt;
            sendQaMainMessage(); // 调用我们在 app.js 里写好的发送方法
        }
    });
}

// 监听窗口大小改变，自适应图谱
window.addEventListener('resize', function() {
    if(kgInstance) {
        kgInstance.resize();
    }
});