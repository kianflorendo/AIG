export type Point = { x: number; y: number };

export class KMeans {
    k: number;
    maxIterations: number;
    centroids: Point[];

    constructor(k: number, maxIterations: number = 100) {
        this.k = k;
        this.maxIterations = maxIterations;
        this.centroids = [];
    }

    fit(data: Point[]): { assignments: number[]; iterations: number; centroids: Point[] } {
        if (data.length === 0) return { assignments: [], iterations: 0, centroids: [] };

        // 1. Initialize centroids randomly
        this.centroids = this.initializeCentroids(data);
        let assignments = new Array(data.length).fill(-1);
        let iterations = 0;
        let changed = true;

        while (changed && iterations < this.maxIterations) {
            changed = false;
            iterations++;

            // 2. Assign points to nearest centroid
            const newAssignments = data.map((p) => this.predict(p));

            // Check change
            for (let i = 0; i < data.length; i++) {
                if (newAssignments[i] !== assignments[i]) {
                    changed = true;
                    break;
                }
            }
            assignments = newAssignments;

            // 3. Update centroids
            if (changed) {
                this.updateCentroids(data, assignments);
            }
        }

        return { assignments, iterations, centroids: this.centroids };
    }

    /**
     * Initialize centroids for step-by-step mode.
     * Returns initial assignments (all -1).
     */
    initStep(data: Point[]): { assignments: number[]; centroids: Point[] } {
        if (data.length === 0) return { assignments: [], centroids: [] };
        this.centroids = this.initializeCentroids(data);
        const assignments = new Array(data.length).fill(-1);
        return { assignments, centroids: [...this.centroids.map(c => ({ ...c }))] };
    }

    /**
     * Run a single K-Means iteration.
     * Returns whether any assignments changed (i.e., not yet converged).
     */
    fitStep(data: Point[], prevAssignments: number[]): {
        assignments: number[];
        centroids: Point[];
        changed: boolean;
    } {
        // Assign points to nearest centroid
        const newAssignments = data.map((p) => this.predict(p));

        // Check change
        let changed = false;
        for (let i = 0; i < data.length; i++) {
            if (newAssignments[i] !== prevAssignments[i]) {
                changed = true;
                break;
            }
        }

        // Update centroids if changed
        if (changed) {
            this.updateCentroids(data, newAssignments);
        }

        return {
            assignments: newAssignments,
            centroids: this.centroids.map(c => ({ ...c })),
            changed,
        };
    }

    /**
     * Compute Within-Cluster Sum of Squares (WCSS / inertia) for elbow method.
     */
    computeInertia(data: Point[], assignments: number[]): number {
        let inertia = 0;
        data.forEach((p, i) => {
            const cluster = assignments[i];
            if (cluster >= 0 && cluster < this.centroids.length) {
                const c = this.centroids[cluster];
                inertia += (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
            }
        });
        return inertia;
    }

    /**
     * Run full K-Means and return inertia (for elbow method).
     */
    static computeElbow(data: Point[], kValues: number[]): { k: number; inertia: number }[] {
        return kValues.map(k => {
            const km = new KMeans(k);
            const result = km.fit(data);
            const inertia = km.computeInertia(data, result.assignments);
            return { k, inertia };
        });
    }

    predict(point: Point): number {
        let minDist = Infinity;
        let clusterIndex = -1;

        this.centroids.forEach((centroid, index) => {
            const dist = Math.hypot(point.x - centroid.x, point.y - centroid.y);
            if (dist < minDist) {
                minDist = dist;
                clusterIndex = index;
            }
        });

        return clusterIndex;
    }

    private initializeCentroids(data: Point[]): Point[] {
        const centroids: Point[] = [];
        const usedIndices = new Set<number>();

        // Randomly pick k unique points
        while (centroids.length < this.k) {
            const idx = Math.floor(Math.random() * data.length);
            if (!usedIndices.has(idx)) {
                usedIndices.add(idx);
                centroids.push({ ...data[idx] });
            }
        }
        return centroids;
    }

    private updateCentroids(data: Point[], assignments: number[]) {
        const sums = Array(this.k).fill(null).map(() => ({ x: 0, y: 0, count: 0 }));

        data.forEach((p, i) => {
            const cluster = assignments[i];
            if (cluster !== -1) {
                sums[cluster].x += p.x;
                sums[cluster].y += p.y;
                sums[cluster].count++;
            }
        });

        this.centroids = sums.map((sum) => {
            if (sum.count === 0) return { x: Math.random() * 100, y: Math.random() * 100 }; // Re-init if empty
            return { x: sum.x / sum.count, y: sum.y / sum.count };
        });
    }
}
