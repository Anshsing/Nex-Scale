"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.coordinator = exports.DistributedCoordinator = void 0;
const events_1 = require("events");
class DistributedCoordinator extends events_1.EventEmitter {
    workers = new Map();
    constructor() {
        super();
        // Register default worker nodes (can scale horizontally)
        this.registerWorker('worker-alpha', 'Worker 1 (us-east)', '10.0.1.12');
        this.registerWorker('worker-beta', 'Worker 2 (us-west)', '10.0.1.18');
        this.registerWorker('worker-gamma', 'Worker 3 (eu-central)', '10.0.2.45');
    }
    registerWorker(id, name, host) {
        this.workers.set(id, {
            id,
            name,
            host,
            status: 'idle',
            assignedVUs: 0,
            lastHeartbeat: Date.now(),
        });
    }
    getWorkers() {
        return Array.from(this.workers.values());
    }
    /**
     * Shards total virtual users across all healthy worker nodes
     */
    partitionWorkload(totalVUs) {
        const activeWorkers = this.getWorkers().filter((w) => w.status !== 'offline');
        if (activeWorkers.length === 0)
            return [];
        const baseVUs = Math.floor(totalVUs / activeWorkers.length);
        const remainder = totalVUs % activeWorkers.length;
        return activeWorkers.map((worker, index) => {
            const shardedVUs = baseVUs + (index < remainder ? 1 : 0);
            worker.assignedVUs = shardedVUs;
            worker.status = shardedVUs > 0 ? 'busy' : 'idle';
            return { workerId: worker.id, shardedVUs };
        });
    }
    resetWorkers() {
        this.workers.forEach((w) => {
            w.status = 'idle';
            w.assignedVUs = 0;
            w.lastHeartbeat = Date.now();
        });
    }
}
exports.DistributedCoordinator = DistributedCoordinator;
exports.coordinator = new DistributedCoordinator();
//# sourceMappingURL=distributed.js.map