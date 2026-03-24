"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { Send, X, Sparkles } from "lucide-react";
import { usePageContext } from "@/lib/PageContext";

interface Message {
    role: "user" | "assistant";
    content: string;
    source?: "rag" | "api" | "error";
}

function cleanMarkdown(text: string): string {
    return text
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/\*(.+?)\*/g, "$1")
        .replace(/__(.+?)__/g, "$1")
        .replace(/_(.+?)_/g, "$1")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/`{1,3}([^`]+)`{1,3}/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/^[\s]*[-]{3,}[\s]*$/gm, "")
        .replace(/^>\s?/gm, "")
        .trim();
}

export function AIChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [hasGreeted, setHasGreeted] = useState(false);
    const [introComplete, setIntroComplete] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const pageContext = usePageContext();
    const prevPathRef = useRef<string | null>(null);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    // Listen for hero intro completion
    useEffect(() => {
        const handleIntroDone = () => setIntroComplete(true);
        window.addEventListener("cirby-intro-done", handleIntroDone);
        // Fallback: if event never fires (e.g. navigated from another page), show after 6s
        const fallbackTimer = setTimeout(() => setIntroComplete(true), 6000);
        return () => {
            window.removeEventListener("cirby-intro-done", handleIntroDone);
            clearTimeout(fallbackTimer);
        };
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading, scrollToBottom]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    // Show greeting when first opened
    useEffect(() => {
        if (isOpen && !hasGreeted) {
            setHasGreeted(true);

            // Build a contextual greeting based on the current page
            let greeting =
                "Hey there! 👋 I'm Cirby, your AI learning buddy! Ask me anything about Machine Learning, AI, neural networks, or any topic on ML / AI Mastery. Let's learn together! 🚀";

            if (pageContext && pageContext.topic !== "homepage" && pageContext.topic !== "general") {
                greeting = `Hey there! 👋 I'm Cirby, your AI learning buddy! I can see you're exploring ${pageContext.title} — awesome choice! Feel free to ask me anything about what you see here, or any ML/AI topic. I'm ready to help! 🚀`;
            }

            setMessages([
                { role: "assistant", content: greeting },
            ]);
        }
    }, [isOpen, hasGreeted, pageContext]);

    // When the user navigates to a new page while chat is open,
    // inject a subtle context-switch notice so Cirby (and the user) knows
    useEffect(() => {
        if (!pageContext || !isOpen || !hasGreeted) return;

        const currentPath = pageContext.pathname;
        if (prevPathRef.current !== null && prevPathRef.current !== currentPath) {
            // User navigated to a different page
            const notice =
                pageContext.topic !== "homepage" && pageContext.topic !== "general"
                    ? `I see you've moved to ${pageContext.title}! Feel free to ask me about anything on this page. 📚`
                    : "You're back on the homepage! What would you like to explore? 🏠";

            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: notice },
            ]);
        }
        prevPathRef.current = currentPath;
    }, [pageContext, isOpen, hasGreeted]);

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: "user", content: input.trim() };
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: newMessages,
                    pageContext: pageContext
                        ? {
                            title: pageContext.title,
                            description: pageContext.description,
                            topic: pageContext.topic,
                            pathname: pageContext.pathname,
                        }
                        : null,
                }),
            });

            const data = await res.json();
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: data.reply, source: data.source },
            ]);
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: "Sorry, I couldn't connect right now. Please try again! 😅",
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {/* Chat Panel */}
            <div
                className={`fixed bottom-24 right-6 z-[9999] transition-all duration-300 ease-out ${isOpen
                    ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                    : "opacity-0 translate-y-4 scale-95 pointer-events-none"
                    }`}
            >
                <div className="w-[380px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[calc(100vh-10rem)] rounded-2xl border border-[#4285F4]/20 bg-card shadow-2xl shadow-[#4285F4]/10 flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center gap-3 px-5 py-4 border-b border-[#4285F4]/15 bg-gradient-to-r from-[#4285F4] via-[#3b78e7] to-[#4285F4]">
                        <div className="relative">
                            <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-black/20 shadow-lg">
                                <Image
                                    src="/Cirby 1.png"
                                    alt="Cirby AI"
                                    width={40}
                                    height={40}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-[#34A853] rounded-full border-2 border-[#4285F4] shadow-sm" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-sm font-semibold text-black flex items-center gap-1.5">
                                Cirby AI
                                <Sparkles className="w-3.5 h-3.5 text-[#FBBC04]" />
                            </h3>
                            <p className="text-[11px] text-black/60">
                                ML / AI Mastery Learning Assistant
                            </p>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors text-black/50 hover:text-black"
                            aria-label="Close chat"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-background">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"
                                    } animate-[chatbot-slide-up_0.3s_ease-out]`}
                            >
                                {msg.role === "assistant" && (
                                    <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-border mt-0.5">
                                        <Image
                                            src="/Cirby 1.png"
                                            alt="Cirby"
                                            width={28}
                                            height={28}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[80%] px-3.5 py-2.5 text-[13px] leading-relaxed ${msg.role === "user"
                                        ? "bg-gradient-to-br from-[#4285F4] to-[#3367d6] text-white rounded-2xl rounded-tr-md shadow-lg shadow-[#4285F4]/20"
                                        : "bg-secondary/80 text-foreground rounded-2xl rounded-tl-md border border-border shadow-sm"
                                        }`}
                                >
                                    <p className="whitespace-pre-wrap break-words">{msg.role === "assistant" ? cleanMarkdown(msg.content) : msg.content}</p>
                                    {msg.role === "assistant" && msg.source && (
                                        <div className={`mt-1.5 flex items-center gap-1 text-[10px] ${msg.source === "rag"
                                            ? "text-[#34A853]"
                                            : "text-[#8AB4F8]"
                                            }`}>
                                            <span>{msg.source === "rag" ? "⚡" : "✨"}</span>
                                            <span>{msg.source === "rag" ? "Instant" : "AI Generated"}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isLoading && (
                            <div className="flex gap-2.5 animate-[chatbot-slide-up_0.3s_ease-out]">
                                <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-border mt-0.5">
                                    <Image
                                        src="/Cirby 1.png"
                                        alt="Cirby"
                                        width={28}
                                        height={28}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="bg-secondary border border-border rounded-2xl rounded-tl-md px-4 py-3">
                                    <div className="flex gap-1.5 items-center">
                                        <span className="w-2 h-2 rounded-full bg-[#4285F4] animate-[typing-dot_1.4s_ease-in-out_infinite]" />
                                        <span className="w-2 h-2 rounded-full bg-[#EA4335] animate-[typing-dot_1.4s_ease-in-out_0.2s_infinite]" />
                                        <span className="w-2 h-2 rounded-full bg-[#34A853] animate-[typing-dot_1.4s_ease-in-out_0.4s_infinite]" />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="px-4 py-3 border-t border-border bg-card">
                        <div className="flex items-center gap-2 bg-secondary rounded-xl border border-border px-3 py-1.5 focus-within:border-[#4285F4]/50 focus-within:ring-1 focus-within:ring-[#4285F4]/20 transition-all">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={
                                    pageContext && pageContext.topic !== "homepage" && pageContext.topic !== "general"
                                        ? `Ask about ${pageContext.title}...`
                                        : "Ask about ML, AI, neural nets..."
                                }
                                className="flex-1 bg-transparent text-sm text-foreground placeholder-muted-foreground outline-none py-1.5"
                                disabled={isLoading}
                            />
                            <button
                                onClick={sendMessage}
                                disabled={!input.trim() || isLoading}
                                className="p-2 rounded-lg bg-gradient-to-r from-[#4285F4] to-[#3367d6] text-white disabled:opacity-30 disabled:cursor-not-allowed hover:from-[#3b78e7] hover:to-[#2a56c6] transition-all duration-200 shadow-lg shadow-[#4285F4]/25 active:scale-95"
                                aria-label="Send message"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="text-[10px] text-muted-foreground/50 text-center mt-2">
                            Powered by Gemini AI • ML / AI Mastery
                        </p>
                    </div>
                </div>
            </div>

            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen((prev) => !prev)}
                className={`fixed bottom-6 right-6 z-[10000] group transition-all duration-500 ${isOpen ? "scale-90" : "scale-100"
                    } ${introComplete ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
                style={!isOpen ? {
                    animationName: "float",
                    animationDuration: "6s",
                    animationTimingFunction: "ease-in-out",
                    animationIterationCount: "infinite",
                } : {}}
                aria-label="Toggle AI chatbot"
            >
                {/* Yellow boost glow ring */}
                <div
                    className={`absolute inset-0 rounded-full transition-all duration-700 ${isOpen
                        ? "bg-transparent scale-100"
                        : "bg-gradient-to-r from-[#FBBC04]/30 via-[#FFD54F]/40 to-[#FBBC04]/30 blur-xl scale-[1.6] group-hover:scale-[2.4] group-hover:from-[#FBBC04]/50 group-hover:to-[#FBBC04]/50 group-hover:opacity-100 opacity-60"
                        }`}
                    style={!isOpen ? {
                        animationName: "pulse-glow",
                        animationDuration: "4s",
                        animationTimingFunction: "cubic-bezier(0.4, 0, 0.6, 1)",
                        animationIterationCount: "infinite",
                    } : {}}
                />

                {/* Booster trail glow underneath */}
                {!isOpen && (
                    <div
                        className="absolute left-1/2 -translate-x-1/2 w-10 rounded-full pointer-events-none"
                        style={{
                            bottom: "-24px",
                            height: "32px",
                            background: "linear-gradient(to bottom, rgba(251, 188, 4, 0.8), rgba(255, 153, 0, 0.3), transparent)",
                            filter: "blur(8px)",
                            animationName: "chatbot-glow",
                            animationDuration: "2s",
                            animationTimingFunction: "ease-in-out",
                            animationIterationCount: "infinite",
                        }}
                    />
                )}

                {/* Animated Orbital Ring & Sparkles (Always Rotating, Intensifies on Hover) */}
                {!isOpen && (
                    <div className="absolute inset-[-16px] pointer-events-none opacity-60 scale-95 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                        style={{
                            animationName: "spin",
                            animationDuration: "10s",
                            animationTimingFunction: "linear",
                            animationIterationCount: "infinite",
                        }}
                    >
                        {/* The faint physical ring */}
                        <div className="absolute inset-0 rounded-full border-[1.5px] border-[#FBBC04]/40 group-hover:border-[#FBBC04]/70 transition-colors duration-500" />

                        {/* Orbiting Sparkles */}
                        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[#FBBC04] drop-shadow-[0_0_8px_#FBBC04] text-lg">✦</div>
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 text-[#4285F4] drop-shadow-[0_0_8px_#4285F4] text-lg">✦</div>
                        <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 text-[#FFF] drop-shadow-[0_0_8px_#FFF] text-base">✦</div>
                        <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 text-[#FBBC04] drop-shadow-[0_0_8px_#FBBC04] text-base">✦</div>

                        {/* Extra tiny particles */}
                        <div className="absolute top-[15%] left-[15%] w-1.5 h-1.5 rounded-full bg-[#8AB4F8] drop-shadow-[0_0_4px_#8AB4F8]" />
                        <div className="absolute bottom-[20%] right-[10%] w-1 h-1 rounded-full bg-[#FFF] drop-shadow-[0_0_4px_#FFF]" />
                    </div>
                )}

                {/* Idle Starlight Sparkles (Fades out on hover to make way for the orbit) */}
                {!isOpen && (
                    <div className="absolute inset-0 pointer-events-none group-hover:opacity-0 transition-opacity duration-300">
                        {[
                            { top: "-5%", left: "50%", delay: "0s", size: "12px", dur: "3s", color: "#FBBC04" },
                            { top: "20%", right: "-10%", delay: "0.5s", size: "10px", dur: "2.5s", color: "#FFF" },
                            { bottom: "-5%", left: "30%", delay: "1s", size: "11px", dur: "3.5s", color: "#FBBC04" },
                            { top: "40%", left: "-10%", delay: "1.5s", size: "9px", dur: "2.8s", color: "#8AB4F8" },
                            { bottom: "20%", right: "-5%", delay: "0.8s", size: "10px", dur: "2.6s", color: "#FBBC04" },
                        ].map((star, i) => (
                            <div
                                key={i}
                                className="absolute"
                                style={{
                                    ...star.top !== undefined && { top: star.top },
                                    ...star.bottom !== undefined && { bottom: star.bottom },
                                    ...star.left !== undefined && { left: star.left },
                                    ...star.right !== undefined && { right: star.right },
                                    fontSize: star.size,
                                    color: star.color,
                                    animationName: "star-twinkle",
                                    animationDuration: star.dur,
                                    animationTimingFunction: "ease-in-out",
                                    animationIterationCount: "infinite",
                                    animationDelay: star.delay,
                                    filter: `drop-shadow(0 0 5px ${star.color})`,
                                }}
                            >
                                ✦
                            </div>
                        ))}
                    </div>
                )}

                {/* Button body */}
                <div
                    className={`relative w-16 h-16 rounded-full overflow-hidden border-[2.5px] shadow-2xl transition-all duration-300 ${isOpen
                        ? "border-border shadow-black/10"
                        : "border-[#FBBC04]/60 shadow-[#FBBC04]/30 group-hover:border-[#FBBC04]/90 group-hover:scale-105 group-hover:shadow-[0_0_30px_rgba(251,188,4,0.5)]"
                        }`}
                >
                    <Image
                        src="/Cirby 1.png"
                        alt="Chat with Cirby AI"
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                        priority
                    />
                </div>
                {/* Notification dot when closed */}
                {!isOpen && messages.length === 0 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#EA4335] rounded-full border-2 border-card flex items-center justify-center shadow-md shadow-[#EA4335]/20">
                        <span className="text-[9px] font-bold text-white">!</span>
                    </div>
                )}
            </button>
        </>
    );
}
