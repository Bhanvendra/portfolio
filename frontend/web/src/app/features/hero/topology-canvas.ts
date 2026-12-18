import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  signal,
  viewChild,
} from '@angular/core';

export type NodeId = 'client' | 'gateway' | 'kafka' | 'redis' | 'mysql' | 'fabric';

export interface TopologyNode {
  id: NodeId;
  code: string;
  label: string;
  metric: string;
  detail: string;
  status: string;
  nx: number; // normalized 0..1
  ny: number; // normalized 0..1
  tone: 'ice' | 'cobalt' | 'amber';
}

interface TopologyEdge {
  from: NodeId;
  to: NodeId;
  curve: number; // perpendicular offset factor
  tone: 'ice' | 'cobalt' | 'amber';
}

interface Packet {
  edgeIndex: number;
  t: number;
  speed: number;
}

const NODES: TopologyNode[] = [
  {
    id: 'client',
    code: 'CLT-01',
    label: 'CLIENT',
    metric: 'Angular · JWT / SSO',
    detail: 'OTP login, role-based access, hospital & shipment portals',
    status: 'NOMINAL',
    nx: 0.16,
    ny: 0.24,
    tone: 'ice',
  },
  {
    id: 'gateway',
    code: 'API-GW',
    label: 'GATEWAY',
    metric: '50+ REST APIs',
    detail: 'Spring Boot microservices, JUnit CI/CD & OAuth 2.0 security',
    status: 'ONLINE',
    nx: 0.5,
    ny: 0.22,
    tone: 'cobalt',
  },
  {
    id: 'fabric',
    code: 'HLF-01',
    label: 'FABRIC',
    metric: 'CryoTrack Ledger',
    detail: 'Hyperledger Fabric chaincode for custody & cold-chain checkpoints',
    status: 'SYNCED',
    nx: 0.84,
    ny: 0.24,
    tone: 'ice',
  },
  {
    id: 'redis',
    code: 'RDS-01',
    label: 'REDIS',
    metric: '26s → 940ms (96%)',
    detail: '@Cacheable hot path · TTL 300s · 96.4% cache hit ratio',
    status: 'HOT HIT',
    nx: 0.22,
    ny: 0.62,
    tone: 'ice',
  },
  {
    id: 'kafka',
    code: 'KFK-01',
    label: 'KAFKA',
    metric: 'Event Mesh + DLQ',
    detail: 'Claims producers/consumers, Airflow DAGs & PostgreSQL marts',
    status: 'STREAMING',
    nx: 0.78,
    ny: 0.62,
    tone: 'cobalt',
  },
  {
    id: 'mysql',
    code: 'SQL-08',
    label: 'MYSQL',
    metric: '4.8M+ Indexed Rows',
    detail: 'Composite indexes replacing full-table scans · ELK / Grafana RCA',
    status: 'INDEXED',
    nx: 0.5,
    ny: 0.78,
    tone: 'amber',
  },
];

const EDGES: TopologyEdge[] = [
  { from: 'client', to: 'gateway', curve: -0.14, tone: 'ice' },
  { from: 'gateway', to: 'redis', curve: -0.14, tone: 'ice' },
  { from: 'gateway', to: 'kafka', curve: 0.14, tone: 'cobalt' },
  { from: 'gateway', to: 'fabric', curve: -0.14, tone: 'ice' },
  { from: 'gateway', to: 'mysql', curve: 0.04, tone: 'amber' },
  { from: 'redis', to: 'mysql', curve: 0.16, tone: 'ice' },
  { from: 'kafka', to: 'mysql', curve: -0.16, tone: 'cobalt' },
];

const INITIAL_PACKETS: Packet[] = [
  { edgeIndex: 0, t: 0.1, speed: 0.0065 },
  { edgeIndex: 0, t: 0.62, speed: 0.0065 },
  { edgeIndex: 1, t: 0.25, speed: 0.008 },
  { edgeIndex: 1, t: 0.76, speed: 0.008 },
  { edgeIndex: 2, t: 0.18, speed: 0.0055 },
  { edgeIndex: 2, t: 0.68, speed: 0.0055 },
  { edgeIndex: 3, t: 0.4, speed: 0.005 },
  { edgeIndex: 4, t: 0.3, speed: 0.0042 },
  { edgeIndex: 5, t: 0.5, speed: 0.0052 },
  { edgeIndex: 6, t: 0.2, speed: 0.0058 },
];

@Component({
  selector: 'app-topology-canvas',
  template: `
    <div class="topology-shell" role="region" aria-label="Interactive distributed systems topology">
      <div class="topology-topbar">
        <div class="topology-top-left">
          <span class="topo-dot" aria-hidden="true"></span>
          <span class="mono-xs">TOPOLOGY.LIVE // PRODUCTION MESH</span>
        </div>
        <span class="mono-xs topo-dim">HOVER OR SELECT NODE</span>
      </div>

      <div #stage class="topology-stage">
        <canvas #canvas class="topology-canvas" aria-hidden="true"></canvas>

        @for (node of nodes; track node.id) {
          <button
            type="button"
            class="topo-node"
            [class.active]="activeId() === node.id"
            [class.connected]="isConnected(node.id)"
            [class.tone-amber]="node.tone === 'amber'"
            [class.tone-cobalt]="node.tone === 'cobalt'"
            [style.left.%]="node.nx * 100"
            [style.top.%]="node.ny * 100"
            [attr.aria-pressed]="activeId() === node.id"
            (mouseenter)="selectNode(node.id)"
            (focus)="selectNode(node.id)"
            (click)="selectNode(node.id)"
          >
            <span class="topo-node-ring" aria-hidden="true"></span>
            <span class="topo-node-core" aria-hidden="true"></span>
            <span class="topo-node-label">{{ node.label }}</span>
          </button>
        }
      </div>

      <div class="topology-readout" aria-live="polite">
        <div class="readout-head">
          <span class="readout-code">{{ activeNode().code }} · {{ activeNode().label }}</span>
          <span class="readout-metric" [class.amber]="activeNode().tone === 'amber'">
            {{ activeNode().metric }}
          </span>
        </div>
        <div class="readout-sub">
          <span>{{ activeNode().detail }}</span>
          <span class="readout-status">{{ activeNode().status }}</span>
        </div>
      </div>
    </div>
  `,
})
export class TopologyCanvas implements AfterViewInit, OnDestroy {
  readonly nodes = NODES;
  readonly activeId = signal<NodeId>('redis');

  readonly activeNode = computed(
    () => this.nodes.find((n) => n.id === this.activeId()) ?? this.nodes[3],
  );

  private readonly stageRef = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  private ctx: CanvasRenderingContext2D | null = null;
  private resizeObserver?: ResizeObserver;
  private rafId: number | null = null;
  private width = 560;
  private height = 340;
  private dpr = 1;
  private reducedMotion = false;
  private packets: Packet[] = INITIAL_PACKETS.map((p) => ({ ...p }));
  private motionQuery?: MediaQueryList;

  private readonly onMotionChange = (e: MediaQueryListEvent): void => {
    this.reducedMotion = e.matches;
    if (this.reducedMotion) {
      this.stopLoop();
      this.drawFrame();
    } else {
      this.startLoop();
    }
  };

  isConnected(id: NodeId): boolean {
    const active = this.activeId();
    if (id === active) return true;
    return EDGES.some(
      (edge) => (edge.from === active && edge.to === id) || (edge.to === active && edge.from === id),
    );
  }

  selectNode(id: NodeId): void {
    this.activeId.set(id);
    if (this.reducedMotion) {
      this.drawFrame();
    }
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef()?.nativeElement;
    const stage = this.stageRef()?.nativeElement;
    if (!canvas || !stage) return;

    this.ctx = canvas.getContext('2d');
    if (typeof window !== 'undefined' && window.matchMedia) {
      this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.motionQuery.matches;
      this.motionQuery.addEventListener?.('change', this.onMotionChange);
    }

    this.resizeCanvas();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.resizeCanvas();
        if (this.reducedMotion) this.drawFrame();
      });
      this.resizeObserver.observe(stage);
    }

    this.drawFrame();
    if (!this.reducedMotion) {
      this.startLoop();
    }
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef()?.nativeElement;
    const stage = this.stageRef()?.nativeElement;
    if (!canvas || !stage || !this.ctx) return;

    const rect = stage.getBoundingClientRect();
    this.width = Math.max(240, Math.round(rect.width));
    this.height = Math.max(220, Math.round(rect.height));
    this.dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);

    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    const tick = () => {
      for (const packet of this.packets) {
        packet.t = (packet.t + packet.speed) % 1;
      }
      this.drawFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private getNodePoint(id: NodeId): { x: number; y: number } {
    const node = this.nodes.find((n) => n.id === id) ?? this.nodes[0];
    return { x: node.nx * this.width, y: node.ny * this.height };
  }

  private getControlPoint(
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    curve: number,
  ): { x: number; y: number } {
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return { x: mx - dy * curve, y: my + dx * curve };
  }

  private quadPoint(
    p1: { x: number; y: number },
    cp: { x: number; y: number },
    p2: { x: number; y: number },
    t: number,
  ): { x: number; y: number } {
    const u = 1 - t;
    return {
      x: u * u * p1.x + 2 * u * t * cp.x + t * t * p2.x,
      y: u * u * p1.y + 2 * u * t * cp.y + t * t * p2.y,
    };
  }

  private edgeColor(tone: TopologyEdge['tone'], alpha: number): string {
    if (tone === 'amber') return `rgba(253, 186, 116, ${alpha})`;
    if (tone === 'cobalt') return `rgba(96, 165, 250, ${alpha})`;
    return `rgba(125, 211, 252, ${alpha})`;
  }

  private drawFrame(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle concentric orbital radar rings
    const cx = w * 0.5;
    const cy = h * 0.48;
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.06)';
    ctx.lineWidth = 1;
    for (const r of [0.22, 0.36, 0.5]) {
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * r * 1.15, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle crosshair coordinate ticks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();

    const active = this.activeId();

    // Draw Bézier edges
    for (const edge of EDGES) {
      const p1 = this.getNodePoint(edge.from);
      const p2 = this.getNodePoint(edge.to);
      const cp = this.getControlPoint(p1, p2, edge.curve);
      const hot = edge.from === active || edge.to === active;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(cp.x, cp.y, p2.x, p2.y);
      ctx.strokeStyle = this.edgeColor(edge.tone, hot ? 0.62 : 0.16);
      ctx.lineWidth = hot ? 1.8 : 1;
      if (!hot) ctx.setLineDash([4, 6]);
      else ctx.setLineDash([]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Draw animated glowing data packets
    for (const packet of this.packets) {
      const edge = EDGES[packet.edgeIndex];
      if (!edge) continue;
      const p1 = this.getNodePoint(edge.from);
      const p2 = this.getNodePoint(edge.to);
      const cp = this.getControlPoint(p1, p2, edge.curve);
      const hot = edge.from === active || edge.to === active;

      // Trail segments
      for (let i = 4; i >= 0; i--) {
        const tt = Math.max(0, packet.t - i * 0.022);
        const pt = this.quadPoint(p1, cp, p2, tt);
        const fade = (1 - i / 5) * (hot ? 0.95 : 0.45);
        const radius = i === 0 ? (hot ? 3.4 : 2.3) : 2.0 - i * 0.25;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(0.8, radius), 0, Math.PI * 2);
        ctx.fillStyle = this.edgeColor(edge.tone, fade);
        ctx.fill();
      }

      // Soft outer glow on packet head
      const head = this.quadPoint(p1, cp, p2, packet.t);
      const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, hot ? 14 : 9);
      glow.addColorStop(0, this.edgeColor(edge.tone, hot ? 0.55 : 0.24));
      glow.addColorStop(1, this.edgeColor(edge.tone, 0));
      ctx.beginPath();
      ctx.arc(head.x, head.y, hot ? 14 : 9, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();
    }
  }

  ngOnDestroy(): void {
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.motionQuery?.removeEventListener?.('change', this.onMotionChange);
  }
}
