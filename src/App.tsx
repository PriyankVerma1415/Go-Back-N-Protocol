import { useSimulationLoop } from './hooks/useSimulationLoop';
import { ControlPanel } from './components/ControlPanel';
import { Dashboard } from './components/Dashboard';
import { VisualizationArena } from './components/VisualizationArena';
import { Network } from 'lucide-react';

function App() {
  useSimulationLoop();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-dark-bg text-slate-200">
      
      {/* Header */}
      <header className="h-14 border-b border-white/10 bg-dark-panel flex items-center px-6 justify-between z-40 relative shadow-md">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-accent-blue/20 rounded-md">
            <Network className="text-accent-blue" size={24} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Go-Back-N ARQ Simulator
          </h1>
        </div>
        <div className="text-sm text-slate-500 font-medium tracking-wide">
          Interactive Network Protocol Visualization
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left/Center: Arena + Controls */}
        <div className="flex flex-col flex-1 relative">
          <VisualizationArena />
          <ControlPanel />
        </div>

        {/* Right: Dashboard */}
        <Dashboard />

      </div>
    </div>
  );
}

export default App;
