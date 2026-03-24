"use client";

import React, { createContext, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";

// ──────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────

export interface PageContextInfo {
    /** Human-readable page title, e.g. "Convolutional Neural Networks (CNNs)" */
    title: string;
    /** Short description of what the page covers */
    description: string;
    /** Slug / topic key, e.g. "cnn", "supervised-learning" */
    topic: string;
    /** The raw pathname, e.g. "/demos/cnn" */
    pathname: string;
}

const PageContext = createContext<PageContextInfo | null>(null);

// ──────────────────────────────────────────────────────────────
// Route → rich metadata map
// Every demo page and the homepage are fully mapped.
// ──────────────────────────────────────────────────────────────

interface PageMeta {
    title: string;
    description: string;
    topic: string;
}

const PAGE_CONTEXT_MAP: Record<string, PageMeta> = {
    // ─── Homepage ────────────────────────────────────────────
    "/": {
        title: "ML / AI Mastery Homepage",
        description:
            "The main landing page of ML / AI Mastery — an interactive AI education platform. " +
            "It features sections on What is AI, the Five Big Ideas of AI, the ML Pipeline, " +
            "Interactive Demos, and a Call to Action. The user can explore all ML/AI topics from here.",
        topic: "homepage",
    },

    // ─── Demo Pages ──────────────────────────────────────────
    "/demos/cnn": {
        title: "Convolutional Neural Networks (CNNs)",
        description:
            "An interactive CNN demo where users can upload their own images or use sample patterns, " +
            "then process them through a full CNN pipeline: Convolution (with 8 kernel presets like " +
            "Edge Detection, Sobel, Emboss, Gaussian Blur), ReLU activation, and Max Pooling. " +
            "Users can edit kernel values, toggle heatmap mode, and see each stage visualized side-by-side.",
        topic: "cnn",
    },
    "/demos/supervised-learning": {
        title: "Supervised Learning",
        description:
            "An interactive demo where users explore the Iris dataset, train a neural network classifier, " +
            "evaluate its performance with a confusion matrix and per-class metrics, then test it with " +
            "custom inputs in the prediction playground. Covers classification, training, and evaluation.",
        topic: "supervised-learning",
    },
    "/demos/unsupervised-learning": {
        title: "Unsupervised Learning (Clustering)",
        description:
            "A K-Means clustering demo where users watch the algorithm discover hidden patterns step-by-step. " +
            "Features different data shapes, adjustable cluster count, the elbow method to find optimal K, " +
            "decision boundary heatmaps, and interactive point placement.",
        topic: "unsupervised-learning",
    },
    "/demos/neural-networks": {
        title: "Neural Network Builder",
        description:
            "An interactive neural network builder where users construct a network layer by layer, train it " +
            "on datasets (XOR, Circle, Spiral), and watch the decision boundary form in real-time. " +
            "Users can experiment with architectures, activation functions, and learning rates.",
        topic: "neural-networks",
    },
    "/demos/gans": {
        title: "Generative Adversarial Networks (GANs)",
        description:
            "An interactive GAN demo showing the adversarial game: the Generator creates fake data to " +
            "match a target distribution while the Discriminator tries to distinguish real from fake. " +
            "Features different target shapes, adjustable training speed, and KL divergence tracking.",
        topic: "gans",
    },
    "/demos/linear-algebra": {
        title: "Linear Algebra Visualizer",
        description:
            "An interactive visualizer for matrix operations, eigenvalues, and linear transformations. " +
            "These are the mathematical foundations of neural network weights and activations.",
        topic: "linear-algebra",
    },
    "/demos/mlops": {
        title: "MLOps: Machine Learning Operations",
        description:
            "A production ML monitoring dashboard. Users monitor model health with live accuracy, drift, " +
            "latency, and throughput metrics. Features an automated CI/CD pipeline that retrains and " +
            "redeploys models when drift is detected, configurable auto-retrain thresholds, and A/B testing.",
        topic: "mlops",
    },
    "/demos/probability": {
        title: "Probability & Statistics",
        description:
            "An interactive demo visualizing the core probability distributions that underpin machine " +
            "learning models. Users explore how parameters reshape the probability landscape — " +
            "covering normal, binomial, Poisson, and other distributions.",
        topic: "probability",
    },
    "/demos/python-ml": {
        title: "Python for Machine Learning",
        description:
            "An interactive Python environment running directly in the browser using Pyodide. " +
            "Users can write and execute Python code with numpy for matrix calculations and data " +
            "manipulation — the essential toolkit for ML practitioners.",
        topic: "python-ml",
    },
    "/demos/reinforcement-learning": {
        title: "Reinforcement Learning (Q-Learning)",
        description:
            "An interactive Q-Learning demo where an agent learns to navigate a grid world through " +
            "trial and error. Rewards and penalties guide the agent to discover optimal paths (policies). " +
            "Users can observe Q-value updates and policy convergence.",
        topic: "reinforcement-learning",
    },
    "/demos/rnn": {
        title: "Recurrent Neural Networks (RNNs)",
        description:
            "An interactive demo for sequential data (text, audio, time series). Users explore the " +
            "internal gating mechanisms of an LSTM (Long Short-Term Memory) cell — including forget, " +
            "input, and output gates — that allow the network to remember or forget information.",
        topic: "rnn",
    },
    "/demos/transformers": {
        title: "Transformers & Attention",
        description:
            "An interactive demo of the Transformer architecture behind LLMs like GPT. The Self-Attention " +
            "mechanism allows the model to weigh the importance of different words in a sentence relative " +
            "to each other. Users can visualize attention heads and token relationships.",
        topic: "transformers",
    },
};

// ──────────────────────────────────────────────────────────────
// Provider
// ──────────────────────────────────────────────────────────────

export function PageContextProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const pageContext = useMemo<PageContextInfo>(() => {
        const meta = PAGE_CONTEXT_MAP[pathname];

        if (meta) {
            return { ...meta, pathname };
        }

        // Fallback for unknown routes — still provide useful info
        if (pathname.startsWith("/demos/")) {
            const topic = pathname.replace("/demos/", "").replace(/\//g, "");
            return {
                title: `Demo: ${topic}`,
                description: `The user is viewing an interactive ML demo page about ${topic}.`,
                topic,
                pathname,
            };
        }

        return {
            title: "ML / AI Mastery",
            description: "An interactive AI education platform covering Machine Learning and AI concepts.",
            topic: "general",
            pathname,
        };
    }, [pathname]);

    return (
        <PageContext.Provider value={pageContext}>
            {children}
        </PageContext.Provider>
    );
}

// ──────────────────────────────────────────────────────────────
// Hook
// ──────────────────────────────────────────────────────────────

export function usePageContext(): PageContextInfo | null {
    return useContext(PageContext);
}
