export type State = string;
export type Action = "UP" | "DOWN" | "LEFT" | "RIGHT";
export const ACTIONS: Action[] = ["UP", "DOWN", "LEFT", "RIGHT"];

export class QLearningAgent {
    qTable: Record<string, Record<Action, number>>;
    learningRate: number;
    discountFactor: number;
    epsilon: number;
    minEpsilon: number;
    epsilonDecay: number;

    constructor(learningRate = 0.5, discountFactor = 0.95, epsilon = 1.0) {
        this.qTable = {};
        this.learningRate = learningRate;
        this.discountFactor = discountFactor;
        this.epsilon = epsilon;
        this.minEpsilon = 0.05;
        this.epsilonDecay = 0.995;
    }

    getQ(state: State, action: Action): number {
        if (!this.qTable[state]) this.initState(state);
        return this.qTable[state][action];
    }

    initState(state: State) {
        this.qTable[state] = { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 };
    }

    chooseAction(state: State): Action {
        if (!this.qTable[state]) this.initState(state);

        // Epsilon-greedy: explore with probability epsilon
        if (Math.random() < this.epsilon) {
            return ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
        }

        // Exploit: pick action with highest Q value
        let bestAction: Action = "UP";
        let maxQ = -Infinity;
        // Shuffle to break ties randomly
        const shuffled = [...ACTIONS].sort(() => Math.random() - 0.5);
        shuffled.forEach(a => {
            const q = this.qTable[state][a];
            if (q > maxQ) {
                maxQ = q;
                bestAction = a;
            }
        });
        return bestAction;
    }

    update(state: State, action: Action, reward: number, nextState: State) {
        if (!this.qTable[state]) this.initState(state);
        if (!this.qTable[nextState]) this.initState(nextState);

        const currentQ = this.getQ(state, action);

        // Max Q for next state
        let maxNextQ = -Infinity;
        ACTIONS.forEach(a => {
            const q = this.getQ(nextState, a);
            if (q > maxNextQ) maxNextQ = q;
        });

        // Q-learning update rule
        const newQ = currentQ + this.learningRate * (reward + this.discountFactor * maxNextQ - currentQ);
        this.qTable[state][action] = newQ;
    }

    // Decay epsilon after each episode so the agent explores less over time
    decayEpsilon() {
        this.epsilon = Math.max(this.minEpsilon, this.epsilon * this.epsilonDecay);
    }
}
