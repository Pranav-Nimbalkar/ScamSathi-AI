
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ShieldCheck, ShieldAlert, Activity, Search, History, AlertTriangle, Link2, LockKeyhole,
  CheckCircle2, ScanSearch,
  MessageSquareText, TrendingUp, RefreshCw
} from "lucide-react";

const API = "http://127.0.0.1:8000";

export default function App() {
  const [page, setPage] = useState("analyzer");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [historyRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/api/history`),
        axios.get(`${API}/api/analytics`)
      ]);
      setHistory(historyRes.data);
      setAnalytics(analyticsRes.data);
    } catch {
      setError("Unable to connect to the backend.");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function analyzeMessage(e) {
    e.preventDefault();

    if (!message.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(`${API}/api/analyze`, {
        message: message.trim()
      });

      setResult(response.data);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Analysis failed. Check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  const examples = [
    "Your bank account will be blocked today. Update your KYC immediately using this link http://fake-bank.example",
    "Congratulations! You have won a free prize. Claim your reward now.",
    "Your order has been shipped and will arrive tomorrow."
  ];

  const riskColor = result?.risk_level === "High"
    ? "text-red-400"
    : result?.risk_level === "Medium"
    ? "text-amber-400"
    : "text-emerald-400";

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-white/10 bg-[#0c1423] p-6 lg:block">
        <div className="mb-12 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
            <ShieldCheck size={27} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">ScamSathi</h1>
            <p className="text-xs text-slate-500">AI Protection Platform</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        {[
          { id: "analyzer", label: "Message Analyzer", icon: ScanSearch },
          { id: "history", label: "Scan History", icon: History },
          { id: "analytics", label: "Analytics", icon: Activity }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
              page === item.id
                ? "bg-emerald-400/10 text-emerald-300"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}

        <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-emerald-400/10 bg-emerald-400/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-emerald-300">
            <LockKeyhole size={16} />
            <span className="text-xs font-semibold">Privacy First</span>
          </div>
          <p className="text-xs leading-5 text-slate-500">
            Analyze suspicious messages before clicking links or sharing sensitive information.
          </p>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-64">
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-5 lg:px-10">
          <div>
            <p className="text-xs text-slate-500">SCAMSATHI AI / WORKSPACE</p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              {page === "analyzer" ? "Message Analyzer" :
               page === "history" ? "Scan History" : "Analytics Overview"}
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-xs text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            AI Engine Ready
          </div>
        </header>

        <div className="mx-auto max-w-6xl p-6 lg:p-10">
          {error && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {page === "analyzer" && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Stay one step ahead of scams.</h1>
                <p className="mt-2 text-sm text-slate-400">
                  Analyze suspicious SMS, WhatsApp messages and payment requests using AI.
                </p>
              </div>

              <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                <section className="rounded-2xl border border-white/10 bg-[#0c1423] p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-blue-400/10 p-3 text-blue-300">
                      <MessageSquareText />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Analyze a message</h3>
                      <p className="text-xs text-slate-500">Paste the message you received</p>
                    </div>
                  </div>

                  <form onSubmit={analyzeMessage}>
                    <textarea
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      placeholder="Paste an SMS, WhatsApp message or suspicious payment request..."
                      maxLength={10000}
                      className="h-52 w-full resize-none rounded-xl border border-white/10 bg-[#080d18] p-4 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-emerald-400/50"
                    />

                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                      <span>Keep personal details and OTPs out of test messages.</span>
                      <span>{message.length}/10000</span>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !message.trim()}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3.5 font-semibold text-[#08110e] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? <RefreshCw className="animate-spin" size={18} /> : <Search size={18} />}
                      {loading ? "Analyzing Message..." : "Analyze Message"}
                    </button>
                  </form>

                  <div className="mt-6">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Try sample messages
                    </p>
                    <div className="space-y-2">
                      {examples.map((example, index) => (
                        <button
                          key={index}
                          onClick={() => setMessage(example)}
                          className="block w-full rounded-lg border border-white/5 bg-white/[0.02] p-3 text-left text-xs leading-5 text-slate-400 hover:border-emerald-400/20 hover:text-white"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-white/10 bg-[#0c1423] p-6">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-300">
                      <ShieldCheck />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Analysis Report</h3>
                      <p className="text-xs text-slate-500">AI-generated risk assessment</p>
                    </div>
                  </div>

                  {!result ? (
                    <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                      <div className="mb-5 rounded-full border border-white/10 bg-white/[0.03] p-6 text-slate-600">
                        <ScanSearch size={42} />
                      </div>
                      <h3 className="font-semibold text-slate-300">No analysis yet</h3>
                      <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                        Submit a message to see its risk score, scam category and detected warning signs.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="rounded-xl border border-white/10 bg-[#080d18] p-5 text-center">
                        <p className="text-xs uppercase tracking-widest text-slate-500">Risk Score</p>
                        <div className={`my-3 text-6xl font-bold ${riskColor}`}>
                          {result.risk_score}
                          <span className="text-2xl">/100</span>
                        </div>
                        <span className={`rounded-full bg-white/5 px-4 py-2 text-xs font-semibold ${riskColor}`}>
                          {result.risk_level} Risk
                        </span>
                        <p className="mt-4 text-sm font-semibold text-white">
                          {result.classification}
                        </p>
                      </div>

                      <div className="mt-5">
                        <h4 className="mb-3 text-sm font-semibold text-white">Detected categories</h4>
                        {result.categories.map(category => (
                          <div key={category} className="mb-2 rounded-lg border border-white/10 bg-white/[0.02] p-3 text-sm text-slate-300">
                            {category}
                          </div>
                        ))}
                      </div>

                      <div className="mt-5">
                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                          <AlertTriangle size={16} className="text-amber-400" />
                          Detected warning signs
                        </h4>
                        <div className="space-y-2">
                          {result.red_flags.map((flag, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs text-amber-300">
                              <AlertTriangle size={14} />
                              {flag}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 rounded-xl border border-emerald-400/10 bg-emerald-400/5 p-4">
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-300">
                          <ShieldCheck size={16} />
                          Recommended action
                        </h4>
                        <p className="text-xs leading-6 text-slate-300">
                          {result.recommendation}
                        </p>
                      </div>

                      <p className="mt-4 text-xs text-slate-500">
                        ML spam score: {result.ml_spam_probability}% · ML-derived risk score, not a calibrated fraud probability.
                      </p>
                    </div>
                  )}
                </section>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                  { icon: ShieldAlert, title: "Scam Detection", description: "Identify suspicious messages and payment requests." },
                  { icon: Link2, title: "Link Awareness", description: "Flag messages containing web links." },
                  { icon: CheckCircle2, title: "Actionable Advice", description: "Get practical recommendations before responding." }
                ].map(item => (
                  <div key={item.title} className="rounded-xl border border-white/10 bg-[#0c1423] p-5">
                    <item.icon className="mb-4 text-emerald-300" size={22} />
                    <h4 className="font-semibold text-white">{item.title}</h4>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{item.description}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {page === "history" && (
            <div>
              <div className="mb-7">
                <h1 className="text-3xl font-bold text-white">Scan History</h1>
                <p className="mt-2 text-sm text-slate-400">Previously analyzed messages.</p>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0c1423]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 text-xs text-slate-500">
                    <tr>
                      <th className="p-5">Message</th>
                      <th className="p-5">Classification</th>
                      <th className="p-5">Risk</th>
                      <th className="p-5">Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map(item => (
                      <tr key={item.id} className="border-b border-white/5">
                        <td className="max-w-xs truncate p-5 text-slate-300">{item.message}</td>
                        <td className="p-5">{item.classification}</td>
                        <td className="p-5">{item.risk_score}/100</td>
                        <td className="p-5 text-slate-400">{item.category}</td>
                      </tr>
                    ))}
                    {history.length === 0 && (
                      <tr><td colSpan="4" className="p-10 text-center text-slate-500">No scans recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === "analytics" && (
            <div>
              <div className="mb-7">
                <h1 className="text-3xl font-bold text-white">Analytics Overview</h1>
                <p className="mt-2 text-sm text-slate-400">Summary of messages analyzed by ScamSathi AI.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Total Scans", value: analytics?.total_scans ?? 0, icon: Search },
                  { label: "Suspicious Messages", value: analytics?.suspicious_messages ?? 0, icon: ShieldAlert },
                  { label: "High Risk Messages", value: analytics?.high_risk_messages ?? 0, icon: AlertTriangle },
                  { label: "Average Risk Score", value: analytics?.average_risk_score ?? 0, icon: TrendingUp }
                ].map(item => (
                  <div key={item.label} className="rounded-xl border border-white/10 bg-[#0c1423] p-5">
                    <item.icon className="mb-4 text-emerald-300" />
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <h3 className="mt-2 text-3xl font-bold text-white">{item.value}</h3>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-xl border border-white/10 bg-[#0c1423] p-6">
                <h3 className="font-semibold text-white">Detection engine</h3>
                <p className="mt-2 text-sm text-slate-400">
                  TF-IDF + Logistic Regression + Indian-specific rule-based risk indicators.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
