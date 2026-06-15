import React from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { Packet } from './PacketNode';

export const VisualizationArena: React.FC = () => {
  const { windowSize, baseSeq, nextSeq, packets } = useSimulationStore();

  return (
    <div className="flex-1 relative flex items-center justify-between px-24 py-12 bg-dark-bg/50 border-b border-white/5 overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-dark-bg/0 to-transparent pointer-events-none" />

      {/* SENDER NODE */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-32 h-48 bg-dark-panel rounded-xl border border-white/10 shadow-2xl shadow-accent-blue/10 flex flex-col justify-between overflow-hidden relative">
          <div className="bg-accent-blue/20 p-2 text-center border-b border-white/5">
            <span className="text-sm font-semibold text-accent-blue">SENDER</span>
          </div>
          
          <div className="flex-1 p-3 flex flex-col gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Base Seq</span>
              <span className="text-white font-mono">{baseSeq}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Next Seq</span>
              <span className="text-white font-mono">{nextSeq}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Window</span>
              <span className="text-accent-blue font-mono">{nextSeq - baseSeq} / {windowSize}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 text-xs font-medium text-slate-400 uppercase tracking-widest">Client</div>
      </div>

      {/* LANES */}
      <div className="absolute top-1/2 left-64 right-64 h-[120px] -translate-y-1/2 flex flex-col justify-between pointer-events-none">
        {/* Data Lane Line */}
        <div className="relative w-full h-px bg-white/5 dashed-line">
           <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-slate-500 tracking-widest uppercase bg-dark-bg px-2">Data Transmission</div>
        </div>
        {/* ACK Lane Line */}
        <div className="relative w-full h-px bg-white/5 dashed-line">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-slate-500 tracking-widest uppercase bg-dark-bg px-2">Acknowledgement</div>
        </div>
      </div>

      {/* ACTIVE PACKETS */}
      <div className="absolute inset-0 pointer-events-none">
        {packets.map(packet => (
          <Packet key={packet.id} packet={packet} />
        ))}
      </div>

      {/* RECEIVER NODE */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-32 h-48 bg-dark-panel rounded-xl border border-white/10 shadow-2xl shadow-success-green/10 flex flex-col justify-between overflow-hidden relative">
          <div className="bg-success-green/20 p-2 text-center border-b border-white/5">
            <span className="text-sm font-semibold text-success-green">RECEIVER</span>
          </div>
          
          <div className="flex-1 p-3 flex flex-col gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Expected</span>
              <span className="text-white font-mono">{useSimulationStore(s => s.expectedSeq)}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 text-xs font-medium text-slate-400 uppercase tracking-widest">Server</div>
      </div>

    </div>
  );
};
