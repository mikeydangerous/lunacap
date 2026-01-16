import React, { useState, useEffect } from 'react';
import { Send, Settings, CheckCircle2, List, ShieldAlert } from 'lucide-react';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('luna_token') || '');
  const [areaId, setAreaId] = useState(localStorage.getItem('luna_area_id') || '');
  const [taskText, setTaskText] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [showSettings, setShowSettings] = useState(!token || !areaId);
  const [areas, setAreas] = useState([]);

  useEffect(() => {
    localStorage.setItem('luna_token', token);
    localStorage.setItem('luna_area_id', areaId);
  }, [token, areaId]);

  const fetchAreas = async () => {
    if (!token) return;
    setStatus('loading');
    try {
      const response = await fetch('https://api.lunatask.app/v1/areas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAreas(data);
        setStatus('idle');
      } else {
        throw new Error('Failed to fetch');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  const createTask = async () => {
    if (!taskText || !token || !areaId) return;
    setStatus('loading');

    try {
      const response = await fetch('https://api.lunatask.app/v1/tasks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: taskText,
          area_id: areaId
        })
      });

      if (response.ok) {
        setStatus('success');
        setTaskText('');
        setTimeout(() => setStatus('idle'), 3000);
      } else {
        throw new Error('API Error');
      }
    } catch (err) {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black text-white p-4 font-sans overflow-hidden">
      {/* Watch Face Container */}
      <div className="w-[300px] h-[300px] rounded-full border-2 border-zinc-800 bg-zinc-900/50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        
        {showSettings ? (
          <div className="w-full flex flex-col gap-2 scale-90">
            <h2 className="text-xs font-bold text-blue-400 uppercase text-center mb-1">Configuration</h2>
            <input 
              type="password" 
              placeholder="API Token" 
              className="bg-zinc-800 border-none rounded-lg p-2 text-xs w-full"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <div className="flex gap-1">
              <input 
                type="text" 
                placeholder="Area ID" 
                className="bg-zinc-800 border-none rounded-lg p-2 text-xs flex-1"
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
              />
              <button onClick={fetchAreas} className="bg-zinc-700 p-2 rounded-lg">
                <List size={14} />
              </button>
            </div>
            
            {areas.length > 0 && (
              <div className="max-h-20 overflow-y-auto bg-zinc-800 rounded p-1 text-[10px]">
                {areas.map(a => (
                  <div key={a.id} onClick={() => setAreaId(a.id)} className="p-1 hover:bg-blue-600 cursor-pointer border-b border-zinc-700 last:border-0">
                    {a.name}
                  </div>
                ))}
              </div>
            )}

            <button 
              onClick={() => setShowSettings(false)}
              className="bg-blue-600 p-2 rounded-full text-xs font-bold mt-2"
            >
              Ready to Capture
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center gap-3">
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">LunaCap</div>
            
            <textarea
              className="w-full bg-transparent border-none text-center text-lg font-medium focus:ring-0 placeholder-zinc-700 resize-none h-24"
              placeholder="Quick Task..."
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              disabled={status === 'loading'}
            />

            <div className="flex gap-4 items-center">
              <button 
                onClick={() => setShowSettings(true)}
                className="p-3 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
              >
                <Settings size={20} />
              </button>

              <button 
                onClick={createTask}
                disabled={!taskText || status === 'loading'}
                className={`p-5 rounded-full transition-all ${
                  status === 'success' ? 'bg-green-600' : 
                  status === 'error' ? 'bg-red-600' : 
                  'bg-blue-600 active:scale-90'
                }`}
              >
                {status === 'loading' ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : status === 'success' ? (
                  <CheckCircle2 size={24} />
                ) : status === 'error' ? (
                  <ShieldAlert size={24} />
                ) : (
                  <Send size={24} />
                )}
              </button>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="absolute inset-0 bg-green-600/20 backdrop-blur-sm flex items-center justify-center pointer-events-none animate-pulse">
            <span className="text-sm font-bold">TASK ADDED</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
