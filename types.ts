
export interface GeneEntry {
  id: string;
  timestamp: string;
  originalText: string;
  binaryStream: string;
}

export enum AppView {
  ENCODING = 'ENCODING',
  DATABASE = 'DATABASE',
  SPECTRAL = 'SPECTRAL'
}
