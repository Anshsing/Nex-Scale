import { EventEmitter } from 'events';
export interface TestWorkerNode {
    id: string;
    name: string;
    host: string;
    status: 'idle' | 'busy' | 'offline';
    assignedVUs: number;
    lastHeartbeat: number;
}
export declare class DistributedCoordinator extends EventEmitter {
    private workers;
    constructor();
    registerWorker(id: string, name: string, host: string): void;
    getWorkers(): TestWorkerNode[];
    /**
     * Shards total virtual users across all healthy worker nodes
     */
    partitionWorkload(totalVUs: number): {
        workerId: string;
        shardedVUs: number;
    }[];
    resetWorkers(): void;
}
export declare const coordinator: DistributedCoordinator;
//# sourceMappingURL=distributed.d.ts.map