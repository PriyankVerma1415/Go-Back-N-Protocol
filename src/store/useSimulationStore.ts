import { create } from 'zustand';

export type PacketStatus = 'in-transit' | 'delivered' | 'waiting-ack' | 'lost' | 'retransmitted' | 'ack-in-transit' | 'ack-lost' | 'ack-delivered';

export interface PacketData {
  id: string; // unique identifier
  seq: number;
  status: PacketStatus;
  sentAt: number; // timestamp for tracking timeouts
  isAck: boolean;
}

export interface SimulationState {
  // Configuration
  windowSize: number;
  timeoutDuration: number;
  packetLossProb: number;
  ackLossProb: number;
  transmissionSpeed: number; // ms taken to travel
  isRunning: boolean;
  
  // State
  baseSeq: number; // oldest unacknowledged packet
  nextSeq: number; // next packet to be sent
  expectedSeq: number; // receiver's expected packet
  
  // In-flight
  packets: PacketData[];
  
  // Stats
  stats: {
    sent: number;
    delivered: number;
    lost: number;
    acksReceived: number;
    acksLost: number;
    retransmissions: number;
  };
  
  // Actions
  setWindowSize: (size: number) => void;
  setTimeoutDuration: (dur: number) => void;
  setPacketLossProb: (prob: number) => void;
  setAckLossProb: (prob: number) => void;
  setTransmissionSpeed: (speed: number) => void;
  
  startSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  sendWindow: () => void;
  sendSingle: () => void;
  
  // Simulation Loop Events
  tick: (currentTime: number) => void;
  handlePacketArrival: (id: string, currentTime: number) => void;
  handleAckArrival: (id: string) => void;
  simulatePacketLoss: (id: string) => void;
  simulateAckLoss: (id: string) => void;
}

const INITIAL_STATE = {
  windowSize: 4,
  timeoutDuration: 5000,
  packetLossProb: 0, // Out of 100
  ackLossProb: 0,
  transmissionSpeed: 3000,
  isRunning: false,
  baseSeq: 0,
  nextSeq: 0,
  expectedSeq: 0,
  packets: [],
  stats: {
    sent: 0,
    delivered: 0,
    lost: 0,
    acksReceived: 0,
    acksLost: 0,
    retransmissions: 0,
  }
};

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useSimulationStore = create<SimulationState>((set, get) => ({
  ...INITIAL_STATE,

  setWindowSize: (size) => set({ windowSize: size }),
  setTimeoutDuration: (dur) => set({ timeoutDuration: dur }),
  setPacketLossProb: (prob) => set({ packetLossProb: prob }),
  setAckLossProb: (prob) => set({ ackLossProb: prob }),
  setTransmissionSpeed: (speed) => set({ transmissionSpeed: speed }),

  startSimulation: () => set({ isRunning: true }),
  pauseSimulation: () => set({ isRunning: false }),
  resetSimulation: () => set({ ...INITIAL_STATE }),

  sendSingle: () => {
    const state = get();
    if (state.nextSeq < state.baseSeq + state.windowSize) {
      const newPacket: PacketData = {
        id: generateId(),
        seq: state.nextSeq,
        status: 'in-transit',
        sentAt: Date.now(),
        isAck: false,
      };
      
      const isRetransmission = state.packets.some(p => p.seq === state.nextSeq);

      set((s) => ({
        nextSeq: s.nextSeq + 1,
        packets: [...s.packets, newPacket],
        stats: {
          ...s.stats,
          sent: s.stats.sent + 1,
          retransmissions: s.stats.retransmissions + (isRetransmission ? 1 : 0)
        }
      }));
    }
  },

  sendWindow: () => {
    const state = get();
    const availableSlots = state.windowSize - (state.nextSeq - state.baseSeq);
    
    if (availableSlots > 0) {
      const newPackets: PacketData[] = [];
      let currentSeq = state.nextSeq;
      
      for (let i = 0; i < availableSlots; i++) {
        newPackets.push({
          id: generateId(),
          seq: currentSeq++,
          status: 'in-transit',
          sentAt: Date.now(),
          isAck: false,
        });
      }

      set((s) => ({
        nextSeq: currentSeq,
        packets: [...s.packets, ...newPackets],
        stats: {
          ...s.stats,
          sent: s.stats.sent + availableSlots
        }
      }));
    }
  },

  handlePacketArrival: (id, currentTime) => {
    const state = get();
    const packet = state.packets.find(p => p.id === id);
    
    if (!packet || packet.isAck || packet.status !== 'in-transit') return;

    // Simulate probabilistic loss
    if (Math.random() * 100 < state.packetLossProb) {
      set(s => ({
        packets: s.packets.map(p => p.id === id ? { ...p, status: 'lost' as PacketStatus } : p),
        stats: { ...s.stats, lost: s.stats.lost + 1 }
      }));
      return;
    }

    if (packet.seq === state.expectedSeq) {
      // Packet is the expected one
      const ackPacket: PacketData = {
        id: generateId(),
        seq: packet.seq,
        status: 'ack-in-transit',
        sentAt: currentTime,
        isAck: true,
      };

      set(s => ({
        expectedSeq: s.expectedSeq + 1,
        packets: [...s.packets.map(p => p.id === id ? { ...p, status: 'delivered' as PacketStatus } : p), ackPacket],
        stats: { ...s.stats, delivered: s.stats.delivered + 1 }
      }));
    } else {
      // Discard out-of-order packet (Go-Back-N behavior)
      // We'll mark it as lost/discarded for visual purposes
      set(s => ({
        packets: s.packets.map(p => p.id === id ? { ...p, status: 'lost' as PacketStatus } : p)
      }));
    }
  },

  handleAckArrival: (id) => {
    const state = get();
    const ack = state.packets.find(p => p.id === id);
    
    if (!ack || !ack.isAck || ack.status !== 'ack-in-transit') return;

    if (Math.random() * 100 < state.ackLossProb) {
      set(s => ({
        packets: s.packets.map(p => p.id === id ? { ...p, status: 'ack-lost' as PacketStatus } : p),
        stats: { ...s.stats, acksLost: s.stats.acksLost + 1 }
      }));
      return;
    }

    set(s => {
      // Cumulative ACK: acknowledge this packet and all before it
      const newBase = Math.max(s.baseSeq, ack.seq + 1);
      
      return {
        baseSeq: newBase,
        packets: s.packets.map(p => p.id === id ? { ...p, status: 'ack-delivered' as PacketStatus } : p),
        stats: { ...s.stats, acksReceived: s.stats.acksReceived + 1 }
      };
    });
  },

  tick: (currentTime) => {
    const state = get();
    if (!state.isRunning) return;

    let needsRetransmission = false;
    let retransmitFromSeq = -1;

    // Check timeouts for unacknowledged packets (only the latest transmission)
    let latestBasePacket = null;
    for (let i = state.packets.length - 1; i >= 0; i--) {
      const p = state.packets[i];
      if (!p.isAck && p.seq === state.baseSeq) {
        latestBasePacket = p;
        break;
      }
    }

    if (latestBasePacket && (currentTime - latestBasePacket.sentAt > state.timeoutDuration)) {
      needsRetransmission = true;
      retransmitFromSeq = state.baseSeq;
    }

    if (needsRetransmission && retransmitFromSeq !== -1) {
      // Mark all packets from baseSeq to nextSeq-1 as lost visually (if not already), 
      // then retransmit them.
      const newPackets: PacketData[] = [];
      let currentSeq = retransmitFromSeq;
      
      const numToRetransmit = state.nextSeq - retransmitFromSeq;
      
      for (let i = 0; i < numToRetransmit; i++) {
        newPackets.push({
          id: generateId(),
          seq: currentSeq++,
          status: 'retransmitted',
          sentAt: currentTime,
          isAck: false,
        });
      }

      set(s => ({
        // We might want to remove or hide old packets to prevent clutter, 
        // or just let them fade out in UI. We'll keep them but marked as lost.
        packets: [...s.packets.map(p => (!p.isAck && p.seq >= retransmitFromSeq && p.seq < s.nextSeq) ? { ...p, status: 'lost' as PacketStatus } : p), ...newPackets],
        stats: {
          ...s.stats,
          retransmissions: s.stats.retransmissions + numToRetransmit,
          sent: s.stats.sent + numToRetransmit
        }
      }));
    }
  },
  
  simulatePacketLoss: (id) => {
      set(s => ({
          packets: s.packets.map(p => p.id === id ? { ...p, status: (p.isAck ? 'ack-lost' : 'lost') as PacketStatus } : p)
      }));
  },
  simulateAckLoss: (id) => {
      set(s => ({
          packets: s.packets.map(p => p.id === id ? { ...p, status: 'ack-lost' as PacketStatus } : p)
      }));
  }
}));
