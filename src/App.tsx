import { useEffect } from 'react';
import TopBar from './components/Layout/TopBar';
import LayersPanel from './components/LeftPanel/LayersPanel';
import PreviewCanvas from './components/CenterPanel/PreviewCanvas';
import TransportBar from './components/CenterPanel/TransportBar';
import RightPanel from './components/RightPanel/RightPanel';
import { ensureFontsLoaded } from './lib/fonts';
import './App.css';

function App() {
  useEffect(() => {
    ensureFontsLoaded();
  }, []);
  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <TopBar />
      <div className="flex-1 flex min-h-0">
        {/* Left layers panel */}
        <div className="w-60 shrink-0">
          <LayersPanel />
        </div>
        {/* Center preview + transport */}
        <div className="flex-1 flex flex-col min-w-0">
          <PreviewCanvas />
          <TransportBar />
        </div>
        {/* Right icon menu + panel */}
        <div className="w-[400px] shrink-0">
          <RightPanel />
        </div>
      </div>
    </div>
  );
}

export default App;
