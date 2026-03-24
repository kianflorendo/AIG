import fs from "fs";
import path from "path";

interface KnowledgeEntry {
    keywords: string[];
    question: string;
    answer: string;
}

let knowledgeBase: KnowledgeEntry[] | null = null;

function loadKnowledgeBase(): KnowledgeEntry[] {
    if (knowledgeBase) return knowledgeBase;

    const filePath = path.join(process.cwd(), "data", "content", "knowledge-base.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    knowledgeBase = JSON.parse(raw) as KnowledgeEntry[];
    return knowledgeBase;
}

/**
 * Normalize a string for comparison: lowercase, strip punctuation, extra spaces.
 */
function normalize(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Search the knowledge base for a matching answer.
 * Returns the answer string if a good match is found, or null to signal fallback to Gemini.
 */
export function searchKnowledgeBase(userMessage: string): string | null {
    if (!userMessage || !userMessage.trim()) return null;

    const kb = loadKnowledgeBase();
    const normalizedInput = normalize(userMessage);
    const inputWords = normalizedInput.split(" ");

    let bestScore = 0;
    let bestAnswer: string | null = null;

    for (const entry of kb) {
        let score = 0;
        let matchedKeywords = 0;

        for (const keyword of entry.keywords) {
            const normalizedKeyword = normalize(keyword);

            // Exact full-phrase match in the input (highest value)
            if (normalizedInput.includes(normalizedKeyword)) {
                // Weight multi-word keywords higher (more specific)
                const wordCount = normalizedKeyword.split(" ").length;
                score += wordCount * 3;
                matchedKeywords++;
            }
            // Check if any individual word in the keyword appears in the input
            else {
                const keywordWords = normalizedKeyword.split(" ");
                for (const kw of keywordWords) {
                    if (kw.length > 2 && inputWords.includes(kw)) {
                        score += 1;
                    }
                }
            }
        }

        // Bonus for matching multiple different keywords in the same entry
        if (matchedKeywords >= 2) {
            score *= 1.5;
        }

        if (score > bestScore) {
            bestScore = score;
            bestAnswer = entry.answer;
        }
    }

    // Threshold: require a minimum score to return a RAG answer
    // Low scores likely mean the question isn't well-covered by the KB.
    const CONFIDENCE_THRESHOLD = 3;

    if (bestScore >= CONFIDENCE_THRESHOLD && bestAnswer) {
        console.log(`[RAG] Match found (score: ${bestScore}) — serving from knowledge base`);
        return bestAnswer;
    }

    console.log(`[RAG] No match (best score: ${bestScore}) — falling back to Gemini API`);
    return null;
}
