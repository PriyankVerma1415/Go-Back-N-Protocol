import React from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { Play, Pause, RotateCcw, Send, FastForward } from 'lucide-react';

export const ControlPanel: React.FC = () => {
  const store = useSimulationStore();

  return (
    <div className="bg-dark-panel border-t border-white/10 p-4 flex flex-col gap-4 shadow-xl z-30">
      <div className="flex items-center justify-between">
        
        {/* Playback Controls */}
        <div className="flex items-center gap-3 bg-dark-bg p-2 rounded-lg border border-white/5">
          <button 
            onClick={store.isRunning ? store.pauseSimulation : store.startSimulation}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${store.isRunning ? 'bg-warning-yellow/20 text-warning-yellow hover:bg-warning-yellow/30' : 'bg-success-green/20 text-success-green hover:bg-success-green/30'}`}
          >
            {store.isRunning ? <Pause size={18} /> : <Play size={18} />}
            {store.isRunning ? 'Pause' : 'Start'}
          </button>
          
          <button 
            onClick={store.resetSimulation}
            className="flex items-center gap-2 px-4 py-2 rounded-md font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
          >
            <RotateCcw size={18} />
            Reset
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button 
            onClick={store.sendSingle}
            disabled={store.nextSeq >= store.baseSeq + store.windowSize}
            className="flex items-center gap-2 px-4 py-2 rounded-md font-medium bg-accent-blue/20 text-accent-blue hover:bg-accent-blue/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
            Send 1 Packet
          </button>
          <button 
            onClick={store.sendWindow}
            disabled={store.nextSeq >= store.baseSeq + store.windowSize}
            className="flex items-center gap-2 px-4 py-2 rounded-md font-medium bg-accent-blue text-white hover:bg-accent-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-accent-blue/20"
          >
            <FastForward size={18} />
            Send Full Window
          </button>
        </div>
      </div>

      {/* Sliders & Configurations */}
      <div className="grid grid-cols-5 gap-6 mt-2 text-sm">
        
        <div className="flex flex-col gap-2">
          <label className="text-slate-400 flex justify-between">
            <span>Window Size</span>
            <span className="text-white font-mono">{store.windowSize}</span>
          </label>
          <input 
            type="range" min="1" max="10" step="1" 
            value={store.windowSize} 
            onChange={(e) => store.setWindowSize(parseInt(e.target.value))}
            className="accent-accent-blue"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-slate-400 flex justify-between">
            <span>Timeout (ms)</span>
            <span className="text-white font-mono">{store.timeoutDuration}</span>
          </label>
          <input 
            type="range" min="2000" max="15000" step="500" 
            value={store.timeoutDuration} 
            onChange={(e) => store.setTimeoutDuration(parseInt(e.target.value))}
            className="accent-warning-yellow"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-slate-400 flex justify-between">
            <span>Speed (ms to cross)</span>
            <span className="text-white font-mono">{store.transmissionSpeed}</span>
          </label>
          <input 
            type="range" min="1000" max="10000" step="500" 
            value={store.transmissionSpeed} 
            onChange={(e) => store.setTransmissionSpeed(parseInt(e.target.value))}
            className="accent-success-green"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-slate-400 flex justify-between">
            <span>Data Loss %</span>
            <span className="text-white font-mono">{store.packetLossProb}%</span>
          </label>
          <input 
            type="range" min="0" max="50" step="1" 
            value={store.packetLossProb} 
            onChange={(e) => store.setPacketLossProb(parseInt(e.target.value))}
            className="accent-error-red"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-slate-400 flex justify-between">
            <span>ACK Loss %</span>
            <span className="text-white font-mono">{store.ackLossProb}%</span>
          </label>
          <input 
            type="range" min="0" max="50" step="1" 
            value={store.ackLossProb} 
            onChange={(e) => store.setAckLossProb(parseInt(e.target.value))}
            className="accent-error-red"
          />
        </div>

      </div>

      {/* Educational Warnings */}
      {store.timeoutDuration < store.transmissionSpeed * 2 && (
        <div className="mt-4 p-3 bg-warning-yellow/10 border border-warning-yellow/30 rounded-lg flex items-start gap-3">
          <div className="text-warning-yellow mt-0.5">⚠️</div>
          <div className="text-sm text-slate-300">
            <strong className="text-warning-yellow">Premature Timeout Warning:</strong> Your Timeout ({store.timeoutDuration}ms) is less than the Round Trip Time ({store.transmissionSpeed * 2}ms). 
            Packets will timeout and retransmit before their ACKs can possibly return! This accurately demonstrates what happens in real networks when timeouts are configured too aggressively.
          </div>
        </div>
      )}

    </div>
  );
};
