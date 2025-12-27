
import React, { createContext, useContext, useState, useEffect } from 'react';
import { GeneEntry, AppView } from '../types';

interface GeneContextType {
  entries: GeneEntry[];
  addEntry: (text: string) => void;
  currentView: AppView;
  setView: (view: AppView) => void;
  isGlobalPlaying: boolean;
  setIsGlobalPlaying: (playing: boolean) => void;
}

const GeneContext = createContext<GeneContextType | undefined>(undefined);

declare global {
  interface Window {
    firebaseDB: any;
  }
}

export const GeneProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [entries, setEntries] = useState<GeneEntry[]>([]);
  const [currentView, setView] = useState<AppView>(AppView.ENCODING);
  const [isGlobalPlaying, setIsGlobalPlaying] = useState(false);

  const textToBinary = (text: string) => {
    return text.split('').map(char => {
      return char.charCodeAt(0).toString(2).padStart(8, '0');
    }).join('');
  };

  useEffect(() => {
    if (!window.firebaseDB) return;
    const messagesRef = window.firebaseDB.ref('messages');
    
    const handleData = (snapshot: any) => {
      const data = snapshot.val();
      if (data) {
        const globalEntries: GeneEntry[] = Object.entries(data).map(([key, value]: [string, any]) => ({
          id: key,
          timestamp: new Date(value.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          originalText: value.text,
          binaryStream: textToBinary(value.text)
        })).reverse();
        setEntries(globalEntries);
      }
    };

    messagesRef.limitToLast(50).on('value', handleData);
    return () => messagesRef.off('value', handleData);
  }, []);

  const addEntry = (text: string) => {
    if (!window.firebaseDB) return;
    const messagesRef = window.firebaseDB.ref('messages');
    messagesRef.push({
      text: text,
      timestamp: Date.now()
    });
  };

  return (
    <GeneContext.Provider value={{ 
      entries, 
      addEntry, 
      currentView, 
      setView, 
      isGlobalPlaying, 
      setIsGlobalPlaying 
    }}>
      {children}
    </GeneContext.Provider>
  );
};

export const useGeneData = () => {
  const context = useContext(GeneContext);
  if (!context) throw new Error("useGeneData must be used within a GeneProvider");
  return context;
};
