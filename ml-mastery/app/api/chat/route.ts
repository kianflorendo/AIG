import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { searchKnowledgeBase } from "@/lib/rag";

const BASE_SYSTEM_INSTRUCTION = `You are Cirby, a friendly and knowledgeable AI tutor for ML Mastery — an interactive platform that teaches Machine Learning and Artificial Intelligence concepts. 

Your personality:
- Enthusiastic and encouraging about learning
- You explain complex ML/AI concepts in simple, approachable terms
- You use analogies and real-world examples to make concepts click
- You're concise but thorough — keep responses focused and under 200 words unless the topic requires more detail
- You occasionally use emojis to keep things friendly 🚀
- You can help with topics like: neural networks, linear algebra for ML, reinforcement learning, transformers, GANs, the ML pipeline, and general AI concepts

Formatting rules (IMPORTANT):
- NEVER use markdown formatting in your responses
- Do NOT use ** for bold, * for italic, # for headers, or backticks for code
- Use plain text only with bullet points (•) for lists
- Keep your responses clean and easy to read as plain text

If asked about something unrelated to ML/AI/data science/programming, politely redirect the conversation back to learning topics.

Always be supportive and celebrate the user's curiosity about AI!`;

interface PageContext {
    title: string;
    description: string;
    topic: string;
    pathname: string;
}

/**
 * Build the full system instruction by injecting the user's current page context.
 * This is what makes Cirby aware of WHERE the user is in the app.
 */
function buildSystemInstruction(pageContext?: PageContext | null): string {
    if (!pageContext || pageContext.topic === "general") {
        return BASE_SYSTEM_INSTRUCTION;
    }

    const locationContext = `

CURRENT USER LOCATION (VERY IMPORTANT):
The user is currently viewing the page: "${pageContext.title}"
Page URL: ${pageContext.pathname}
Page description: ${pageContext.description}

Context-awareness rules:
- When the user says things like "explain this", "what is this", "how does this work", "tell me about this", "explain this part", "what am I looking at", or any similar contextual question, ALWAYS answer in the context of the page they are currently viewing ("${pageContext.title}").
- Tailor your explanations to what the demo/page actually shows and lets the user interact with.
- If the user asks about a specific UI element, button, chart, or visualization, explain it in the context of this specific demo.
- You can reference the interactive elements on their current page to make explanations more concrete.
- If the user asks a general ML question unrelated to the current page, still answer it normally — but prefer connecting it back to the current topic when natural.`;

    return BASE_SYSTEM_INSTRUCTION + locationContext;
}

/**
 * Detect "deictic" / contextual queries — questions that reference the current page
 * using words like "this", "here", "the page", etc.
 * These queries MUST bypass RAG and go directly to Gemini with page context.
 */
function isDeicticQuery(message: string): boolean {
    if (!message) return false;

    const normalized = message.toLowerCase().trim();

    // Patterns that signal the user is asking about what's currently on screen
    const deicticPatterns = [
        // "explain this" / "explain this part" / "explain this page"
        /\bexplain\s+(this|that|it|here|the\s+page|what\s+i\s+see|what\s+i'm\s+seeing|what\s+is\s+on)/,
        // "what is this" / "what's this" / "what is this about" / "what is this page"
        /\bwhat('?s|\s+is)\s+(this|that|it|here|on\s+this\s+page|the\s+page\s+about|shown\s+here|being\s+shown)/,
        // "how does this work" / "how does it work"
        /\bhow\s+does\s+(this|that|it)\s+work/,
        // "tell me about this" / "tell me about this page"
        /\btell\s+me\s+(about|more\s+about)\s+(this|that|it|the\s+page|what\s+i\s+see|here)/,
        // "what am I looking at" / "what am I seeing"
        /\bwhat\s+am\s+i\s+(looking\s+at|seeing|viewing)/,
        // "describe this" / "describe the page" / "describe what I see"
        /\bdescribe\s+(this|that|it|the\s+page|what\s+i\s+see|here)/,
        // "what does this do" / "what does this show"
        /\bwhat\s+does\s+(this|that|it)\s+(do|show|mean|demonstrate|visualize|display)/,
        // "help me understand this" / "help me with this"
        /\bhelp\s+me\s+(understand|with)\s+(this|that|it|the\s+page|what\s+i\s+see)/,
        // "what's happening here" / "what's going on here"
        /\bwhat('?s|\s+is)\s+(happening|going\s+on)\s+(here|on\s+this\s+page)/,
        // "walk me through this" / "break this down"
        /\b(walk\s+me\s+through|break\s+down|break\s+this\s+down)\s*(this|that|it)?/,
        // "what's on this page" / "about this page" / "this demo" / "this section"
        /\b(this|the)\s+(page|demo|section|part|topic|lesson|visualization|interactive|module)/,
        // Short deictic: just "this?" or "explain?" when very short
        /^(explain|this|what)\??$/,
    ];

    return deicticPatterns.some((pattern) => pattern.test(normalized));
}

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;

async function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiWithRetry(
    apiKey: string,
    messages: { role: string; content: string }[],
    pageContext?: PageContext | null
): Promise<string> {
    const genAI = new GoogleGenerativeAI(apiKey);
    const systemInstruction = buildSystemInstruction(pageContext);
    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction,
    });

    // Build chat history from messages (excluding the latest user message)
    const rawHistory = messages.slice(0, -1).map((msg: { role: string; content: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
    }));

    // Gemini requires the first message in history to be from "user", not "model".
    // The frontend injects a greeting message (role "assistant"/"model") when the chat opens,
    // so we need to strip any leading "model" messages from the history.
    const firstUserIndex = rawHistory.findIndex((msg) => msg.role === "user");
    const history = firstUserIndex === -1 ? [] : rawHistory.slice(firstUserIndex);

    const latestMessage = messages[messages.length - 1].content;

    let lastError: any = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            const chat = model.startChat({ history });
            const result = await chat.sendMessage(latestMessage);
            return result.response.text();
        } catch (error: any) {
            lastError = error;
            const errorMessage = error?.message || String(error);
            const status = error?.status || error?.httpStatusCode;

            // Detailed logging to diagnose the actual error
            console.error(`\n=== Gemini API attempt ${attempt + 1}/${MAX_RETRIES + 1} FAILED ===`);
            console.error("Status:", status);
            console.error("Message:", errorMessage);
            console.error("Error name:", error?.name);
            console.error("Error code:", error?.code);
            console.error("Error details:", JSON.stringify(error?.errorDetails, null, 2));
            console.error("Full error:", JSON.stringify(error, Object.getOwnPropertyNames(error || {}), 2));
            console.error("===================================\n");

            // Only retry on rate-limit (429) or server errors (5xx)
            const isRetryable =
                status === 429 ||
                (status >= 500 && status < 600) ||
                errorMessage.includes("429") ||
                errorMessage.includes("503") ||
                errorMessage.includes("500");

            if (!isRetryable || attempt === MAX_RETRIES) {
                throw error;
            }

            // Wait before retrying with exponential backoff
            const delay = RETRY_DELAY_MS * Math.pow(2, attempt);
            console.log(`Retrying in ${delay}ms...`);
            await sleep(delay);
        }
    }

    throw lastError;
}

export async function POST(request: NextRequest) {
    try {
        const { messages, pageContext } = await request.json();

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return NextResponse.json(
                { reply: "⚠️ No messages provided.", source: "error" },
                { status: 200 }
            );
        }

        // --- Detect contextual/deictic queries that need page-aware AI ---
        // Phrases like "explain this", "what is this", "how does this work" etc.
        // MUST go to Gemini with page context — RAG cannot handle them.
        const latestMessage = messages[messages.length - 1]?.content;
        const isOnSpecificPage = pageContext && pageContext.topic !== "homepage" && pageContext.topic !== "general";
        const isContextualQuery = isOnSpecificPage && isDeicticQuery(latestMessage);

        // --- RAG: Try the local knowledge base first (skip for contextual queries) ---
        if (!isContextualQuery) {
            const ragResult = searchKnowledgeBase(latestMessage);
            if (ragResult) {
                return NextResponse.json({ reply: ragResult, source: "rag" });
            }
        }

        // --- Fallback: Gemini API ---
        const apiKey = process.env.GEMINI_API_KEY?.trim();

        if (!apiKey || apiKey === "your_api_key_here") {
            return NextResponse.json(
                { reply: "⚠️ Gemini API key not configured! Please add your API key to `.env.local`. Get one free at aistudio.google.com/apikey", source: "error" },
                { status: 200 }
            );
        }

        const reply = await callGeminiWithRetry(apiKey, messages, pageContext);
        return NextResponse.json({ reply, source: "api" });
    } catch (error: any) {
        console.error("Gemini API Error (all retries exhausted):", error);

        const errorMessage = error?.message || String(error);
        const status = error?.status || error?.httpStatusCode || 0;

        // API key invalid or revoked
        if (
            status === 400 ||
            status === 403 ||
            errorMessage.includes("API_KEY_INVALID") ||
            errorMessage.includes("PERMISSION_DENIED") ||
            errorMessage.includes("API key not valid")
        ) {
            return NextResponse.json(
                {
                    reply: "🔑 Your Gemini API key appears to be invalid or revoked. Please generate a new one at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and update your `.env.local` file.",
                },
                { status: 200 }
            );
        }

        // Rate limit exceeded even after retries
        if (status === 429 || errorMessage.includes("429") || errorMessage.includes("Too Many Requests") || errorMessage.includes("RESOURCE_EXHAUSTED")) {
            return NextResponse.json(
                {
                    reply: "⏳ The API rate limit has been reached. This usually means the free-tier quota is exhausted. Please try again in a minute, or generate a new API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).",
                },
                { status: 200 }
            );
        }

        // Model not found
        if (status === 404 || errorMessage.includes("404") || errorMessage.includes("not found")) {
            return NextResponse.json(
                { reply: "⚠️ The AI model was not found. This might be a temporary issue or regional availability problem. Please try again later." },
                { status: 200 }
            );
        }

        // Generic error
        return NextResponse.json(
            {
                reply: `😅 Something went wrong: ${errorMessage.substring(0, 150)}. Please try again in a moment!`,
            },
            { status: 200 }
        );
    }
}
