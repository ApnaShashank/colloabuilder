"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight01Icon,
  PlusSignIcon,
  RouteIcon,
  Loading01Icon
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Skeleton from '@/components/ui/Skeleton';
import { toast } from 'sonner';

const PROVIDER_MODELS: Record<string, { label: string; value: string }[]> = {
  openrouter: [
    { label: "Llama 3.3 70B (Free)", value: "meta-llama/llama-3.3-70b-instruct:free" },
    { label: "Qwen 2.5 Coder 32B (Free)", value: "qwen/qwen-2.5-coder-32b-instruct:free" },
    { label: "Gemini 2.0 Flash Exp (Free)", value: "google/gemini-2.0-flash-exp:free" }
  ],
  groq: [
    { label: "Llama 3.3 70B Versatile", value: "llama-3.3-70b-versatile" },
    { label: "Mixtral 8x7B 32768", value: "mixtral-8x7b-32768" },
    { label: "Gemma 2 9B IT", value: "gemma2-9b-it" }
  ],
  tavily: [
    { label: "Tavily Search API (LLM Answer)", value: "tavily" }
  ],
  custom_provider: []
};

// --- CINEMATIC LOADER COMPONENTS ---

const TypewriterText = ({ texts }: { texts: string[] }) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex(prev => (prev + 1) % texts.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [texts]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={index}
        initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
        animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        exit={{ opacity: 0, filter: "blur(8px)", y: -10 }}
        transition={{ duration: 0.6 }}
        className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-neutral-400 uppercase tracking-widest text-center"
      >
        {texts[index]}
      </motion.div>
    </AnimatePresence>
  );
};

const CinematicLoader = () => {
  return (
    <div className="relative h-[60vh] w-full flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.02] bg-[#020202]">
       {/* Moving blurred blobs */}
       <motion.div 
         animate={{ x: [0, 150, -100, 0], y: [0, -100, 150, 0] }}
         transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
         className="absolute w-[40rem] h-[40rem] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none"
       />
       <motion.div 
         animate={{ x: [0, -150, 100, 0], y: [0, 150, -150, 0] }}
         transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
         className="absolute w-[35rem] h-[35rem] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"
       />
       
       <div className="z-10 flex flex-col items-center gap-8">
          <div className="relative w-20 h-20 flex items-center justify-center">
             <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                className="absolute inset-0 border-t-2 border-r-2 border-cyan-400/80 rounded-full"
             />
             <motion.div 
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                className="absolute inset-2 border-b-2 border-l-2 border-indigo-400/80 rounded-full"
             />
             <HugeiconsIcon icon={RouteIcon} size={28} className="text-white animate-pulse" />
          </div>
          
          <div className="h-12 flex items-center justify-center">
             <TypewriterText texts={[
               "Synthesizing Cohort Data...",
               "Analyzing Skill Prerequisites...",
               "Structuring Learning Modules...",
               "Curating Premium Resources...",
               "Finalizing Your Roadmap..."
             ]} />
          </div>
          <p className="text-[9px] font-black uppercase tracking-[0.4em] text-neutral-600 mt-2">
             Please wait while AI constructs your path
          </p>
       </div>
    </div>
  );
};

// --- RECURSIVE TOPIC NODE ---

const TopicNode = ({ 
   topic, 
   level, 
   context, 
   aiConfig 
}: { 
   topic: string, 
   level: number, 
   context: any, 
   aiConfig: any 
}) => {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [subTopics, setSubTopics] = useState<string[] | null>(null);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (expanded) {
      setExpanded(false);
      return;
    }
    setExpanded(true);
    
    if (!subTopics && !loading) {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await fetch('/api/ai/deep-dive', {
           method: "POST",
           headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
           },
           body: JSON.stringify({
             type: "sub-topics",
             parentTopic: topic,
             context,
             ...aiConfig
           })
        });
        const data = await res.json().catch(() => ({ success: false }));
        if (data.success && data.results) {
           setSubTopics(data.results);
        } else {
           toast.error("Failed to generate sub-topics");
           setExpanded(false);
        }
      } catch (e) {
         toast.error("Network error during deep dive");
         setExpanded(false);
      } finally {
        setLoading(false);
      }
    }
  };

  // Prevent absurdly deep nesting, limit to 4 levels max for UX sanity
  const canExpand = level < 4;

  return (
    <div className="w-full">
       <div 
         onClick={canExpand ? handleToggle : undefined}
         className={`p-3 bg-white/[0.015] border border-white/[0.03] rounded-lg flex items-start gap-3 transition-colors mt-1.5 ${canExpand ? 'cursor-pointer hover:bg-white/[0.04]' : ''}`}
       >
          <div className="w-6 h-6 rounded-full bg-white/[0.05] flex items-center justify-center shrink-0 mt-0.5 border border-white/[0.1]">
             {loading ? (
                <HugeiconsIcon icon={Loading01Icon} size={12} className="animate-spin text-cyan-400" />
             ) : (
                <div className={`w-1.5 h-1.5 rounded-full ${expanded ? 'bg-indigo-400' : 'bg-cyan-400'} shadow-[0_0_8px_rgba(34,211,238,0.5)]`} />
             )}
          </div>
          <div className="flex-1">
             <p className="text-sm font-semibold text-neutral-300 leading-relaxed">{topic}</p>
          </div>
       </div>
       
       <AnimatePresence>
          {expanded && (loading || subTopics) && (
             <motion.div 
               initial={{ height: 0, opacity: 0 }}
               animate={{ height: "auto", opacity: 1 }}
               exit={{ height: 0, opacity: 0 }}
               className="overflow-hidden"
             >
                <div className="pl-6 ml-3 border-l border-white/[0.1] mt-2 space-y-1.5 py-1">
                   {loading && !subTopics && (
                      <div className="text-[9px] font-black text-neutral-600 uppercase tracking-widest animate-pulse py-2">
                         Extracting deeper concepts...
                      </div>
                   )}
                   {subTopics?.map((st, idx) => (
                      <TopicNode 
                         key={idx} 
                         topic={st} 
                         level={level + 1} 
                         context={context} 
                         aiConfig={aiConfig} 
                      />
                   ))}
                </div>
             </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
};


export default function RoadmapPage() {
  const [view, setView] = useState('lobby');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [savedRoadmaps, setSavedRoadmaps] = useState<any[]>([]);
  const [activeRoadmap, setActiveRoadmap] = useState<any>(null);
  
  const [formData, setFormData] = useState({ 
    goalSelection: '', 
    currentSkillLevel: 'Absolute Beginner', 
    dailyTime: '1 hour/day',
    educationBackground: '',
    targetType: 'Internship',
    preferredLearningStyle: 'Project-based',
    targetDeadline: '3 months',
    interests: ''
  });

  const [expandedMilestones, setExpandedMilestones] = useState<Record<string, boolean>>({});

  const [aiProvider, setAiProvider] = useState("openrouter");
  const [aiModel, setAiModel] = useState("meta-llama/llama-3.3-70b-instruct:free");
  const [aiApiKey, setAiApiKey] = useState("");
  const [aiEndpoint, setAiEndpoint] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);
  const [showAiSettings, setShowAiSettings] = useState(false);

  useEffect(() => {
    async function fetchRoadmaps() {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch('/api/roadmap', {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json().catch(() => ({ success: false, roadmaps: [] }));
        if (data.success) setSavedRoadmaps(data.roadmaps);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchRoadmaps();

    if (typeof window !== "undefined") {
      const storedProvider = localStorage.getItem("aiProvider") || "openrouter";
      const storedModel = localStorage.getItem("aiModel") || "meta-llama/llama-3.3-70b-instruct:free";
      const storedApiKey = localStorage.getItem("aiApiKey") || "";
      const storedEndpoint = localStorage.getItem("aiEndpoint") || "";
      setAiProvider(storedProvider === "custom" ? "custom_provider" : storedProvider);
      setAiModel(storedModel === "meta-llama/llama-3.1-8b-instruct:free" ? "meta-llama/llama-3.3-70b-instruct:free" : storedModel);
      setAiApiKey(storedApiKey);
      setAiEndpoint(storedEndpoint);
      setHasLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (hasLoaded && typeof window !== "undefined") {
      localStorage.setItem("aiProvider", aiProvider);
      localStorage.setItem("aiModel", aiModel);
      localStorage.setItem("aiApiKey", aiApiKey);
      localStorage.setItem("aiEndpoint", aiEndpoint);
    }
  }, [aiProvider, aiModel, aiApiKey, aiEndpoint, hasLoaded]);

  useEffect(() => {
    if (activeRoadmap) {
      setExpandedMilestones({});
    }
  }, [activeRoadmap]);

  const toggleMilestone = (id: string) => {
    setExpandedMilestones(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleCreateNew = async () => {
    if (!formData.goalSelection) {
      toast.error("Target Goal/Role is required.");
      return;
    }
    setGenerating(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch('/api/roadmap/generate', {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          aiProvider,
          aiModel,
          aiApiKey,
          aiEndpoint
        })
      });
      const data = await res.json().catch(() => ({ success: false, error: "Network Error" }));
      if (data.success) {
        setSavedRoadmaps([data.roadmap, ...savedRoadmaps]);
        setActiveRoadmap(data.roadmap);
        setView('roadmap');
        toast.success("Roadmap generated successfully");
      } else {
         toast.error(data.error || "Generation failed");
      }
    } catch (e) {
      toast.error("Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <Skeleton className="h-96 rounded-xl" />;

  if (generating) {
    return <CinematicLoader />;
  }

  if (view === 'lobby') {
    return (
      <div className="space-y-8 p-1 sm:p-2">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 border-b border-white/[0.04] pb-5">
          <div className="space-y-1">
             <div className="flex items-center gap-2">
                <HugeiconsIcon icon={RouteIcon} size={14} className="text-white/60" />
                <span className="text-neutral-500 text-[8px] font-black uppercase tracking-widest">Interactive Guidance</span>
             </div>
             <h1 className="text-3xl font-black text-white uppercase tracking-tight">
                Career <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Roadmaps</span>
             </h1>
             <p className="text-neutral-500 text-xs font-semibold uppercase tracking-wider">
                Architect your technical evolution through personalized, AI-guided learning modules.
             </p>
          </div>
          <button 
            onClick={() => setView('setup')}
            className="px-5 py-2.5 bg-white text-black rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-neutral-200 transition-all flex items-center gap-2"
          >
             <HugeiconsIcon icon={PlusSignIcon} size={14} /> Create Roadmap
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {savedRoadmaps.map(r => (
             <button 
               key={r._id} 
               onClick={() => { setActiveRoadmap(r); setView('roadmap'); }}
               className="p-6 bg-[#090909] border border-white/[0.05] rounded-xl text-left group hover:border-white/20 transition-all relative overflow-hidden flex flex-col justify-between h-48 shadow-lg"
             >
                <div className="absolute -bottom-6 -right-6 opacity-[0.02] group-hover:scale-105 transition-transform text-white">
                   <HugeiconsIcon icon={RouteIcon} size={96} />
                </div>
                <div>
                   <h3 className="text-base font-bold text-white mb-2 group-hover:text-neutral-200 transition-colors line-clamp-1">{r.title}</h3>
                   <p className="text-[10px] text-neutral-500 font-semibold uppercase tracking-wider line-clamp-2">
                      {r.description}
                   </p>
                </div>
                <div className="flex items-center gap-1.5 text-[8px] font-black text-white uppercase tracking-widest pt-4 border-t border-white/[0.04]">
                   Deploy path <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
                </div>
             </button>
           ))}
        </div>
      </div>
    );
  }

  if (view === 'setup') {
    return (
      <div className="max-w-2xl mx-auto py-12 px-2">
         <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#090909] border border-white/[0.05] p-8 rounded-xl shadow-lg space-y-8"
         >
            <div className="space-y-1">
               <h2 className="text-xl font-black text-white uppercase tracking-tight">Configure Your Cohort</h2>
               <p className="text-neutral-500 text-xs font-semibold tracking-wider">Provide details to generate a highly accurate, job-ready curriculum.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">1. Target Goal / Role</label>
                  <input 
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                    placeholder="E.G. FULL STACK DEVELOPER, AI ENGINEER"
                    value={formData.goalSelection} onChange={e => setFormData({...formData, goalSelection: e.target.value})}
                  />
               </div>
               
               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">2. Current Skill Level</label>
                  <select 
                     className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                     value={formData.currentSkillLevel} onChange={e => setFormData({...formData, currentSkillLevel: e.target.value})}
                  >
                     <option value="Absolute Beginner" className="bg-[#090909]">Absolute Beginner</option>
                     <option value="Basic Knowledge" className="bg-[#090909]">Basic Knowledge</option>
                     <option value="Intermediate" className="bg-[#090909]">Intermediate</option>
                     <option value="Advanced" className="bg-[#090909]">Advanced</option>
                  </select>
               </div>

               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">3. Daily Time Availability</label>
                  <select 
                     className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                     value={formData.dailyTime} onChange={e => setFormData({...formData, dailyTime: e.target.value})}
                  >
                     <option value="30 mins/day" className="bg-[#090909]">30 mins / day</option>
                     <option value="1 hour/day" className="bg-[#090909]">1 hour / day</option>
                     <option value="3 hours/day" className="bg-[#090909]">3 hours / day</option>
                     <option value="Weekend only" className="bg-[#090909]">Weekend only</option>
                  </select>
               </div>

               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">4. Education / Background</label>
                  <input 
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                    placeholder="E.G. BTECH CS, SELF-TAUGHT, PROFESSIONAL"
                    value={formData.educationBackground} onChange={e => setFormData({...formData, educationBackground: e.target.value})}
                  />
               </div>

               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">5. Target Outcome</label>
                  <select 
                     className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                     value={formData.targetType} onChange={e => setFormData({...formData, targetType: e.target.value})}
                  >
                     <option value="Internship" className="bg-[#090909]">Internship</option>
                     <option value="Freelancing" className="bg-[#090909]">Freelancing</option>
                     <option value="Remote Job" className="bg-[#090909]">Remote Job</option>
                     <option value="Startup" className="bg-[#090909]">Startup</option>
                     <option value="FAANG" className="bg-[#090909]">FAANG / Big Tech</option>
                     <option value="Open Source" className="bg-[#090909]">Open Source Contributor</option>
                  </select>
               </div>

               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">6. Target Deadline</label>
                  <select 
                     className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                     value={formData.targetDeadline} onChange={e => setFormData({...formData, targetDeadline: e.target.value})}
                  >
                     <option value="30 Days" className="bg-[#090909]">30 Days (Crash Course)</option>
                     <option value="3 Months" className="bg-[#090909]">3 Months (Fast Track)</option>
                     <option value="6 Months" className="bg-[#090909]">6 Months (Standard Cohort)</option>
                     <option value="1 Year" className="bg-[#090909]">1 Year (Deep Mastery)</option>
                  </select>
               </div>
               
               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">7. Learning Style</label>
                  <select 
                     className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                     value={formData.preferredLearningStyle} onChange={e => setFormData({...formData, preferredLearningStyle: e.target.value})}
                  >
                     <option value="Project-based" className="bg-[#090909]">Project-based (Learning by doing)</option>
                     <option value="Theory First" className="bg-[#090909]">Theory First (Documentation heavy)</option>
                     <option value="Video Lectures" className="bg-[#090909]">Video Lectures</option>
                  </select>
               </div>

               <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest px-1">8. Specific Interests</label>
                  <input 
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                    placeholder="E.G. WEB3, GENAI, AWS, UI/UX"
                    value={formData.interests} onChange={e => setFormData({...formData, interests: e.target.value})}
                  />
               </div>
            </div>

            {/* AI Settings Accordion Toggle */}
            <div className="pt-4 border-t border-white/[0.05]">
               <button 
                  type="button"
                  onClick={() => setShowAiSettings(!showAiSettings)}
                  className="w-full flex items-center justify-between py-2 text-[9px] font-black text-neutral-500 uppercase tracking-widest hover:text-white transition-colors"
               >
                  <span>AI Engine Configuration</span>
                  <span className={`text-[12px] font-mono transform transition-transform ${showAiSettings ? 'rotate-90' : ''}`}>▶</span>
               </button>
               
               <AnimatePresence>
                  {showAiSettings && (
                     <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden space-y-4 pt-4 pb-2"
                     >
                        <div className="space-y-1.5">
                           <label className="text-[8px] font-black text-neutral-500 uppercase tracking-widest px-1">AI Provider</label>
                           <select 
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                              value={aiProvider}
                              onChange={(e) => {
                                 const val = e.target.value;
                                 setAiProvider(val);
                                 if (val === "tavily") {
                                    setAiModel("tavily");
                                 } else if (val === "custom_provider") {
                                    setAiModel("");
                                 } else {
                                    setAiModel(PROVIDER_MODELS[val]?.[0]?.value || "");
                                 }
                              }}
                           >
                              <option value="openrouter" className="bg-[#090909]">OpenRouter (Free)</option>
                              <option value="groq" className="bg-[#090909]">Groq API</option>
                              <option value="tavily" className="bg-[#090909]">Tavily AI (Search)</option>
                              <option value="custom_provider" className="bg-[#090909]">Custom API Provider</option>
                           </select>
                        </div>

                        <div className="space-y-1.5">
                           <label className="text-[8px] font-black text-neutral-500 uppercase tracking-widest px-1">
                              {aiProvider === "custom_provider" ? "Custom Model Name" : "AI Model"}
                           </label>
                           {aiProvider === "tavily" ? (
                              <div className="w-full bg-white/[0.02] border border-white/10 rounded-lg px-4 py-3 text-xs text-neutral-500">
                                 Default Tavily Search + Answer Synthesizer
                              </div>
                           ) : aiProvider === "custom_provider" ? (
                              <input 
                                 className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                                 placeholder="E.G. gpt-4o, deepseek-chat"
                                 value={aiModel}
                                 onChange={(e) => setAiModel(e.target.value)}
                              />
                           ) : (
                              <select 
                                 className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                                 value={aiModel}
                                 onChange={(e) => setAiModel(e.target.value)}
                              >
                                 {PROVIDER_MODELS[aiProvider]?.map((m) => (
                                    <option key={m.value} value={m.value} className="bg-[#090909]">
                                       {m.label}
                                    </option>
                                 ))}
                              </select>
                           )}
                        </div>

                        {aiProvider === "custom_provider" && (
                           <div className="space-y-1.5">
                              <label className="text-[8px] font-black text-neutral-500 uppercase tracking-widest px-1">
                                 Custom Endpoint URL
                              </label>
                              <input 
                                 className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                                 placeholder="E.G. https://api.openai.com/v1"
                                 value={aiEndpoint}
                                 onChange={(e) => setAiEndpoint(e.target.value)}
                              />
                           </div>
                        )}

                        <div className="space-y-1.5">
                           <label className="text-[8px] font-black text-neutral-500 uppercase tracking-widest px-1">
                              {aiProvider === "custom_provider" ? "Custom API Key (Required)" : "Custom API Key (Optional)"}
                           </label>
                           <input 
                              type="password"
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs text-white focus:border-white/20 outline-none"
                              placeholder={aiProvider === "custom_provider" ? "Enter custom provider API key" : `Key for ${aiProvider.toUpperCase()}`}
                              value={aiApiKey}
                              onChange={(e) => setAiApiKey(e.target.value)}
                           />
                        </div>
                     </motion.div>
                  )}
               </AnimatePresence>
            </div>

            <button 
             onClick={handleCreateNew}
             className="w-full py-4 bg-white text-black rounded-lg font-black uppercase tracking-widest text-[10px] hover:bg-neutral-200 transition-all mt-6 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.3)]"
            >
              Generate AI Cohort Path
            </button>
         </motion.div>
      </div>
    );
  }

  // --- ROADMAP DISPLAY VIEW ---
  
  const aiConfig = { aiProvider, aiModel, aiApiKey, aiEndpoint };
  const cohortContext = { targetRole: activeRoadmap?.title, focusArea: activeRoadmap?.description };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-1 sm:p-4 pb-32">
      <button onClick={() => setView('lobby')} className="flex items-center gap-2 text-[9px] font-black text-neutral-500 uppercase tracking-widest hover:text-white transition-all">
         <HugeiconsIcon icon={ArrowRight01Icon} size={12} className="rotate-180" /> Back to lobby
      </button>

      <div className="space-y-3 pb-6 border-b border-white/[0.05]">
         <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/20">
             <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
             <span className="text-[9px] font-bold text-white uppercase tracking-widest">{activeRoadmap?.level || 'Cohort'} Level</span>
         </div>
         <h1 className="text-4xl font-black text-white uppercase leading-none tracking-tight">{activeRoadmap?.title}</h1>
         <p className="text-neutral-400 text-sm font-semibold tracking-wide">{activeRoadmap?.description}</p>
         
         {activeRoadmap?.skills?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4">
               {activeRoadmap.skills.map((skill: string, i: number) => (
                  <span key={i} className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-white/[0.03] border border-white/[0.08] rounded text-neutral-300">
                     {skill}
                  </span>
               ))}
            </div>
         )}
      </div>

      <div className="space-y-6">
         {activeRoadmap?.milestones?.map((milestone: any, i: number) => {
            const isExpanded = expandedMilestones[milestone._id || milestone.id || i];
            
            return (
               <div key={milestone._id || milestone.id || i} className="bg-[#090909] border border-white/[0.05] rounded-xl overflow-hidden transition-all shadow-md group hover:border-white/[0.15]">
                  <button 
                   onClick={() => toggleMilestone(milestone._id || milestone.id || i)}
                   className="w-full p-6 flex justify-between items-start text-left hover:bg-white/[0.01] transition-all"
                  >
                     <div className="flex items-start gap-6">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-xl flex flex-col items-center justify-center text-cyan-400 shrink-0">
                           <span className="text-[8px] font-black uppercase tracking-widest opacity-60">PART</span>
                           <span className="font-bold text-lg font-mono">{i + 1}</span>
                        </div>
                        <div>
                           <h4 className="text-lg font-black text-white uppercase tracking-tight">{milestone.title}</h4>
                           <p className="text-xs text-neutral-500 font-semibold mt-1">{milestone.description}</p>
                        </div>
                     </div>
                     <div className="shrink-0 mt-2">
                        <HugeiconsIcon icon={ArrowRight01Icon} size={20} className={`text-neutral-600 transition-transform duration-300 ${isExpanded ? 'rotate-90 text-cyan-400' : 'group-hover:text-white'}`} />
                     </div>
                  </button>

                  <AnimatePresence>
                     {isExpanded && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-6 pb-6 overflow-hidden">
                           
                           {milestone.dailySchedule && milestone.dailySchedule.length > 0 && (
                              <div className="mt-4 pt-4 border-t border-white/[0.05] space-y-3">
                                 <div className="flex items-center justify-between mb-4">
                                    <h5 className="text-[9px] font-black text-neutral-500 uppercase tracking-widest">Module Curriculum / Schedule</h5>
                                    <span className="text-[8px] font-bold text-cyan-400 uppercase bg-cyan-400/10 px-2 py-0.5 rounded animate-pulse">Click topics to deep dive</span>
                                 </div>
                                 
                                 <div className="space-y-1">
                                    {milestone.dailySchedule.map((task: any, idx: number) => (
                                       <TopicNode 
                                          key={idx} 
                                          topic={task.task} 
                                          level={0} 
                                          context={cohortContext} 
                                          aiConfig={aiConfig} 
                                       />
                                    ))}
                                 </div>
                              </div>
                           )}

                           {milestone.resources && milestone.resources.length > 0 && (
                              <div className="mt-6 pt-4 border-t border-white/[0.05]">
                                 <h5 className="text-[9px] font-black text-neutral-500 uppercase tracking-widest mb-4">Recommended Assets</h5>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {milestone.resources.map((res: any, idx: number) => (
                                       <a key={idx} href={res.url} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/[0.01] hover:bg-white/[0.04] border border-white/[0.05] hover:border-white/[0.15] rounded-lg transition-all flex items-center justify-between group/link">
                                          <div className="flex items-center gap-3">
                                             <span className="text-[8px] font-black uppercase text-neutral-500 bg-black px-1.5 py-0.5 rounded border border-white/10">{res.type}</span>
                                             <span className="text-xs font-bold text-white truncate max-w-[150px]">{res.title}</span>
                                          </div>
                                          <HugeiconsIcon icon={ArrowRight01Icon} size={14} className="text-neutral-600 group-hover/link:text-cyan-400 -rotate-45 transition-colors" />
                                       </a>
                                    ))}
                                 </div>
                              </div>
                           )}
                           
                        </motion.div>
                     )}
                  </AnimatePresence>
               </div>
            );
         })}
         
         {(!activeRoadmap?.milestones || activeRoadmap.milestones.length === 0) && (
            <div className="p-12 border border-dashed border-white/10 rounded-xl text-center">
               <p className="text-neutral-500 font-semibold">No modules found for this roadmap.</p>
            </div>
         )}
      </div>
    </div>
  );
}
