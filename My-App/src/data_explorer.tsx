import React, { useState, useEffect, useRef } from 'react';
import { 
  Database, FileText, Code, Settings, Play, Plus, Trash2, Search, 
  ChevronRight, ChevronDown, Table, BarChart2, Cpu, Check, ArrowUpDown, 
  Sparkles, Upload, MessageSquare, Send, Filter, Layers, HelpCircle,
  Clock, ShieldCheck, Download, Copy, RefreshCw, Terminal, CheckCircle2,
  AlertCircle, Server, User, CornerDownRight, PieChart, FileUp, Star
} from 'lucide-react';

// --- MOCK DATABASE SCHEMAS & SAVED QUERIES ---
const SCHEMAS = [
  {
    tableName: 'orders',
    rowCount: '1.2M rows',
    columns: [
      { name: 'order_id', type: 'INT', pk: true },
      { name: 'customer_name', type: 'VARCHAR' },
      { name: 'total_amount', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR' },
      { name: 'region', type: 'VARCHAR' },
      { name: 'payment_method', type: 'VARCHAR' },
      { name: 'created_at', type: 'TIMESTAMP' }
    ]
  },
  {
    tableName: 'customers',
    rowCount: '450K rows',
    columns: [
      { name: 'customer_id', type: 'INT', pk: true },
      { name: 'company_name', type: 'VARCHAR' },
      { name: 'tier', type: 'VARCHAR' },
      { name: 'country', type: 'VARCHAR' },
      { name: 'mrr', type: 'DECIMAL' }
    ]
  },
  {
    tableName: 'transactions',
    rowCount: '5.8M rows',
    columns: [
      { name: 'txn_id', type: 'INT', pk: true },
      { name: 'order_id', type: 'INT', fk: true },
      { name: 'amount', type: 'DECIMAL' },
      { name: 'gateway', type: 'VARCHAR' },
      { name: 'status', type: 'VARCHAR' }
    ]
  },
  {
    tableName: 'products',
    rowCount: '12K rows',
    columns: [
      { name: 'product_id', type: 'INT', pk: true },
      { name: 'product_name', type: 'VARCHAR' },
      { name: 'unit_price', type: 'DECIMAL' },
      { name: 'stock_quantity', type: 'INT' }
    ]
  }
];

const SAVED_QUERIES = [
  {
    id: 'sq-1',
    title: 'Top Enterprise Accounts',
    category: 'Revenue',
    starred: true,
    sql: `SELECT \n  order_id, customer_name, total_amount, status, region, payment_method, created_at \nFROM orders \nWHERE status = 'Completed' AND total_amount > 2000 \nORDER BY total_amount DESC \nLIMIT 50;`
  },
  {
    id: 'sq-2',
    title: 'Q3 Revenue by Region',
    category: 'Sales',
    starred: true,
    sql: `SELECT \n  region, \n  COUNT(order_id) AS total_orders, \n  SUM(total_amount) AS regional_revenue \nFROM orders \nWHERE created_at >= '2026-07-01' \nGROUP BY region \nORDER BY regional_revenue DESC;`
  },
  {
    id: 'sq-3',
    title: 'Churn Risk & Pending Payments',
    category: 'Finance',
    starred: false,
    sql: `SELECT \n  order_id, customer_name, total_amount, status, region \nFROM orders \nWHERE status IN ('Pending', 'Cancelled') \nORDER BY created_at DESC \nLIMIT 25;`
  }
];

// --- MOCK DATASET FOR DATA GRID & AGGREGATES ---
const INITIAL_ROWS = [
  { order_id: 10921, customer_name: 'Acme Corporation', total_amount: 14250.00, status: 'Completed', region: 'North America', payment_method: 'Wire Transfer', created_at: '2026-10-12 14:22' },
  { order_id: 10922, customer_name: 'Stark Industries', total_amount: 28900.50, status: 'Completed', region: 'North America', payment_method: 'Corporate Card', created_at: '2026-10-12 15:05' },
  { order_id: 10923, customer_name: 'Wayne Enterprises', total_amount: 11540.25, status: 'Pending', region: 'Europe', payment_method: 'Wire Transfer', created_at: '2026-10-13 09:11' },
  { order_id: 10924, customer_name: 'Cyberdyne Systems', total_amount: 8200.00, status: 'Completed', region: 'Asia Pacific', payment_method: 'ACH Direct', created_at: '2026-10-13 11:45' },
  { order_id: 10925, customer_name: 'Oscorp Industries', total_amount: 3750.75, status: 'Cancelled', region: 'Europe', payment_method: 'Credit Card', created_at: '2026-10-13 13:02' },
  { order_id: 10926, customer_name: 'Umbrella Corp', total_amount: 19400.00, status: 'Completed', region: 'North America', payment_method: 'Wire Transfer', created_at: '2026-10-14 08:30' },
  { order_id: 10927, customer_name: 'Massive Dynamic', total_amount: 6210.00, status: 'Pending', region: 'Latin America', payment_method: 'Corporate Card', created_at: '2026-10-14 10:15' },
  { order_id: 10928, customer_name: 'Soylent Global', total_amount: 1450.00, status: 'Completed', region: 'Asia Pacific', payment_method: 'Credit Card', created_at: '2026-10-14 11:50' },
  { order_id: 10929, customer_name: 'Aperture Science', total_amount: 22100.00, status: 'Completed', region: 'North America', payment_method: 'Wire Transfer', created_at: '2026-10-14 12:40' },
  { order_id: 10930, customer_name: 'Initech LLC', total_amount: 980.50, status: 'Cancelled', region: 'Europe', payment_method: 'Credit Card', created_at: '2026-10-14 13:10' },
];

// --- MOCK DOCUMENTS FOR DOCUMENT ANALYSIS SECTION ---
const INITIAL_DOCUMENTS = [
  {
    id: 'doc-1',
    name: 'Q3_Financial_Overview.pdf',
    size: '3.8 MB',
    updatedAt: 'Today, 2:15 PM',
    summary: 'Q3 operational revenue grew by 14.2% YoY, reaching $18.4M. Cloud infrastructure optimization reduced enterprise database latency by 38%, yielding $140K in monthly overhead savings.',
    entities: [
      { label: 'Q3 Revenue', val: '$18.4M', type: 'metric' },
      { label: 'YoY Growth', val: '+14.2%', type: 'metric' },
      { label: 'Infra Savings', val: '$140K/mo', type: 'metric' },
      { label: 'Region', val: 'Global / NA & EU', type: 'location' },
      { label: 'Compliance', val: 'SOC2 Type II', type: 'security' }
    ]
  },
  {
    id: 'doc-2',
    name: 'Product_Roadmap_2026.docx',
    size: '1.9 MB',
    updatedAt: 'Yesterday',
    summary: 'Outlines key engineering milestones for 2026: Migration to multi-region distributed SQL engines, introduction of Semantic AI Document Indexing, and zero-trust query guardrails.',
    entities: [
      { label: 'Core Target', val: 'Distributed SQL', type: 'feature' },
      { label: 'AI Module', val: 'Semantic Indexer', type: 'feature' },
      { label: 'Security', val: 'Zero-Trust RBAC', type: 'security' },
      { label: 'Target Launch', val: 'Q4 2026', type: 'date' }
    ]
  },
  {
    id: 'doc-3',
    name: 'Customer_Feedback_Q2.csv',
    size: '840 KB',
    updatedAt: 'Oct 10, 2026',
    summary: 'Aggregated CSAT score of 4.8/5.0 across 1,200 enterprise responses. High praise for Visual Query Builder and automated SQL query execution plan visualizations.',
    entities: [
      { label: 'CSAT Score', val: '4.8 / 5.0', type: 'metric' },
      { label: 'Sample Size', val: '1,200 Accounts', type: 'meta' },
      { label: 'Top Feature', val: 'Query Plan Visualizer', type: 'feature' }
    ]
  },
  {
    id: 'doc-4',
    name: 'Security_Audit_Report.pdf',
    size: '5.2 MB',
    updatedAt: 'Oct 05, 2026',
    summary: 'Penetration testing conducted by CyberGuard Ops confirmed 100% compliance with GDPR and HIPAA data encryption standard protocols with zero high-severity vulnerabilities.',
    entities: [
      { label: 'Audit Status', val: 'PASSED', type: 'status' },
      { label: 'Auditor', val: 'CyberGuard Ops', type: 'vendor' },
      { label: 'Standards', val: 'GDPR & HIPAA', type: 'security' }
    ]
  }
];

export default function DataExplorerApp() {
  // Navigation State
  const [primaryNav, setPrimaryNav] = useState('sql'); // 'sql' | 'docs'
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // SQL Explorer State
  const [sqlMode, setSqlMode] = useState('editor'); // 'editor' | 'builder'
  const [rawSql, setRawSql] = useState(SAVED_QUERIES[0].sql);
  const [queryTitle, setQueryTitle] = useState(SAVED_QUERIES[0].title);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionTime, setExecutionTime] = useState(14);
  const [lastExecutedAt, setLastExecutedAt] = useState('15:12:04');
  const [activeResultTab, setActiveResultTab] = useState('data'); // 'data' | 'summary' | 'plan'
  const [resultsFilter, setResultsFilter] = useState('');
  const [sortColumn, setSortColumn] = useState('total_amount');
  const [sortDir, setSortDir] = useState('desc');

  // Visual Query Builder State
  const [builderTable, setBuilderTable] = useState('orders');
  const [builderCols, setBuilderCols] = useState(['order_id', 'customer_name', 'total_amount', 'status', 'region']);
  const [builderJoin, setBuilderJoin] = useState('customers');
  const [enableJoin, setEnableJoin] = useState(false);
  const [builderWhereField, setBuilderWhereField] = useState('status');
  const [builderWhereVal, setBuilderWhereVal] = useState('Completed');
  const [builderGroupBy, setBuilderGroupBy] = useState('region');
  const [builderLimit, setBuilderLimit] = useState(50);

  // Document Analysis State
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [selectedDoc, setSelectedDoc] = useState(INITIAL_DOCUMENTS[0]);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: `Hello Jane! I have thoroughly parsed "${INITIAL_DOCUMENTS[0].name}". Ask me anything regarding its key metrics, compliance notes, or executive summaries.` }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatBottomRef = useRef(null);

  // Schema Accordion State
  const [expandedTable, setExpandedTable] = useState('orders');

  // Update Visual Builder SQL Output
  useEffect(() => {
    if (sqlMode === 'builder') {
      const selectedColumnsStr = builderCols.length > 0 ? builderCols.join(', ') : '*';
      let compiled = `SELECT \n  ${selectedColumnsStr}\nFROM ${builderTable}`;
      
      if (enableJoin && builderJoin) {
        compiled += `\nJOIN ${builderJoin} ON ${builderTable}.customer_id = ${builderJoin}.customer_id`;
      }
      if (builderWhereField && builderWhereVal) {
        compiled += `\nWHERE ${builderWhereField} = '${builderWhereVal}'`;
      }
      if (builderGroupBy) {
        compiled += `\nGROUP BY ${builderGroupBy}`;
      }
      compiled += `\nLIMIT ${builderLimit};`;

      setRawSql(compiled);
    }
  }, [sqlMode, builderTable, builderCols, enableJoin, builderJoin, builderWhereField, builderWhereVal, builderGroupBy, builderLimit]);

  // Execute Query Handler
  const handleRunQuery = () => {
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      setExecutionTime(Math.floor(Math.random() * 12) + 8);
      const now = new Date();
      setLastExecutedAt(now.toTimeString().split(' ')[0]);
    }, 450);
  };

  // Chat Message Handler
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      let reply = `In "${selectedDoc.name}", this topic is covered under Section 3. Key findings highlight operational stability and strong growth trajectories.`;
      
      const lower = userText.toLowerCase();
      if (lower.includes('revenue') || lower.includes('growth') || lower.includes('q3')) {
        reply = `According to ${selectedDoc.name}, Q3 revenue reached $18.4M, marking a +14.2% YoY growth rate with cloud optimization delivering $140K in monthly overhead reduction.`;
      } else if (lower.includes('security') || lower.includes('audit') || lower.includes('compliance')) {
        reply = `${selectedDoc.name} confirms complete compliance under SOC2 Type II and GDPR protocols with continuous automated vulnerability scanning.`;
      } else if (lower.includes('csat') || lower.includes('feedback') || lower.includes('customer')) {
        reply = `Customer feedback indicates a 4.8/5.0 CSAT rating across 1,200 accounts, with high satisfaction regarding visual execution planning tools.`;
      }

      setChatMessages((prev) => [...prev, { sender: 'bot', text: reply }]);
    }, 750);
  };

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // Sort Data Grid Rows
  const sortedRows = [...INITIAL_ROWS].filter((row) => {
    if (!resultsFilter) return true;
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(resultsFilter.toLowerCase())
    );
  }).sort((a, b) => {
    let valA = a[sortColumn];
    let valB = b[sortColumn];
    if (typeof valA === 'string') {
      return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortDir === 'asc' ? valA - valB : valB - valA;
  });

  const handleSort = (colKey) => {
    if (sortColumn === colKey) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(colKey);
      setSortDir('asc');
    }
  };

  // Compute Aggregates for Summary Tab
  const totalRecordCount = sortedRows.length;
  const totalAmountSum = sortedRows.reduce((acc, row) => acc + row.total_amount, 0);
  const avgOrderValue = totalRecordCount ? totalAmountSum / totalRecordCount : 0;
  const minOrderValue = totalRecordCount ? Math.min(...sortedRows.map(r => r.total_amount)) : 0;
  const maxOrderValue = totalRecordCount ? Math.max(...sortedRows.map(r => r.total_amount)) : 0;

  // Status Groupings
  const statusGroups = sortedRows.reduce((acc, row) => {
    acc[row.status] = (acc[row.status] || 0) + row.total_amount;
    return acc;
  }, {});

  // Region Groupings
  const regionGroups = sortedRows.reduce((acc, row) => {
    acc[row.region] = (acc[row.region] || 0) + row.total_amount;
    return acc;
  }, {});

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans select-none">
      
      {/* ================= GLOBAL LEFT SIDEBAR ================= */}
      <aside className={`${sidebarOpen ? 'w-72' : 'w-16'} transition-all duration-300 flex flex-col border-r border-slate-800 bg-slate-900/90 z-20`}>
        
        {/* Logo & Header */}
        <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          {sidebarOpen ? (
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-600/30">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-sm tracking-wide bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                  DataStudio Pro
                </h1>
                <p className="text-[10px] font-mono text-slate-400">v2.6 Enterprise</p>
              </div>
            </div>
          ) : (
            <div className="mx-auto p-2 bg-indigo-600 rounded-lg text-white">
              <Database className="w-5 h-5" />
            </div>
          )}
          
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Navigation Switches */}
        <div className="p-3 border-b border-slate-800 space-y-1">
          <button
            onClick={() => setPrimaryNav('sql')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              primaryNav === 'sql'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Code className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span className="truncate">SQL Query Explorer</span>}
          </button>

          <button
            onClick={() => setPrimaryNav('docs')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              primaryNav === 'docs'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span className="truncate">Document Analysis & AI</span>}
          </button>
        </div>

        {/* Contextual Drawer Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          {sidebarOpen && (
            <>
              {primaryNav === 'sql' ? (
                <>
                  {/* Saved Templates */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
                      <span>Saved Query Templates</span>
                      <Star className="w-3 h-3 text-amber-400" />
                    </div>
                    <div className="space-y-1">
                      {SAVED_QUERIES.map((sq) => (
                        <button
                          key={sq.id}
                          onClick={() => {
                            setRawSql(sq.sql);
                            setQueryTitle(sq.title);
                            setSqlMode('editor');
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between group ${
                            queryTitle === sq.title && sqlMode === 'editor'
                              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-medium'
                              : 'text-slate-300 hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <Terminal className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <span className="truncate">{sq.title}</span>
                          </div>
                          {sq.starred && <Star className="w-3 h-3 text-amber-400 fill-amber-400/20 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Schema Browser */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
                      <span>Database Schemas</span>
                      <Database className="w-3 h-3 text-cyan-400" />
                    </div>
                    <div className="space-y-1">
                      {SCHEMAS.map((sch) => {
                        const isExpanded = expandedTable === sch.tableName;
                        return (
                          <div key={sch.tableName} className="rounded-lg border border-slate-800/80 bg-slate-950/40 overflow-hidden">
                            <button
                              onClick={() => setExpandedTable(isExpanded ? '' : sch.tableName)}
                              className="w-full px-3 py-2 text-xs flex items-center justify-between text-slate-300 hover:bg-slate-800/50"
                            >
                              <div className="flex items-center space-x-2 font-mono font-medium">
                                <Table className="w-3.5 h-3.5 text-indigo-400" />
                                <span>{sch.tableName}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <span className="text-[10px] text-slate-500 font-mono">{sch.rowCount}</span>
                                {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                              </div>
                            </button>

                            {isExpanded && (
                              <div className="px-3 py-2 border-t border-slate-800/60 bg-slate-900/60 space-y-1 font-mono text-[11px]">
                                {sch.columns.map((col) => (
                                  <div key={col.name} className="flex items-center justify-between text-slate-400 py-0.5">
                                    <div className="flex items-center space-x-1.5">
                                      <span className="text-slate-300">{col.name}</span>
                                      {col.pk && <span className="px-1 bg-amber-500/20 text-amber-300 rounded text-[9px]">PK</span>}
                                      {col.fk && <span className="px-1 bg-indigo-500/20 text-indigo-300 rounded text-[9px]">FK</span>}
                                    </div>
                                    <span className="text-slate-500 text-[10px]">{col.type}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                /* Documents Drawer List */
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
                    <span>Indexed Knowledge Base</span>
                    <FileUp className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="space-y-1">
                    {documents.map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() => setSelectedDoc(doc)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition flex items-center justify-between ${
                          selectedDoc.id === doc.id
                            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-medium'
                            : 'text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 truncate">
                          <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                          <div className="truncate">
                            <p className="truncate font-medium">{doc.name}</p>
                            <p className="text-[10px] text-slate-500">{doc.size}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0 bg-slate-900">
          {sidebarOpen ? (
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-inner">
                JD
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-200 truncate">Jane Developer</p>
                <p className="text-[10px] text-slate-400 truncate">jane@datastudio.io</p>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs mx-auto">
              JD
            </div>
          )}
        </div>
      </aside>

      {/* ================= MAIN CONTENT WORKSPACE ================= */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        
        {/* STATUS HEADER BAR */}
        <header className="h-14 border-b border-slate-800 bg-slate-900/80 px-6 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-2 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Connected: prod_cluster_01</span>
            </span>

            {primaryNav === 'sql' && (
              <div className="hidden sm:flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button
                  onClick={() => setSqlMode('editor')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                    sqlMode === 'editor'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  SQL Editor
                </button>
                <button
                  onClick={() => setSqlMode('builder')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition flex items-center space-x-1 ${
                    sqlMode === 'builder'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Visual Builder</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {primaryNav === 'sql' && (
              <button
                onClick={handleRunQuery}
                disabled={isExecuting}
                className="flex items-center space-x-2 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
              >
                {isExecuting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>{isExecuting ? 'Executing...' : 'Run Query'}</span>
                <span className="text-[10px] bg-black/20 px-1.5 py-0.5 rounded font-mono">⌘+Enter</span>
              </button>
            )}
          </div>
        </header>

        {/* WORKSPACE CONTENT AREA */}
        {primaryNav === 'sql' ? (
          
          /* ================= SECTION 1: SQL EXPLORER ================= */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* TOP PANEL: SQL EDITOR OR VISUAL BUILDER */}
            <div className="h-2/5 border-b border-slate-800 bg-slate-900/30 flex flex-col relative shrink-0 overflow-hidden">
              {sqlMode === 'editor' ? (
                <div className="flex-1 p-4 font-mono text-xs overflow-auto flex">
                  {/* Line Numbers */}
                  <div className="w-8 select-none text-slate-600 text-right pr-3 space-y-1">
                    {rawSql.split('\n').map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  {/* Textarea */}
                  <textarea
                    value={rawSql}
                    onChange={(e) => setRawSql(e.target.value)}
                    spellCheck="false"
                    className="flex-1 bg-transparent text-indigo-100 resize-none focus:outline-none leading-relaxed tracking-wide font-mono"
                  />
                </div>
              ) : (
                /* VISUAL QUERY BUILDER PANELS */
                <div className="flex-1 p-5 overflow-y-auto space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center space-x-1.5">
                      <Layers className="w-4 h-4" />
                      <span>Visual Query Constructor</span>
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">Generates real-time SQL statements</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                    {/* Primary Table */}
                    <div className="space-y-1.5">
                      <label className="text-slate-400 font-medium">Target Table (FROM)</label>
                      <select
                        value={builderTable}
                        onChange={(e) => setBuilderTable(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                      >
                        {SCHEMAS.map(s => <option key={s.tableName} value={s.tableName}>{s.tableName}</option>)}
                      </select>
                    </div>

                    {/* JOIN Option */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-slate-400 font-medium">Join Table</label>
                        <input
                          type="checkbox"
                          checked={enableJoin}
                          onChange={(e) => setEnableJoin(e.target.checked)}
                          className="rounded bg-slate-900 border-slate-800 text-indigo-600 focus:ring-0"
                        />
                      </div>
                      <select
                        disabled={!enableJoin}
                        value={builderJoin}
                        onChange={(e) => setBuilderJoin(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-40 font-mono"
                      >
                        {SCHEMAS.filter(s => s.tableName !== builderTable).map(s => (
                          <option key={s.tableName} value={s.tableName}>{s.tableName}</option>
                        ))}
                      </select>
                    </div>

                    {/* Filter WHERE */}
                    <div className="space-y-1.5">
                      <label className="text-slate-400 font-medium">Filter (WHERE)</label>
                      <div className="flex space-x-2">
                        <select
                          value={builderWhereField}
                          onChange={(e) => setBuilderWhereField(e.target.value)}
                          className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg px-2 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                        >
                          <option value="status">status</option>
                          <option value="region">region</option>
                          <option value="total_amount">total_amount</option>
                        </select>
                        <input
                          type="text"
                          value={builderWhereVal}
                          onChange={(e) => setBuilderWhereVal(e.target.value)}
                          className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg px-2 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Limit */}
                    <div className="space-y-1.5">
                      <label className="text-slate-400 font-medium">Row Limit</label>
                      <input
                        type="number"
                        value={builderLimit}
                        onChange={(e) => setBuilderLimit(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* Column Multi-Selector Chips */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-medium">Select Output Columns:</label>
                    <div className="flex flex-wrap gap-2">
                      {['order_id', 'customer_name', 'total_amount', 'status', 'region', 'payment_method', 'created_at'].map((col) => {
                        const isSelected = builderCols.includes(col);
                        return (
                          <button
                            key={col}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                if (builderCols.length > 1) setBuilderCols(builderCols.filter(c => c !== col));
                              } else {
                                setBuilderCols([...builderCols, col]);
                              }
                            }}
                            className={`px-2.5 py-1 rounded-md text-xs font-mono transition border ${
                              isSelected
                                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
                                : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {col}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* BOTTOM PANEL: RESULTS & ANALYTICS (3 DETAILED TABS) */}
            <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
              
              {/* Results Tab Bar Header */}
              <div className="flex items-center justify-between border-b border-slate-800 px-6 bg-slate-900/40 shrink-0">
                <div className="flex space-x-6">
                  <button
                    onClick={() => setActiveResultTab('data')}
                    className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-2 ${
                      activeResultTab === 'data'
                        ? 'border-indigo-500 text-indigo-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Table className="w-3.5 h-3.5" />
                    <span>Data Grid</span>
                    <span className="ml-1.5 text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-mono">
                      {sortedRows.length} rows
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('summary')}
                    className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-2 ${
                      activeResultTab === 'summary'
                        ? 'border-indigo-500 text-indigo-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <BarChart2 className="w-3.5 h-3.5" />
                    <span>Summary & Metrics</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('plan')}
                    className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-2 ${
                      activeResultTab === 'plan'
                        ? 'border-indigo-500 text-indigo-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Execution Plan</span>
                  </button>
                </div>

                {/* Filter and Controls */}
                <div className="flex items-center space-x-3 py-2">
                  {activeResultTab === 'data' && (
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Filter dataset..."
                        value={resultsFilter}
                        onChange={(e) => setResultsFilter(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-44 font-mono"
                      />
                    </div>
                  )}
                  <button className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs transition">
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* TAB CONTENT AREA */}
              <div className="flex-1 overflow-auto p-6">
                
                {/* TAB 1: DATA GRID */}
                {activeResultTab === 'data' && (
                  <div className="border border-slate-800 rounded-xl overflow-hidden shadow-2xl bg-slate-900/40">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse font-mono text-xs">
                        <thead>
                          <tr className="bg-slate-900 border-b border-slate-800 text-slate-400">
                            <th className="py-3 px-4 w-10 text-center font-semibold text-slate-600">#</th>
                            <th onClick={() => handleSort('order_id')} className="py-3 px-4 cursor-pointer hover:bg-slate-800/80 transition text-indigo-300 font-semibold">
                              <div className="flex items-center space-x-1">
                                <span>order_id</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th onClick={() => handleSort('customer_name')} className="py-3 px-4 cursor-pointer hover:bg-slate-800/80 transition text-slate-200 font-semibold">
                              <div className="flex items-center space-x-1">
                                <span>customer_name</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th onClick={() => handleSort('total_amount')} className="py-3 px-4 cursor-pointer hover:bg-slate-800/80 transition text-emerald-400 font-semibold">
                              <div className="flex items-center space-x-1">
                                <span>total_amount</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th onClick={() => handleSort('status')} className="py-3 px-4 cursor-pointer hover:bg-slate-800/80 transition text-slate-200 font-semibold">
                              <div className="flex items-center space-x-1">
                                <span>status</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th onClick={() => handleSort('region')} className="py-3 px-4 cursor-pointer hover:bg-slate-800/80 transition text-slate-200 font-semibold">
                              <div className="flex items-center space-x-1">
                                <span>region</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th className="py-3 px-4 text-slate-400 font-semibold">payment_method</th>
                            <th className="py-3 px-4 text-slate-400 font-semibold">created_at</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {sortedRows.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-slate-500 font-sans">
                                No matching records found for "{resultsFilter}".
                              </td>
                            </tr>
                          ) : (
                            sortedRows.map((row, idx) => (
                              <tr key={row.order_id} className="hover:bg-slate-800/40 transition">
                                <td className="py-2.5 px-4 text-slate-600 text-center font-sans">{idx + 1}</td>
                                <td className="py-2.5 px-4 text-indigo-300 font-semibold">{row.order_id}</td>
                                <td className="py-2.5 px-4 text-slate-200 font-sans">{row.customer_name}</td>
                                <td className="py-2.5 px-4 text-emerald-400 font-medium">${row.total_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                <td className="py-2.5 px-4 font-sans">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                                    row.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                    row.status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                    'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                  }`}>
                                    {row.status}
                                  </span>
                                </td>
                                <td className="py-2.5 px-4 text-slate-300 font-sans">{row.region}</td>
                                <td className="py-2.5 px-4 text-slate-400 font-sans">{row.payment_method}</td>
                                <td className="py-2.5 px-4 text-slate-500">{row.created_at}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="bg-slate-900 px-4 py-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-sans">
                      <span>Query latency: <strong className="text-emerald-400 font-mono">{executionTime}ms</strong> • Executed at {lastExecutedAt}</span>
                      <span>Showing {sortedRows.length} of {INITIAL_ROWS.length} records</span>
                    </div>
                  </div>
                )}

                {/* TAB 2: SUMMARY & AGGREGATES */}
                {activeResultTab === 'summary' && (
                  <div className="space-y-6 max-w-5xl">
                    {/* Top KPI Metric Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Record Count</p>
                        <h3 className="text-2xl font-bold font-mono text-slate-100 mt-1">{totalRecordCount}</h3>
                        <p className="text-[10px] text-slate-500 mt-1">Filtered from current query</p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Revenue Sum</p>
                        <h3 className="text-2xl font-bold font-mono text-emerald-400 mt-1">${totalAmountSum.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
                        <p className="text-[10px] text-slate-500 mt-1">Gross sum of active dataset</p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Average Order Value</p>
                        <h3 className="text-2xl font-bold font-mono text-indigo-400 mt-1">${avgOrderValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
                        <p className="text-[10px] text-slate-500 mt-1">Mean transaction value</p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Min / Max Range</p>
                        <h3 className="text-lg font-bold font-mono text-cyan-400 mt-1">
                          ${minOrderValue.toFixed(0)} - ${maxOrderValue.toFixed(0)}
                        </h3>
                        <p className="text-[10px] text-slate-500 mt-1">Order value spectrum</p>
                      </div>
                    </div>

                    {/* Breakdown Progress Bars */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Status Distribution */}
                      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                          <PieChart className="w-4 h-4 text-indigo-400" />
                          <span>Revenue Distribution by Status</span>
                        </h4>
                        <div className="space-y-3">
                          {Object.entries(statusGroups).map(([status, amt]) => {
                            const pct = totalAmountSum ? ((amt / totalAmountSum) * 100).toFixed(1) : 0;
                            return (
                              <div key={status} className="space-y-1">
                                <div className="flex justify-between text-xs font-sans">
                                  <span className="text-slate-300">{status}</span>
                                  <span className="font-mono text-slate-400">${amt.toLocaleString()} ({pct}%)</span>
                                </div>
                                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      status === 'Completed' ? 'bg-emerald-500' :
                                      status === 'Pending' ? 'bg-amber-500' : 'bg-rose-500'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Regional Distribution */}
                      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                          <BarChart2 className="w-4 h-4 text-cyan-400" />
                          <span>Revenue Distribution by Region</span>
                        </h4>
                        <div className="space-y-3">
                          {Object.entries(regionGroups).map(([reg, amt]) => {
                            const pct = totalAmountSum ? ((amt / totalAmountSum) * 100).toFixed(1) : 0;
                            return (
                              <div key={reg} className="space-y-1">
                                <div className="flex justify-between text-xs font-sans">
                                  <span className="text-slate-300">{reg}</span>
                                  <span className="font-mono text-slate-400">${amt.toLocaleString()} ({pct}%)</span>
                                </div>
                                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* TAB 3: EXECUTION PLAN */}
                {activeResultTab === 'plan' && (
                  <div className="max-w-4xl space-y-4 font-mono text-xs">
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-slate-300">
                      <div className="text-indigo-400 font-semibold text-sm font-sans flex items-center justify-between border-b border-slate-800 pb-2">
                        <span>PostgreSQL Visual Query Execution Plan</span>
                        <span className="text-xs font-normal text-slate-500">Planning time: 0.18ms</span>
                      </div>

                      {/* Operator Nodes */}
                      <div className="space-y-3 pt-2">
                        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
                          <div className="flex items-center justify-between text-indigo-300 font-bold">
                            <span>Limit (cost=12.10..12.25 rows=50 width=64)</span>
                            <span className="text-emerald-400 text-[11px]">0.92ms</span>
                          </div>
                          <p className="text-[11px] text-slate-500 font-sans">Slice top 50 records sorted by total_amount descending.</p>
                        </div>

                        <div className="pl-6 border-l-2 border-indigo-500 space-y-3 ml-3">
                          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
                            <div className="flex items-center justify-between text-cyan-300 font-bold">
                              <span>Sort (sort key: orders.total_amount DESC)</span>
                              <span className="text-emerald-400 text-[11px]">0.84ms</span>
                            </div>
                            <p className="text-[11px] text-slate-500 font-sans">Sort Method: quicksort | Memory: 28kB</p>
                          </div>

                          <div className="pl-6 border-l-2 border-cyan-500 space-y-2 ml-3">
                            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
                              <div className="flex items-center justify-between text-amber-300 font-bold">
                                <span>Seq Scan on orders (filter: status = 'Completed')</span>
                                <span className="text-emerald-400 text-[11px]">0.42ms</span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-sans">Rows Removed by Filter: 1,420 | Shared Hit Blocks: 12</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>

        ) : (

          /* ================= SECTION 2: DOCUMENT ANALYSIS ================= */
          <div className="flex-1 flex overflow-hidden bg-slate-950">
            
            {/* DOCUMENT FILE SELECTOR SIDEBAR */}
            <div className="w-80 border-r border-slate-800 bg-slate-900/40 flex flex-col shrink-0">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Indexed Knowledge Base</span>
                <button className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition">
                  <Upload className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {documents.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`w-full text-left p-3 rounded-xl text-xs transition flex items-start space-x-3 border ${
                      selectedDoc.id === doc.id
                        ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-300'
                        : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div className="flex-1 overflow-hidden">
                      <p className="font-semibold text-slate-200 truncate">{doc.name}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                        <span>{doc.size}</span>
                        <span>{doc.updatedAt}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* DOCUMENT WORKSPACE */}
            <div className="flex-1 flex overflow-hidden">
              
              {/* LEFT COLUMN: SUMMARY & ENTITY TAGS */}
              <div className="w-1/2 border-r border-slate-800 p-6 overflow-y-auto space-y-6 bg-slate-900/20">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <h2 className="text-base font-bold text-slate-100">{selectedDoc.name}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Parsed via AI Engine v2.6 • {selectedDoc.size}</p>
                  </div>
                  <span className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full text-xs flex items-center space-x-1">
                    <Sparkles className="w-3 h-3" />
                    <span>AI Processed</span>
                  </span>
                </div>

                {/* AI Executive Summary Card */}
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center space-x-2">
                    <Sparkles className="w-4 h-4" />
                    <span>AI Executive Summary</span>
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{selectedDoc.summary}</p>
                </div>

                {/* Extracted Entity Tags */}
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Extracted Metadata & Key Entities
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDoc.entities.map((ent, idx) => (
                      <div key={idx} className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center space-x-2 text-xs">
                        <span className="text-slate-500 text-[10px] uppercase font-mono">{ent.label}:</span>
                        <span className="font-semibold text-indigo-300 font-mono">{ent.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: SEMANTIC Q&A CHAT */}
              <div className="w-1/2 flex flex-col bg-slate-950 overflow-hidden">
                {/* Chat Header */}
                <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-semibold text-slate-200">Semantic Q&A Document Assistant</span>
                </div>

                {/* Message Log */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                        msg.sender === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30'
                      }`}>
                        {msg.sender === 'user' ? 'JD' : <Sparkles className="w-3.5 h-3.5" />}
                      </div>
                      <div className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-indigo-600 text-white rounded-tr-none'
                          : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex items-center space-x-2 text-slate-500 text-xs italic">
                      <Sparkles className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                      <span>Assistant is analyzing context...</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Chat Input */}
                <div className="p-4 border-t border-slate-800 bg-slate-900/40">
                  <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder={`Ask anything about "${selectedDoc.name}"...`}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-lg shadow-indigo-600/20"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  );
}