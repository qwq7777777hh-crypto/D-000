
import React from 'react';
import { motion } from 'framer-motion';
import HUDFrame from '../components/HUDFrame';
import { useGeneData } from '../context/GeneContext';
import { AppView } from '../types';
import { playHighTechButton } from '../utils/audio';

const DnaDatabase: React.FC = () => {
  const { entries, setView } = useGeneData();

  const handleSelfOrganize = () => {
    playHighTechButton();
    setView(AppView.SPECTRAL);
  };

  return (
    <HUDFrame title="DNA DATABASE [DNA数据库]" subtitle="GLOBAL_SYNC_ACTIVE" className="md:translate-x-6">
      <div className="flex-1 flex flex-col space-y-2 md:space-y-4 min-h-0 h-full overflow-hidden">
        
        {/* Search & Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 px-0.5 shrink-0">
          <div className="relative w-full sm:w-1/2">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-500 pointer-events-none select-none opacity-50 scale-75 md:scale-100">⌕</div>
            <input 
              type="text" 
              placeholder="SEARCH_NODES..." 
              className="w-full bg-black/40 border border-purple-900/30 px-8 md:px-10 py-1.5 md:py-2 text-[9px] md:text-[10px] text-purple-400 focus:outline-none focus:border-purple-500 placeholder:text-purple-900 font-mono"
            />
          </div>
          <button 
            onClick={handleSelfOrganize}
            className="group relative border border-purple-500/30 px-4 md:px-6 py-1.5 md:py-2 overflow-hidden transition-all hover:border-purple-500"
          >
            <div className="absolute inset-0 bg-purple-600/5 group-hover:bg-purple-600/20" />
            <span className="relative text-[8px] md:text-[10px] font-bold tracking-[0.1em] md:tracking-[0.2em] text-purple-400 group-hover:text-white uppercase">
              SELF-ORGANIZE [自组织]
            </span>
          </button>
        </div>

        <div className="relative flex-1 flex flex-col border border-purple-900/50 bg-[#050505] rounded-sm overflow-hidden min-h-0">
          
          <div className="bg-purple-900/10 border-b border-purple-900/30 px-2 md:px-4 py-1.5 md:py-2 flex justify-between items-center shrink-0">
            <div className="flex items-center space-x-1.5">
              <div className="w-1 md:w-1.5 h-2.5 md:h-3 bg-purple-500 shadow-[0_0_8px_#a855f7]" />
              <span className="text-[7px] md:text-[9px] font-bold tracking-[0.2em] text-purple-500 uppercase">GENOME_FEED</span>
            </div>
            <div className="text-[6px] md:text-[8px] text-purple-900 font-mono hidden xs:flex items-center">
              LIVE_CONN
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-db-scrollbar relative">
            <table className="w-full text-left text-[9px] md:text-[10px] border-collapse relative z-10 table-fixed">
              <thead className="sticky top-0 z-20 bg-[#050505] border-b border-purple-900/60">
                <tr className="text-purple-600 font-bold uppercase tracking-widest bg-purple-950/20">
                  <th className="px-2 md:px-6 py-2 w-14 md:w-32 border-r border-purple-900/10">TIME</th>
                  <th className="px-3 md:px-6 py-2 w-20 md:w-48 border-r border-purple-900/10 hidden sm:table-cell">SOURCE</th>
                  <th className="px-2 md:px-6 py-2">SEQUENCE [序列]</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/10">
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-16 text-center">
                      <p className="text-purple-500 italic text-[9px] tracking-[0.4em] uppercase opacity-20">Awaiting Signal...</p>
                    </td>
                  </tr>
                ) : (
                  entries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-purple-900/10 group transition-all">
                      <td className="px-2 md:px-6 py-2 font-mono text-purple-900 border-r border-purple-900/10 align-top group-hover:text-purple-600">
                        {entry.timestamp.split(':').slice(1).join(':')}
                      </td>
                      <td className="px-3 md:px-6 py-2 font-bold text-purple-700/30 border-r border-purple-900/10 align-top hidden sm:table-cell">
                        <div className="truncate uppercase tracking-widest">{entry.originalText}</div>
                      </td>
                      <td className="px-2 md:px-6 py-2">
                        <div className="font-mono text-purple-300 break-all leading-[1.3] text-[8px] md:text-[10px] tracking-tight group-hover:text-white">
                          {entry.binaryStream}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-purple-900/5 border-t border-purple-900/30 px-2 md:px-4 py-1.5 shrink-0 flex items-center justify-between z-30">
            <div className="text-[6px] md:text-[8px] text-purple-900 font-bold uppercase tracking-[0.2em]">NODES: <span className="text-purple-500">{entries.length}</span></div>
            <div className="flex items-center space-x-1">
              <div className="w-1 h-1 bg-purple-500 rounded-full animate-pulse" />
              <span className="text-[6px] md:text-[7px] text-purple-900 font-mono">LIVE</span>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .custom-db-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-db-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-db-scrollbar::-webkit-scrollbar-thumb { background: rgba(168, 85, 247, 0.2); }
      `}</style>
    </HUDFrame>
  );
};

export default DnaDatabase;
