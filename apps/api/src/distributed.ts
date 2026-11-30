import { EventEmitter } from 'events';
import { ScenarioConfig, AggregatedRunResult, MetricSnapshot } from '@scalelab/shared-types';
import { StandaloneLoadRunner } from '@scalelab/k6-engine';

export interface TestWorkerNode {
  id: string;
  name: string;
  host: string;
  status: 'idle' | 'busy' | 'offline';
  assignedVUs: number;
  lastHeartbeat: number;
}

export class DistributedCoordinator extends EventEmitter {
  private workers: Map<string, TestWorkerNode> = new Map();

  constructor() {
    super();
    // Register default worker nodes (can scale horizontally)
    this.registerWorker('worker-alpha', 'Worker 1 (us-east)', '10.0.1.12');
    this.registerWorker('worker-beta', 'Worker 2 (us-west)', '10.0.1.18');
    this.registerWorker('worker-gamma', 'Worker 3 (eu-central)', '10.0.2.45');
  }

  public registerWorker(id: string, name: string, host: string) {
    this.workers.set(id, {
      id,
      name,
      host,
      status: 'idle',
      assignedVUs: 0,
      lastHeartbeat: Date.now(),
    });
  }

  public getWorkers(): TestWorkerNode[] {
    return Array.from(this.workers.values());
  }

  /**
   * Shards total virtual users across all healthy worker nodes
   */
  public partitionWorkload(totalVUs: number): { workerId: string; shardedVUs: number }[] {
    const activeWorkers = this.getWorkers().filter((w) => w.status !== 'offline');
    if (activeWorkers.length === 0) return [];

    const baseVUs = Math.floor(totalVUs / activeWorkers.length);
    const remainder = totalVUs % activeWorkers.length;

    return activeWorkers.map((worker, index) => {
      const shardedVUs = baseVUs + (index < remainder ? 1 : 0);
      worker.assignedVUs = shardedVUs;
      worker.status = shardedVUs > 0 ? 'busy' : 'idle';
      return { workerId: worker.id, shardedVUs };
    });
  }

  public resetWorkers() {
    this.workers.forEach((w) => {
      w.status = 'idle';
      w.assignedVUs = 0;
      w.lastHeartbeat = Date.now();
    });
  }
}

export const coordinator = new DistributedCoordinator();
