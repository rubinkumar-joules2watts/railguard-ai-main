import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, Sparkles, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  KPI_DATA, CLAIMS, VENDOR_STATS, CLUSTERS,
  RECOVERY_CASES, VENDOR_LOSS_DATA, COMPONENT_FAILURE_DATA,
  VENDOR_RELIABILITY_DATA, COMPONENT_MAPPING,
} from "@/data/dashboardData";

const GEMINI_KEY = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ?? "";

function getGenAIClient() {
  if (!GEMINI_KEY) return null;
  return new GoogleGenerativeAI(GEMINI_KEY);
}

const SYSTEM_CONTEXT = `You are an AI Loss Optimization Advisor for a rail equipment manufacturing company in India. You help users analyze warranty data, identify vendor risks, and suggest cost-saving strategies.

Here is the current warranty and vendor data you have access to:

**KPI Summary:**
${KPI_DATA.map(k => `- ${k.label}: ${k.value} (${k.trend})`).join("\n")}

**Active Warranty Claims:**
${CLAIMS.map(c => `- ${c.id}: ${c.component} (${c.failure}) from ${c.vendor}, Cost: ${c.cost}, Status: ${c.status}`).join("\n")}

**Vendor Performance:**
${VENDOR_STATS.map(v => `- ${v.name}: ${v.component}, Failure Rate: ${v.rate}%, Warranty Cost: ${v.cost}, Reliability: ${v.score}%`).join("\n")}

**Warranty Loss by Vendor:**
${VENDOR_LOSS_DATA.map(v => `- ${v.fullName}: ${v.display}`).join("\n")}

**Systemic Failure Clusters:**
${CLUSTERS.map(c => `- ${c.title}: Vendor: ${c.vendor}, Affected Units: ${c.units}, Impact: ${c.impact}, Severity: ${c.severity}`).join("\n")}

**Recovery Cases:**
${RECOVERY_CASES.map(r => `- ${r.id}: ${r.vendor}, ${r.claims} claims, Amount: ${r.amount}, Status: ${r.status}`).join("\n")}

**Component-Vendor Mapping:**
${COMPONENT_MAPPING.map(m => `- ${m.component} → ${m.vendor} (Health: ${m.health}%)`).join("\n")}

**Top Failure Components:**
${COMPONENT_FAILURE_DATA.map(c => `- ${c.name}: ${c.display}`).join("\n")}

When answering:
- Use Indian Rupee (₹) formatting
- Reference specific data points from above
- Provide actionable recommendations
- Be concise but thorough
- Use markdown formatting for clarity`;

const SUGGESTED_PROMPTS = [
  "Which vendor causes the highest warranty loss?",
  "How can we reduce warranty costs?",
  "Compare vendor pricing with market average.",
  "Which component is most risky?",
  "Which vendor should we renegotiate with?",
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIAdvisor() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const genAI = getGenAIClient();
      if (!genAI) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "AI Advisor isn't configured yet. Set `VITE_GEMINI_API_KEY` in your environment and restart the dev server.",
          },
        ]);
        return;
      }

      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const history = messages.map((m) => ({
        role: m.role === "user" ? "user" as const : "model" as const,
        parts: [{ text: m.content }],
      }));

      const chat = model.startChat({
        history: [
          { role: "user", parts: [{ text: "System context: " + SYSTEM_CONTEXT }] },
          { role: "model", parts: [{ text: "Understood. I'm ready to help with warranty loss optimization analysis." }] },
          ...history,
        ],
      });

      const result = await chat.sendMessage(text.trim());
      const response = result.response.text();

      setMessages((prev) => [...prev, { role: "assistant", content: response }]);
    } catch (error) {
      console.error("Gemini API error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "I'm having trouble connecting right now. Please try again in a moment." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow"
            style={{ boxShadow: "0 8px 30px hsl(221, 83%, 53%, 0.4)" }}
          >
            <MessageCircle className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="fixed bottom-6 right-6 z-50 w-[400px] h-[560px] flex flex-col rounded-lg border border-border bg-card shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-primary text-primary-foreground">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">AI Advisor</h3>
                  <p className="text-[10px] opacity-80">Loss Optimization Strategy</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded hover:bg-primary-foreground/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <h4 className="text-sm font-bold text-foreground">Welcome to AI Advisor</h4>
                    <p className="text-xs text-muted-foreground mt-1">Ask me about warranty losses, vendor performance, and cost optimization strategies.</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Suggested Questions</p>
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => sendMessage(prompt)}
                        className="w-full text-left px-3 py-2 text-xs rounded-md border border-border bg-card hover:bg-secondary hover:border-primary/30 transition-colors text-foreground"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-3 h-3 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[90%] px-3 py-2.5 rounded-lg text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-foreground"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="
                        max-w-none text-xs
                        [&_p]:my-1.5 [&_p]:leading-relaxed
                        [&_ul]:my-2 [&_ul]:pl-4 [&_ul]:space-y-0.5 [&_ul]:list-disc
                        [&_ol]:my-2 [&_ol]:pl-4 [&_ol]:space-y-0.5 [&_ol]:list-decimal
                        [&_li]:leading-relaxed
                        [&_h1]:text-sm [&_h1]:font-bold [&_h1]:mt-3 [&_h1]:mb-1.5 [&_h1]:text-foreground [&_h1]:border-b [&_h1]:border-border [&_h1]:pb-1
                        [&_h2]:text-xs [&_h2]:font-bold [&_h2]:mt-2.5 [&_h2]:mb-1 [&_h2]:text-foreground
                        [&_h3]:text-xs [&_h3]:font-semibold [&_h3]:mt-2 [&_h3]:mb-0.5 [&_h3]:text-foreground
                        [&_strong]:font-bold [&_strong]:text-foreground
                        [&_em]:italic [&_em]:text-muted-foreground
                        [&_code]:text-[10px] [&_code]:bg-background [&_code]:rounded [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-foreground
                        [&_pre]:bg-background [&_pre]:rounded [&_pre]:p-2.5 [&_pre]:overflow-x-auto [&_pre]:my-2 [&_pre]:border [&_pre]:border-border
                        [&_pre_code]:bg-transparent [&_pre_code]:p-0
                        [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-2.5 [&_blockquote]:my-2 [&_blockquote]:text-muted-foreground [&_blockquote]:italic
                        [&_hr]:border-border [&_hr]:my-3
                        [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2
                        [&_table]:w-full [&_table]:my-2 [&_table]:border-collapse [&_table]:text-[11px]
                        [&_th]:font-bold [&_th]:text-left [&_th]:pb-1.5 [&_th]:border-b [&_th]:border-border
                        [&_td]:py-1 [&_td]:pr-3 [&_td]:border-b [&_td]:border-border/50
                        [&>*:first-child]:mt-0 [&>*:last-child]:mb-0
                      ">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="w-3 h-3 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-2 items-start">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3 h-3 text-primary" />
                  </div>
                  <div className="bg-secondary px-3 py-2 rounded-lg">
                    <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border bg-card">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="flex gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about warranty losses..."
                  disabled={isLoading}
                  className="flex-1 px-3 py-2 text-xs rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="px-3 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
