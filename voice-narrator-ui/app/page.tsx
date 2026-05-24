"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code, Terminal, Sparkles, User, ChevronRight, Layers } from "lucide-react";
import { PROFILES } from "../constants";

export default function Dashboard() {
  const [selectedIcp, setSelectedIcp] = useState<"high_wage" | "low_wage">("high_wage");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [outputData, setOutputData] = useState<any>(null);
  const [revealedCard, setRevealedCard] = useState<number>(0);

  const triggerGeneration = async () => {
    setLoading(true);
    setOutputData(null);
    setRevealedCard(0);

    const steps = [
      "Initializing POST /api/v1/generate...",
      "Streaming payload to Gemini 2.5 Flash...",
      "Executing structured JSON generation...",
      "Validating output against Pydantic schemas..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setLoadingStep(steps[i]);
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    try {
      const response = await fetch("/api/v1/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(PROFILES[selectedIcp]),
      });

      if (!response.ok) throw new Error("API Execution Failed");
      
      const data = await response.json();
      setOutputData(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-sm">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 tracking-tight">Possible-Self Vision Engine</h1>
            <p className="text-xs text-gray-500 font-medium">Onboarding Reveal Component — Group 3</p>
          </div>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200">
          <button
            onClick={() => setSelectedIcp("high_wage")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg tracking-wide transition-all duration-200 flex items-center gap-2 ${selectedIcp === "high_wage" ? "bg-white text-blue-700 shadow-sm border border-gray-200" : "text-gray-500 hover:text-gray-800"}`}
          >
            <User className="w-3.5 h-3.5" /> ICP-A: Riya Sharma
          </button>
          <button
            onClick={() => setSelectedIcp("low_wage")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg tracking-wide transition-all duration-200 flex items-center gap-2 ${selectedIcp === "low_wage" ? "bg-white text-blue-700 shadow-sm border border-gray-200" : "text-gray-500 hover:text-gray-800"}`}
          >
            <User className="w-3.5 h-3.5" /> ICP-B: Arjun Yadav
          </button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-4 flex flex-col gap-6 h-[calc(100vh-130px)] sticky top-24">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-2.5 text-gray-800 border-b border-gray-100 pb-3">
              <Terminal className="w-4 h-4 text-blue-600" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">Input Vector</h2>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl">
                <span className="text-gray-500 block mb-0.5 font-medium">Current Role</span>
                <span className="font-semibold text-gray-900">{PROFILES[selectedIcp].current_role}</span>
              </div>
              <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl">
                <span className="text-gray-500 block mb-0.5 font-medium">Target Role</span>
                <span className="font-semibold text-gray-900">{PROFILES[selectedIcp].target_role}</span>
              </div>
            </div>
            <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl text-xs">
              <span className="text-gray-500 block mb-1 font-medium">Core Blocker</span>
              <p className="text-gray-800 font-medium leading-relaxed">{PROFILES[selectedIcp].vision_profile.main_blocker}</p>
            </div>
            <button
              onClick={triggerGeneration}
              disabled={loading}
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:text-gray-500 text-white font-semibold text-sm py-3 px-4 rounded-xl shadow-sm transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2 border border-blue-700 disabled:border-transparent"
            >
              {loading ? "Processing Architecture..." : "Generate AI Vision"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl flex-1 flex flex-col overflow-hidden shadow-sm">
            <div className="flex items-center gap-2.5 text-gray-800 border-b border-gray-100 p-4 bg-gray-50/50">
              <Code className="w-4 h-4 text-blue-600" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">Payload Inspector</h2>
            </div>
            <div className="flex-1 p-4 font-mono text-[11px] leading-relaxed text-gray-600 overflow-y-auto bg-gray-50 select-all custom-scrollbar">
              <pre>{JSON.stringify(outputData ? outputData : PROFILES[selectedIcp], null, 2)}</pre>
            </div>
          </div>
        </section>

        <section className="xl:col-span-8 flex flex-col gap-6 min-h-[calc(100vh-130px)]">
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1 border border-gray-200 bg-white rounded-3xl flex flex-col items-center justify-center p-12 min-h-[500px] shadow-sm"
              >
                <div className="relative w-16 h-16 mb-6">
                  <div className="absolute inset-0 rounded-full border-2 border-blue-100 animate-ping" />
                  <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-blue-600 animate-spin" />
                </div>
                <p className="font-mono text-xs text-blue-700 tracking-wide bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full animate-pulse">
                  {loadingStep}
                </p>
              </motion.div>
            )}

            {!loading && !outputData && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 border-2 border-dashed border-gray-300 bg-gray-50/50 rounded-3xl flex flex-col items-center justify-center p-12 text-center min-h-[500px]"
              >
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-4">
                  <Layers className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="font-semibold text-gray-800 text-sm mb-1">Vision Sandbox Ready</h3>
                <p className="text-xs text-gray-500 max-w-sm leading-relaxed">
                  Select a user profile from the header navigation matrix and execute the transformation query to visualize identity cards.
                </p>
              </motion.div>
            )}

            {!loading && outputData && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col gap-6 flex-1"
              >
                <div className="bg-white border border-gray-200 rounded-2xl p-6 relative overflow-hidden shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-blue-700 block mb-3 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md w-fit">
                    Voice Narration Script
                  </span>
                  <p className="text-lg font-medium text-gray-800 leading-relaxed italic tracking-wide">
                    "{outputData.narration_script}"
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {outputData.identity_cards.map((card: any, idx: number) => {
                    const isFarCard = idx >= 2;
                    const isRevealed = idx <= revealedCard;

                    return (
                      <motion.div
                        key={idx}
                        whileHover={isRevealed ? { y: -8, rotateX: 3, rotateY: -3, scale: 1.02 } : {}}
                        transition={{ type: "spring", stiffness: 150, damping: 12, mass: 0.8 }}
                        onClick={() => !isRevealed && idx === revealedCard + 1 && setRevealedCard(idx)}
                        className={`border rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between transition-colors duration-300 min-h-[260px] ${
                            isRevealed
                              ? "bg-white border-gray-200 shadow-md cursor-default hover:border-blue-400 hover:shadow-lg"
                              : idx === revealedCard + 1
                              ? "bg-blue-50 border-blue-200 shadow-sm cursor-pointer hover:border-blue-600 hover:shadow-xl"
                              : "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed select-none"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                              {card.timeframe_label}
                            </span>
                          </div>

                          {isRevealed ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                              <h4 className="font-bold text-base text-gray-900 tracking-tight mb-1">{card.job_title}</h4>
                              <p className="text-xs text-gray-600 leading-relaxed font-medium mb-4">{card.context}</p>
                              <div className="flex flex-wrap gap-1.5 mb-2">
                                {card.skills.map((skill: string, sIdx: number) => (
                                  <span key={sIdx} className="text-[10px] bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-md text-gray-600 font-medium">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </motion.div>
                          ) : (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                              <p className={`text-xs font-semibold mb-1 ${idx === revealedCard + 1 ? "text-blue-700" : "text-gray-500"}`}>
                                {idx === revealedCard + 1 ? "Unlock Milestone" : "Locked Timeline"}
                              </p>
                              <p className="text-[10px] text-gray-500 max-w-[160px]">
                                {idx === revealedCard + 1 ? "Click to simulate user progression reveal" : "Earn progression to view future details"}
                              </p>
                            </div>
                          )}
                        </div>

                        {isRevealed && (
                          <div className="border-t border-gray-100 pt-3 mt-4">
                            <span className="text-[9px] font-bold uppercase text-gray-500 tracking-wider block mb-1">
                              Verification Metric
                            </span>
                            <p className="text-[11px] text-gray-700 font-medium leading-relaxed">
                              {isFarCard ? (
                                <span className="text-gray-500 italic font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-200">null (Earned Revelation Asset)</span>
                              ) : (
                                card.proof_point
                              )}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}