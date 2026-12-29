import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  DEMO_FIXTURES,
  type ComparacionResponse,
  type DemoScenarioKey,
} from './contracts';

export type ViewStatusMode = 'ready' | 'loading' | 'error' | 'empty';

interface DemoContextValue {
  scenario: DemoScenarioKey;
  setScenario: (key: DemoScenarioKey) => void;
  statusMode: ViewStatusMode;
  setStatusMode: (mode: ViewStatusMode) => void;
  currentComparison: ComparacionResponse;
  history: ComparacionResponse[];
  saveToHistory: (comp: ComparacionResponse) => void;
  recalculateHistoryItem: (comparacionId: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

const INITIAL_HISTORY: ComparacionResponse[] = [
  {
    ...DEMO_FIXTURES['escenario-5000'],
    comparacionId: 'hist-init-2',
    creadaEn: '2026-12-23T18:15:00-05:00',
  },
  {
    ...DEMO_FIXTURES['escenario-1000'],
    comparacionId: 'hist-init-1',
    creadaEn: '2026-12-22T10:45:00-05:00',
  },
];

export function DemoProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenarioState] =
    useState<DemoScenarioKey>('escenario-1000');
  const [statusMode, setStatusMode] = useState<ViewStatusMode>('ready');
  const [history, setHistory] =
    useState<ComparacionResponse[]>(INITIAL_HISTORY);

  const setScenario = (key: DemoScenarioKey) => {
    setScenarioState(key);
    setStatusMode('ready');
  };

  const currentComparison = DEMO_FIXTURES[scenario];

  const saveToHistory = (comp: ComparacionResponse) => {
    const copy: ComparacionResponse = {
      ...structuredClone(comp),
      comparacionId: `hist-${Date.now()}`,
      creadaEn: new Date().toISOString(),
    };
    setHistory((prev) => [copy, ...prev]);
  };

  const recalculateHistoryItem = (comparacionId: string) => {
    const original = history.find((h) => h.comparacionId === comparacionId);
    if (!original) return;
    const nextVersion = original.version + 1;
    const recalc: ComparacionResponse = {
      ...structuredClone(original),
      comparacionId: `hist-${Date.now()}`,
      creadaEn: new Date().toISOString(),
      version: nextVersion,
      origenId: original.comparacionId,
    };
    setHistory((prev) => [recalc, ...prev]);
  };

  return (
    <DemoContext.Provider
      value={{
        scenario,
        setScenario,
        statusMode,
        setStatusMode,
        currentComparison,
        history,
        saveToHistory,
        recalculateHistoryItem,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDemoContext(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error('useDemoContext debe usarse dentro de DemoProvider');
  }
  return ctx;
}
