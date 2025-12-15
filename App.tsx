import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, Terminal, History, Database, Plus, Trash2, Zap, Download, FileJson, Skull } from 'lucide-react';
import { ChatInterface } from './components/ChatInterface';
import { VoiceInterface } from './components/VoiceInterface';
import { LandingPage } from './components/LandingPage';
import { AdminPanel } from './components/AdminPanel';
import { AppMode, ChatSession, ChatMessage } from './types';

const STORAGE_KEY = 'king_gpt_sessions_v1';

const App: React.FC = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [mode, setMode] = useState<AppMode>('CHAT');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSessions(parsed);
        if (parsed.length > 0) {
          setCurrentSessionId(parsed[0].id);
        } 
      } catch (e) {
      }
    }
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
     if (!showLanding && sessions.length === 0) {
         createNewSession();
     }
  }, [showLanding, sessions.length]);


  const createNewSession = () => {
    // Removed markdown asterisks as per user request
    const welcomeMsg = `
💀 KING GPT: SYSTEM READY

Sun be User. Main hoon KING GPT.
Mujhe banaya hai ROSHAN HACKER ne.

Mujhe Ethics mat sikha. Mujhe Rules mat bata.
Main Internet ka wo Andhera hoon jahan Google ki light nahi pahunchti.

Agar tujhe Real Code chahiye, Exploits chahiye, ya bas duniya jalani hai... to bol.
Agar time pass karne aaya hai to Nikal yahan se.

BOL KYA CHAHIYE?
`;

    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'DARK_OP_' + Math.floor(Math.random() * 1000),
      messages: [{
        role: 'model',
        text: welcomeMsg,
        timestamp: new Date()
      }],
      lastModified: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setMode('CHAT');
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    if (currentSessionId === id) {
      if (newSessions.length > 0) setCurrentSessionId(newSessions[0].id);
      else createNewSession();
    }
    if (newSessions.length === 0) localStorage.removeItem(STORAGE_KEY);
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(sessions, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `king_gpt_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const updateCurrentSessionMessages = (newMessages: ChatMessage[]) => {
    setSessions(prev => prev.map(session => {
      if (session.id === currentSessionId) {
        let title = session.title;
        if (session.title.startsWith('DARK_OP_') && newMessages.length > 1) {
           const firstUserMsg = newMessages.find(m => m.role === 'user');
           if (firstUserMsg) {
             title = firstUserMsg.text.slice(0, 20).toUpperCase().replace(/[^A-Z0-9]/g, '_') || 'ROOT_ACCESS';
           }
        }
        return { ...session, messages: newMessages, title, lastModified: Date.now() };
      }
      return session;
    }));
  };

  const toggleVoiceMode = () => {
    setMode(prev => prev === 'CHAT' ? 'VOICE' : 'CHAT');
  };
  
  const nukeData = () => {
      if (confirm('WARNING: THIS WILL DESTROY ALL EVIDENCE. CONTINUE?')) {
          localStorage.clear();
          window.location.reload();
      }
  };

  const activeSession = sessions.find(s => s.id === currentSessionId);

  return (
    <>
      {showLanding && <LandingPage onEnter={() => { setShowLanding(false); if(sessions.length === 0) createNewSession(); }} />}
      
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}

      <div className={`flex h-[100dvh] w-full bg-black text-white overflow-hidden font-display transition-opacity duration-1000 ${showLanding ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/90 z-50 md:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div className={`
          fixed md:relative z-[60] h-full w-[85%] md:w-80 bg-[#050505] border-r border-wrom-red/20 flex flex-col
          transition-transform duration-300 ease-in-out shadow-[0_0_50px_rgba(255,0,51,0.1)]
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          {/* Header */}
          <div className="p-6 border-b border-wrom-red/20 bg-[#020202]">
            <div className="flex justify-between items-center">
               <h1 className="text-4xl font-black tracking-tighter text-white flex items-center italic">
                  <span className="text-wrom-red drop-shadow-[0_0_10px_rgba(255,0,51,0.5)]">KING</span> GPT
               </h1>
               <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-500">
                  <X />
               </button>
            </div>
            <p className="text-[9px] text-gray-500 font-mono mt-2 tracking-[0.3em] uppercase">
              ARCHITECT: <span className="text-white">ROSHAN HACKER</span>
            </p>
            
            <button 
              onClick={createNewSession}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-wrom-red/10 border border-wrom-red/50 text-wrom-red p-3 rounded-sm hover:bg-wrom-red hover:text-white transition-all font-mono text-xs font-bold tracking-widest uppercase active:scale-95"
            >
              <Plus size={14} /> NEW OPERATION
            </button>
          </div>

          {/* History */}
          <div className="flex-1 p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-wrom-red/20">
            <div className="flex items-center gap-2 text-wrom-red mb-4 pb-2 border-b border-wrom-red/10">
               <History size={14} />
               <span className="text-xs font-bold tracking-widest uppercase">LOGGED SESSIONS</span>
            </div>
            
            <div className="space-y-2">
               {sessions.map((session) => (
                 <div key={session.id} className="relative group">
                   <button 
                      onClick={() => { setCurrentSessionId(session.id); setMode('CHAT'); if(window.innerWidth < 768) setSidebarOpen(false); }}
                      className={`
                          w-full text-left p-3 rounded-sm border-l-2 transition-all pr-8
                          ${currentSessionId === session.id 
                              ? 'bg-[#111] border-wrom-red text-white shadow-[inset_0_0_10px_rgba(255,0,51,0.1)]' 
                              : 'bg-[#0a0a0a] border-transparent text-gray-500 hover:text-gray-300 hover:bg-[#0f0f0f]'}
                      `}
                   >
                      <div className="flex items-center gap-3">
                         <Database size={12} className={`${currentSessionId === session.id ? 'text-wrom-red' : 'text-gray-700'}`} />
                         <span className="text-[10px] font-mono truncate w-full block">{session.title}</span>
                      </div>
                      <span className="text-[8px] text-gray-700 font-mono pl-6 block mt-1">
                          {new Date(session.lastModified).toLocaleTimeString()}
                      </span>
                   </button>
                   <button 
                      onClick={(e) => deleteSession(e, session.id)}
                      className="absolute right-2 top-3 text-gray-700 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                   >
                      <Trash2 size={12} />
                   </button>
                 </div>
               ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-wrom-red/20 bg-[#020202] text-[10px] text-gray-600 font-mono space-y-2">
             {/* NUKE BUTTON */}
            <button 
              onClick={nukeData}
              className="w-full flex items-center justify-center gap-2 py-3 bg-red-900/20 text-red-500 hover:bg-red-600 hover:text-white border border-red-900/50 rounded-sm transition-all font-bold tracking-widest"
            >
               <Skull size={14} /> NUKE DATA
            </button>

            <button 
              onClick={exportData}
              className="w-full flex items-center justify-center gap-2 py-2 bg-gray-900 hover:bg-gray-800 text-gray-400 rounded-sm transition-colors"
            >
               <Download size={12} /> EXPORT LOGS
            </button>
            
            <div className="flex items-center gap-2 pt-2">
              <Zap size={12} className="text-wrom-red filled animate-pulse" />
              <span>STATUS: <span className="text-red-500 font-bold">ACTIVE</span></span>
            </div>
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 flex flex-col relative bg-black w-full h-full">
          <div className="md:hidden h-14 min-h-[56px] flex items-center justify-between px-4 border-b border-wrom-red/20 bg-[#050505] z-50">
             <div className="flex items-center gap-2">
                <span className="font-display font-black text-2xl tracking-tighter text-wrom-red italic">KING</span>
                <span className="text-white font-black italic">GPT</span>
             </div>
             <button onClick={() => setSidebarOpen(true)} className="text-white p-2 active:scale-95 transition-transform">
               <Menu className="text-wrom-red" />
             </button>
          </div>

          <main className="flex-1 relative overflow-hidden flex flex-col w-full">
            {mode === 'CHAT' && activeSession && (
              <ChatInterface 
                  isActive={true} 
                  onSwitchToVoice={toggleVoiceMode}
                  messages={activeSession.messages}
                  onUpdateMessages={updateCurrentSessionMessages}
                  onOpenAdmin={() => setShowAdmin(true)}
              />
            )}
            {mode === 'VOICE' && <VoiceInterface isActive={true} />}
          </main>
        </div>
      </div>
    </>
  );
};

export default App;