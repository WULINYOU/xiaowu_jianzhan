// Design philosophy: Paper Workbench editorial workspace — use visible indexing, tactile cards, and direct next actions.
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Clipboard,
  Copy,
  Filter,
  Menu,
  MessageCircle,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";

const resources = [
  { id: "01", title: "独立站建站准备清单", category: "准备", stage: "还没开始", type: "清单", description: "从产品、市场到账号权限，先把开工前最容易遗漏的 7 件事理清。", tags: ["新手", "准备", "清单"], accent: "cyan", content: "先确认产品、目标市场、支付、物流、售后、页面和账号归属。不要先买主题，再发现产品资料和履约规则还没有确定。" },
  { id: "02", title: "独立站适配判断表", category: "判断", stage: "还没开始", type: "判断表", description: "独立站不是必选项。用 5 个维度判断现在是否适合开始。", tags: ["平台选择", "认知", "决策"], accent: "coral", content: "判断产品表达、目标市场、获客计划、履约能力和持续运营意愿。平台没有绝对优劣，关键是你愿意承担哪些责任。" },
  { id: "03", title: "域名与主机选择表", category: "搭建", stage: "准备好了", type: "选择表", description: "把域名、主机、DNS 和 SSL 的关系讲清楚，减少买错和反复返工。", tags: ["域名", "主机", "WordPress"], accent: "navy", content: "域名是地址，主机是空间，DNS 是指向关系，SSL 是安全连接。购买时优先确认账号归属、备份、支持环境和迁移权限。" },
  { id: "04", title: "产品页资料清单", category: "内容", stage: "准备好了", type: "清单", description: "产品名称、卖点、规格、图片、配送和售后，一次准备到位。", tags: ["产品页", "素材", "转化"], accent: "yellow", content: "产品页至少要回答：这是什么、适合谁、解决什么问题、多少钱、何时收到、能否退款。先补齐购买决策信息，再做视觉细节。" },
  { id: "05", title: "独立站页面结构表", category: "搭建", stage: "正在搭建", type: "结构表", description: "首页、产品页、政策页和联系页各自负责什么，避免页面越做越乱。", tags: ["页面", "首页", "结构"], accent: "cyan", content: "每个页面只承担一个主要任务：首页说明方向，产品页帮助购买，联系页承接沟通，政策页讲清交易边界。" },
  { id: "06", title: "支付与物流配置检查表", category: "上线", stage: "正在搭建", type: "检查表", description: "从用户视角走一遍结账，提前发现支付、运费和退款链路问题。", tags: ["支付", "物流", "结账"], accent: "coral", content: "不要只看后台是否启用。用目标市场测试地址完整走一遍：选择产品、查看运费、进入结账、完成测试订单，再查库存、邮件和退款。" },
  { id: "07", title: "网站上线验收清单", category: "上线", stage: "准备上线", type: "验收表", description: "页面、手机端、交易、技术和权限，五个层面逐项验收。", tags: ["上线", "验收", "测试"], accent: "navy", content: "上线标准不是首页看起来完成，而是用户能浏览、下单、付款，你能处理订单、售后并掌握域名、后台和数据权限。" },
  { id: "08", title: "网站问题排查表", category: "排错", stage: "已经上线", type: "排错表", description: "网站打不开、支付失败、手机端错乱时，先按层级排查，不要乱改。", tags: ["排错", "故障", "维护"], accent: "yellow", content: "先截图并记录最近改动，再判断问题属于域名、主机、WordPress、插件、支付还是页面。一次只改一个变量，先保护现场。" },
  { id: "09", title: "独立站转化诊断表", category: "优化", stage: "已经上线", type: "诊断表", description: "有访问没加购、有加购没支付，先定位用户卡在哪一步。", tags: ["转化", "数据", "优化"], accent: "cyan", content: "先区分访问、浏览、加购、开始结账和支付完成。不要一上来改按钮颜色，先排查流量匹配、产品价值、费用透明度和支付体验。" },
  { id: "10", title: "建站服务商沟通与验收表", category: "合作", stage: "准备合作", type: "沟通表", description: "把交付范围、账号权限、修改边界和售后责任问清楚。", tags: ["报价", "服务商", "交付"], accent: "coral", content: "所谓全包要拆成页面、产品、支付、物流、测试、手机端、权限和售后。域名、主机、支付和数据工具最好由你自己持有最高权限。" },
  { id: "11", title: "网站搭建陪跑说明", category: "陪跑", stage: "需要陪跑", type: "服务说明", description: "不是只交付一个网站，而是陪你走完准备、搭建、上线和基础操作。", tags: ["陪跑", "WordPress", "支持"], accent: "navy", content: "陪跑会把准备、搭建、交易配置、上线验收和基础操作拆成清晰阶段。目标是让你理解关键设置，并保留自己的账号和数据权限。" },
];

const categories = ["全部", "准备", "判断", "搭建", "内容", "上线", "排错", "优化", "合作", "陪跑"];
const stages = ["全部阶段", "还没开始", "准备好了", "正在搭建", "准备上线", "已经上线", "准备合作", "需要陪跑"];
const downloadUrls: Record<string, string> = {
  "01": "/manus-storage/resource-01-prep_87874551.md",
  "02": "/manus-storage/resource-02-fit_6aab706c.md",
  "03": "/manus-storage/resource-03-domain-host_f0cefe97.md",
  "04": "/manus-storage/resource-04-product-page_c46fa3f1.md",
  "05": "/manus-storage/resource-05-site-structure_1e253a3b.md",
  "06": "/manus-storage/resource-06-payment-logistics_75e34bd7.md",
  "07": "/manus-storage/resource-07-launch-check_3ab6ecfe.md",
  "08": "/manus-storage/resource-08-troubleshooting_1b0bea1c.md",
  "09": "/manus-storage/resource-09-conversion_d612c7ee.md",
  "10": "/manus-storage/resource-10-provider-check_a81dc7cf.md",
  "11": "/manus-storage/resource-11-accompaniment_9a4990c4.md",
};
const downloadUrlsPdf: Record<string, string> = {
  "01": "/manus-storage/resource-01-prep_962d56e7.pdf",
  "02": "/manus-storage/resource-02-fit_b0f878a3.pdf",
  "03": "/manus-storage/resource-03-domain-host_95964235.pdf",
  "04": "/manus-storage/resource-04-product-page_dc516a81.pdf",
  "05": "/manus-storage/resource-05-site-structure_601ced49.pdf",
  "06": "/manus-storage/resource-06-payment-logistics_049cab84.pdf",
  "07": "/manus-storage/resource-07-launch-check_aa334635.pdf",
  "08": "/manus-storage/resource-08-troubleshooting_5072f278.pdf",
  "09": "/manus-storage/resource-09-conversion_45374134.pdf",
  "10": "/manus-storage/resource-10-provider-check_70b2c59d.pdf",
  "11": "/manus-storage/resource-11-accompaniment_b75bceb6.pdf",
};
const downloadUrlsTxt: Record<string, string> = {
  "01": "/manus-storage/resource-01-prep_958983ea.txt",
  "02": "/manus-storage/resource-02-fit_f9b8cf10.txt",
  "03": "/manus-storage/resource-03-domain-host_844469b9.txt",
  "04": "/manus-storage/resource-04-product-page_98dbbb97.txt",
  "05": "/manus-storage/resource-05-site-structure_25e751aa.txt",
  "06": "/manus-storage/resource-06-payment-logistics_0ab9650a.txt",
  "07": "/manus-storage/resource-07-launch-check_3fd286ca.txt",
  "08": "/manus-storage/resource-08-troubleshooting_d9f44fd5.txt",
  "09": "/manus-storage/resource-09-conversion_c8e41f01.txt",
  "10": "/manus-storage/resource-10-provider-check_35fc4145.txt",
  "11": "/manus-storage/resource-11-accompaniment_0a4bbaca.txt",
};
const hotResources = new Set(["01", "03", "07", "11"]);

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");
  const [stage, setStage] = useState("全部阶段");
  const [selected, setSelected] = useState<typeof resources[number] | null>(null);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const filtered = useMemo(() => resources.filter((item) => {
    const matchesQuery = !query || `${item.title} ${item.description} ${item.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (category === "全部" || item.category === category) && (stage === "全部阶段" || item.stage === stage);
  }), [query, category, stage]);

  const copyQQ = async () => {
    await navigator.clipboard?.writeText("3989203373");
    toast.success("QQ号已复制", { description: "QQ：3989203373" });
  };

  const copyResource = async (resource: typeof resources[number]) => {
    await navigator.clipboard?.writeText(`${resource.title}\n\n${resource.content}`);
    toast.success("资料摘要已复制", { description: "可以粘贴到私信或你的资料文档里。" });
  };

  return (
    <div className="min-h-screen bg-[#f8f5ee] text-[#17253b]">
      <header className="relative z-20 border-b border-[#d9d5ca] bg-[#fbfaf6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
          <a href="#top" className="flex items-center gap-3" aria-label="小伍资料工作台首页">
            <img src="/manus-storage/resource-hub-logo_316dbacc.png" className="h-10 w-10 rounded-xl" alt="小伍资料工作台标记" />
            <div className="leading-none"><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#618495]">WU / WORKBENCH</p><p className="mt-1 font-serif text-lg font-semibold">小伍建站资料库</p></div>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium lg:flex"><a href="#library" className="transition-colors hover:text-[#47aeca]">资料索引</a><a href="#path" className="transition-colors hover:text-[#47aeca]">建站路径</a><a href="#accompany" className="transition-colors hover:text-[#47aeca]">陪跑服务</a></nav>
          <a href="#contact" className="hidden items-center gap-2 rounded-full border border-[#17253b] px-4 py-2 text-sm font-semibold transition hover:bg-[#17253b] hover:text-[#fffdf6] sm:flex">联系小伍 <MessageCircle size={15} /></a>
          <button className="rounded-full p-2 lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-expanded={mobileMenuOpen} aria-label="打开导航菜单"><Menu size={22} /></button>
        </div>
        {mobileMenuOpen && <div className="border-t border-[#d9d5ca] bg-[#fffdf7] px-5 py-4 lg:hidden"><nav className="flex flex-col gap-3 text-sm font-semibold"><a href="#library" onClick={() => setMobileMenuOpen(false)}>资料索引</a><a href="#path" onClick={() => setMobileMenuOpen(false)}>建站路径</a><a href="#accompany" onClick={() => setMobileMenuOpen(false)}>陪跑服务</a><a href="#contact" onClick={() => setMobileMenuOpen(false)} className="mt-1 inline-flex items-center gap-2 text-[#47aeca]">联系小伍 <MessageCircle size={15} /></a></nav></div>}
      </header>

      <main id="top">
        <section className="relative overflow-hidden border-b border-[#d9d5ca]">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(23,37,59,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(23,37,59,0.035)_1px,transparent_1px)] bg-[size:42px_42px]" />
          <div className="relative mx-auto grid max-w-[1440px] gap-10 px-5 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:px-10 lg:py-24">
            <div className="max-w-2xl">
              <div className="mb-7 flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#47aeca]"><span className="h-px w-10 bg-[#47aeca]" /> Field notes / 2026</div>
              <h1 className="font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-7xl">先把网站<br /><em className="font-normal text-[#47aeca]">做对。</em></h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-[#536174]">给正在准备、搭建或排查海外独立站的你。一套能直接拿去执行的资料，也是一条有人陪你走完的清晰路径。</p>
              <div className="mt-9 flex flex-wrap gap-3"><a href="#library" className="inline-flex items-center gap-2 rounded-full bg-[#f28f73] px-5 py-3 text-sm font-bold text-[#17253b] shadow-[4px_4px_0_#17253b] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#17253b]">从资料索引开始 <ArrowDownRight size={17} /></a><a href="#path" className="inline-flex items-center gap-2 rounded-full border border-[#bfc3bd] bg-[#fffdf7] px-5 py-3 text-sm font-semibold transition hover:border-[#47aeca]">看看建站路径 <ChevronRight size={17} /></a></div>
              <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-[#cfd0c8] pt-5"><div><p className="font-mono text-2xl font-bold">11</p><p className="mt-1 text-xs text-[#687486]">个资料包</p></div><div><p className="font-mono text-2xl font-bold">4</p><p className="mt-1 text-xs text-[#687486]">个建站阶段</p></div><div><p className="font-mono text-2xl font-bold">0</p><p className="mt-1 text-xs text-[#687486]">空泛承诺</p></div></div>
            </div>
            <div className="relative min-h-[370px] lg:min-h-[480px]">
              <div className="absolute right-0 top-2 w-[92%] rotate-[2deg] overflow-hidden border-[10px] border-[#fffdf7] bg-[#fffdf7] shadow-[0_24px_60px_rgba(23,37,59,0.16)] lg:w-[88%]"><img src="/manus-storage/resource-hub-hero_c50f31a9.png" alt="纸上工作台与独立站建站资料" className="aspect-[4/3] w-full object-cover" /></div>
              <div className="absolute bottom-2 left-0 z-10 w-48 -rotate-6 border border-[#17253b] bg-[#f5d861] p-4 shadow-[6px_6px_0_#17253b] lg:bottom-8 lg:left-4"><p className="font-mono text-[10px] uppercase tracking-[0.14em]">note / 01</p><p className="mt-3 font-serif text-xl font-semibold leading-tight">先把这张表填完，再买主题。</p><div className="mt-4 h-1 w-12 bg-[#47aeca]" /></div>
              <div className="absolute right-0 top-1 z-10 rounded-full bg-[#47aeca] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#10283a]">可保存 / 可执行</div>
            </div>
          </div>
        </section>

        <section id="library" className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
          <div className="flex flex-col justify-between gap-8 border-b border-[#cfd0c8] pb-8 lg:flex-row lg:items-end"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#47aeca]">02 / Resource index</p><h2 className="mt-3 font-serif text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">按你的卡点，<br /><span className="text-[#7b8794]">找到下一步。</span></h2></div><p className="max-w-md text-sm leading-7 text-[#687486]">不需要一次看完。选一个和你当前情况最接近的资料，先把一个问题解决掉。</p></div>
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="relative w-full lg:max-w-sm"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7d8894]" size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索：域名、支付、上线…" className="w-full rounded-full border border-[#cfd0c8] bg-[#fffdf7] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#47aeca] focus:ring-4 focus:ring-[#47aeca]/10" /></div><div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${category === item ? "bg-[#17253b] text-[#fffdf7]" : "border border-[#cfd0c8] bg-[#fffdf7] text-[#536174] hover:border-[#47aeca]"}`}>{item}</button>)}</div><button onClick={() => setMobileFilters(!mobileFilters)} className="inline-flex items-center gap-2 self-start rounded-full border border-[#cfd0c8] bg-[#fffdf7] px-4 py-2 text-xs font-semibold lg:self-auto"><Filter size={14} /> 阶段 {stage !== "全部阶段" && "· 已选"}</button></div>
          {mobileFilters && <div className="mt-4 flex flex-wrap gap-2 rounded-2xl border border-[#d9d5ca] bg-[#f1eee5] p-4">{stages.map((item) => <button key={item} onClick={() => { setStage(item); setMobileFilters(false); }} className={`rounded-full px-3 py-2 text-xs ${stage === item ? "bg-[#47aeca] font-semibold text-[#10283a]" : "bg-[#fffdf7] text-[#536174]"}`}>{item}</button>)}</div>}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-6">{filtered.map((item, index) => <ResourceCard key={item.id} item={item} index={index} onOpen={() => setSelected(item)} onCopy={() => copyResource(item)} />)}</div>
          {!filtered.length && <div className="border border-dashed border-[#bbc0ba] py-20 text-center"><Search className="mx-auto text-[#47aeca]" /><p className="mt-4 font-serif text-2xl">没有找到完全匹配的资料</p><p className="mt-2 text-sm text-[#687486]">换个关键词，或者从“全部”开始浏览。</p></div>}
        </section>

        <section id="path" className="border-y border-[#d9d5ca] bg-[#e9f3f1]"><div className="mx-auto flex max-w-[1440px] items-center gap-3 px-5 pt-7 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#4b9baa] lg:px-10"><span className="h-2 w-2 rotate-45 bg-[#f28f73]" />annotation / 把资料变成动作</div>
          <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:py-24"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#47aeca]">03 / Your route</p><h2 className="mt-3 max-w-sm font-serif text-4xl font-semibold leading-tight tracking-[-0.035em]">建站不是<br /><em className="font-normal">一口气做完。</em></h2><p className="mt-5 max-w-sm text-sm leading-7 text-[#536174]">把复杂的事情拆成几个可检查的节点。走到哪一步，就用哪一份资料。</p></div><div className="grid gap-4 sm:grid-cols-2">{[["01", "准备", "产品 / 市场 / 账号", "先确认能不能开始"], ["02", "搭建", "域名 / WordPress / 页面", "把基础框架搭起来"], ["03", "上线", "支付 / 物流 / 测试", "让用户真的能买"], ["04", "优化", "数据 / 排错 / 转化", "找到下一处卡点"]].map(([num, title, meta, desc]) => <div key={num} className="group border-b border-[#b9ccc9] pb-5 transition hover:border-[#47aeca]"><div className="flex items-start justify-between"><span className="font-mono text-xs text-[#47aeca]">{num}</span><ArrowUpRight size={16} className="text-[#97aaa7] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#17253b]" /></div><h3 className="mt-7 font-serif text-2xl font-semibold">{title}</h3><p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#718984]">{meta}</p><p className="mt-4 text-sm text-[#536174]">{desc}</p></div>)}</div></div>
        </section>

        <section id="accompany" className="relative overflow-hidden bg-[#17253b] text-[#fffdf7]"><div className="absolute left-5 top-7 z-10 hidden rotate-[-2deg] border border-[#7ed2e2]/50 bg-[#21344e] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7ed2e2] lg:block">work order / 11—now</div><div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[#47aeca]/30" /><div className="absolute -right-2 -top-10 h-44 w-44 rounded-full border border-[#47aeca]/20" /><div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:px-10 lg:py-24"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#7ed2e2]">04 / Work together</p><h2 className="mt-4 max-w-2xl font-serif text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl">网站可以替你搭，<br /><span className="text-[#7ed2e2]">但一定要留在你手里。</span></h2><p className="mt-7 max-w-xl text-base leading-8 text-[#c5d0d7]">如果你已经有产品和目标市场，却卡在域名、服务器、WordPress、支付物流或上线验收，我可以陪你把网站一步一步搭起来，也把关键设置讲明白。</p><button type="button" onClick={() => setContactOpen(true)} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f28f73] px-5 py-3 text-sm font-bold text-[#17253b] transition hover:bg-[#ffad95]">联系小伍 <MessageCircle size={16} /></button></div><div className="border-l border-[#607286] pl-7 lg:pl-10"><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#91a5b7]">陪跑工作单 / checklist</p><div className="mt-6 space-y-4">{["先判断你现在卡在哪一层", "一起完成基础网站搭建", "把域名、后台和数据权限留给你", "上线前陪你走一遍真实检查"].map((text) => <div key={text} className="flex gap-3 text-sm text-[#e2e8eb]"><Check size={17} className="mt-0.5 shrink-0 text-[#7ed2e2]" />{text}</div>)}</div><p className="mt-8 text-xs leading-6 text-[#91a5b7]">陪跑不承诺必然出单。它的目标是让网站基础、交易流程和后续操作更清楚、更可控。</p></div></div></section>
              <section id="contact" className="border-t border-[#d9d5ca] bg-[#f1eee5]">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 lg:grid-cols-[0.78fr_1.22fr] lg:px-10 lg:py-20">
            <div className="flex flex-col justify-between"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#47aeca]">05 / Contact desk</p><h2 className="mt-3 max-w-md font-serif text-4xl font-semibold leading-tight tracking-[-0.035em]">有资料问题，<br /><span className="text-[#47aeca]">直接找到我。</span></h2><p className="mt-5 max-w-sm text-sm leading-7 text-[#687486]">资料可以自己下载。如果你已经准备开始搭建，或卡在域名、服务器、WordPress、支付物流和上线验收，可以通过下面的方式联系我。</p></div><div className="mt-9 border-t border-[#cfd0c8] pt-5"><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#82909a]">QQ / direct line</p><div className="mt-3 flex flex-wrap items-center gap-3"><span className="font-mono text-2xl font-bold tracking-[0.04em] text-[#17253b]">3989203373</span><button onClick={copyQQ} className="inline-flex items-center gap-2 rounded-full border border-[#17253b] px-3 py-2 text-xs font-semibold transition hover:bg-[#17253b] hover:text-[#fffdf7]"><Copy size={14} /> 复制 QQ</button></div><p className="mt-3 text-xs text-[#7d8894]">建议私信时附上：产品类型 + 目标市场 + 当前卡点。</p></div></div>
            <div className="grid gap-5 md:grid-cols-2"><div className="border border-[#d3d2c9] bg-[#fffdf7] p-3 shadow-[4px_4px_0_#47b7d8]"><div className="flex items-center justify-between px-2 pb-3"><p className="font-serif text-xl font-semibold">小红书</p><span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#83919a]">scan / follow</span></div><img src="/manus-storage/xiaohongshu-contact_e28510fd.jpg" alt="小伍小红书联系方式二维码" className="aspect-[329/449] w-full object-cover object-top" /></div><div className="border border-[#d3d2c9] bg-[#fffdf7] p-3 shadow-[4px_4px_0_#f28f73]"><div className="flex items-center justify-between px-2 pb-3"><p className="font-serif text-xl font-semibold">抖音</p><span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#83919a]">scan / follow</span></div><img src="/manus-storage/douyin-contact_e9976e88.jpg" alt="小伍抖音联系方式二维码" className="aspect-[1279/1910] w-full object-cover object-top" /></div></div>
          </div>
        </section>
      </main>
      <footer className="border-t border-[#d9d5ca] bg-[#f8f5ee]"><div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-6 text-xs text-[#7d8894] sm:flex-row sm:items-center sm:justify-between lg:px-10"><span>小伍建站资料库 · 把复杂的建站步骤讲清楚</span><span className="font-mono">QQ 3989203373 · 小红书 / 抖音同名</span></div></footer>
      <button onClick={() => setContactOpen(true)} className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border-2 border-[#17253b] bg-[#f28f73] px-4 py-3 text-sm font-bold text-[#17253b] shadow-[4px_4px_0_#17253b] transition hover:-translate-y-0.5 hover:bg-[#ffad95]" aria-label="打开联系方式"><MessageCircle size={17} /> 联系小伍</button>
      {contactOpen && <div className="fixed inset-0 z-[60] flex items-end justify-end bg-[#17253b]/35 p-0 backdrop-blur-sm sm:p-5" onClick={() => setContactOpen(false)}><div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#d9d5ca] bg-[#fffdf7] p-6 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}><div className="flex items-start justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#47aeca]">contact desk</p><h2 className="mt-2 font-serif text-3xl font-semibold">找到小伍</h2></div><button onClick={() => setContactOpen(false)} className="rounded-full border border-[#cfd0c8] p-2 transition hover:bg-[#f1eee5]" aria-label="关闭联系方式"><X size={18} /></button></div><div className="mt-5 flex items-center justify-between rounded-2xl bg-[#e9f3f1] p-4"><div><p className="text-xs text-[#718984]">QQ 直接沟通</p><p className="mt-1 font-mono text-xl font-bold">3989203373</p></div><button onClick={copyQQ} className="inline-flex items-center gap-2 rounded-full bg-[#17253b] px-3 py-2 text-xs font-semibold text-[#fffdf7]"><Copy size={14} /> 复制</button></div><div className="mt-6 grid grid-cols-2 gap-3"><div className="border border-[#d9d5ca] bg-[#f1eee5] p-2"><img src="/manus-storage/xiaohongshu-contact_e28510fd.jpg" alt="小红书二维码" className="aspect-[329/449] w-full object-cover object-top" /><p className="py-2 text-center text-xs font-semibold">小红书</p></div><div className="border border-[#d9d5ca] bg-[#f1eee5] p-2"><img src="/manus-storage/douyin-contact_e9976e88.jpg" alt="抖音二维码" className="aspect-[1279/1910] w-full object-cover object-top" /><p className="py-2 text-center text-xs font-semibold">抖音</p></div></div><p className="mt-5 text-xs leading-6 text-[#7d8894]">如果你想开始网站搭建陪跑，发送“产品类型 + 目标市场 + 当前完成到哪一步”，我会先帮你判断应该从准备、搭建、上线还是排错开始。</p></div></div>}
      {selected && <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#17253b]/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={() => setSelected(null)}><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#d9d5ca] bg-[#fffdf7] p-6 shadow-2xl sm:rounded-3xl sm:p-9" onClick={(e) => e.stopPropagation()}><div className="flex items-start justify-between"><div><span className="font-mono text-xs font-bold tracking-[0.18em] text-[#47aeca]">{selected.id} / {selected.type}</span><h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.03em]">{selected.title}</h2></div><button onClick={() => setSelected(null)} className="rounded-full border border-[#cfd0c8] p-2 transition hover:bg-[#f1eee5]" aria-label="关闭"><X size={18} /></button></div><div className="mt-7 rounded-2xl bg-[#e9f3f1] p-5"><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5d8388]">资料摘要</p><p className="mt-3 text-base leading-8 text-[#31465a]">{selected.content}</p></div><p className="mt-6 text-sm leading-7 text-[#687486]">这份资料适合“{selected.stage}”阶段。如果你希望有人一起把判断落到网站配置上，可以继续了解网站搭建陪跑。</p><div className="mt-7 flex flex-wrap gap-3"><a href={downloadUrlsPdf[selected.id]} download={`小伍建站资料-${selected.id}.pdf`} className="inline-flex items-center gap-2 rounded-full bg-[#f28f73] px-4 py-2.5 text-sm font-semibold text-[#17253b] transition hover:bg-[#ffad95]"><ArrowDownRight size={15} /> 下载 PDF</a><a href={downloadUrlsTxt[selected.id]} download={`小伍建站资料-${selected.id}.txt`} className="inline-flex items-center gap-2 rounded-full border border-[#cfd0c8] px-4 py-2.5 text-sm font-semibold transition hover:border-[#47aeca]"><ArrowDownRight size={15} /> 下载 TXT</a><button onClick={() => copyResource(selected)} className="inline-flex items-center gap-2 rounded-full bg-[#17253b] px-4 py-2.5 text-sm font-semibold text-[#fffdf7] transition hover:bg-[#29445d]"><Copy size={15} /> 复制资料摘要</button><a href="#accompany" onClick={() => setSelected(null)} className="inline-flex items-center gap-2 rounded-full border border-[#cfd0c8] px-4 py-2.5 text-sm font-semibold transition hover:border-[#47aeca]">了解陪跑 <ChevronRight size={15} /></a></div></div></div>}
    </div>
  );
}

function ResourceCard({ item, index, onOpen, onCopy }: { item: typeof resources[number]; index: number; onOpen: () => void; onCopy: () => void }) {
  const styles = { cyan: "bg-[#dff4f5]", coral: "bg-[#fff0ea]", navy: "bg-[#e7e9f1]", yellow: "bg-[#fff7d6]" } as const;
  return <article className={`group relative flex min-h-[285px] flex-col border border-[#d3d2c9] bg-[#fffdf7] p-5 transition duration-200 hover:-translate-y-1 hover:border-[#17253b] hover:shadow-[6px_6px_0_#47aeca] ${index === 0 ? "sm:col-span-2 xl:col-span-4 xl:min-h-[320px]" : "sm:col-span-1 xl:col-span-2"}`} style={{ animationDelay: `${index * 45}ms` }}><div className="flex items-start justify-between"><span className="font-mono text-xs font-bold text-[#78909b]">{item.id}</span><div className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[item.accent as keyof typeof styles]}`}>{item.category}</span>{hotResources.has(item.id) && <span className="rounded-full bg-[#f28f73] px-2.5 py-1 text-[10px] font-bold text-[#17253b]">火爆</span>}</div></div><div className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7c9ba3]"><span className="h-px w-6 bg-[#47b7d8]" />{item.stage}<span className="ml-auto font-mono tracking-normal text-[#a1a9a8]">next / step</span></div><div className="mt-7 flex items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f0eee6] text-[#17253b]"><BookOpen size={21} strokeWidth={1.7} /></div><div><h3 className="font-serif text-2xl font-semibold leading-tight tracking-[-0.025em]">{item.title}</h3><p className="mt-3 text-sm leading-6 text-[#687486]">{item.description}</p></div></div><div className="mt-auto flex items-end justify-between gap-3 pt-7"><div className="flex flex-wrap gap-1.5">{item.tags.map((tag) => <span key={tag} className="font-mono text-[10px] text-[#7d8894]">#{tag}</span>)}</div><div className="flex shrink-0 gap-2"><a href={downloadUrlsPdf[item.id]} download={`小伍建站资料-${item.id}.pdf`} onClick={(event) => event.stopPropagation()} className="rounded-full border border-[#d3d2c9] p-2 font-mono text-[9px] font-bold transition hover:border-[#47aeca]" aria-label={`下载${item.title} PDF`}>PDF</a><a href={downloadUrlsTxt[item.id]} download={`小伍建站资料-${item.id}.txt`} onClick={(event) => event.stopPropagation()} className="rounded-full border border-[#d3d2c9] p-2 font-mono text-[9px] font-bold transition hover:border-[#47aeca]" aria-label={`下载${item.title} TXT`}>TXT</a><button onClick={onOpen} className="inline-flex items-center gap-1 rounded-full bg-[#17253b] px-3 py-2 text-xs font-semibold text-[#fffdf7] transition hover:bg-[#47aeca] hover:text-[#10283a]">查看 <ArrowUpRight size={14} /></button></div></div></article>;
}
