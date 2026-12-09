import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { StudyTrackId } from '../types';
import { settingsService } from '../storage';
import { useAuth } from './AuthContext';

export interface StudyTrackMeta {
  id: StudyTrackId;
  icon: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  accent: string;
  accentSoft: string;
  methodLabel: string;
}

export const STUDY_TRACKS: Record<StudyTrackId, StudyTrackMeta> = {
  'AI-200': {
    id: 'AI-200',
    icon: '☁️',
    label: 'Azure AI-200',
    shortLabel: 'AI-200',
    subtitle: 'App & Agent Developer',
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.14)',
    methodLabel: '30% Apostila · 70% Questões',
  },
  'AI-103': {
    id: 'AI-103',
    icon: '🧠',
    label: 'Azure AI-103',
    shortLabel: 'AI-103',
    subtitle: 'Designing AI Solutions',
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.14)',
    methodLabel: '30% Apostila · 70% Questões',
  },
  ITALIANO: {
    id: 'ITALIANO',
    icon: '🇮🇹',
    label: 'Italiano',
    shortLabel: 'Italiano',
    subtitle: 'Do Zero (A0 → A2)',
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.14)',
    methodLabel: '40% Leitura i+1 · 60% Contexto',
  },
};

export const STUDY_TRACK_LIST: StudyTrackMeta[] = [
  STUDY_TRACKS['AI-200'],
  STUDY_TRACKS['AI-103'],
  STUDY_TRACKS.ITALIANO,
];

const STORAGE_KEY = 'safezone-active-track';

export function isValidStudyTrack(value: unknown): value is StudyTrackId {
  return value === 'AI-200' || value === 'AI-103' || value === 'ITALIANO';
}

function readTrackFromUrl(): StudyTrackId | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('track') ?? params.get('exam');
    return isValidStudyTrack(raw) ? raw : null;
  } catch {
    return null;
  }
}

function readTrackFromStorage(): StudyTrackId | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return isValidStudyTrack(raw) ? raw : null;
  } catch {
    return null;
  }
}

function resolveInitialTrack(): StudyTrackId {
  return readTrackFromUrl() ?? readTrackFromStorage() ?? 'AI-200';
}

interface StudyTrackContextValue {
  activeTrack: StudyTrackId;
  trackMeta: StudyTrackMeta;
  setActiveTrack: (track: StudyTrackId) => void;
}

const StudyTrackContext = createContext<StudyTrackContextValue | undefined>(undefined);

export function StudyTrackProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [activeTrack, setActiveTrackState] = useState<StudyTrackId>(resolveInitialTrack);

  useEffect(() => {
    if (!user) return;
    const urlTrack = readTrackFromUrl();
    const storedTrack = readTrackFromStorage();

    if (urlTrack) {
      try {
        localStorage.setItem(STORAGE_KEY, urlTrack);
      } catch {
        // ignore storage errors
      }
      return;
    }

    if (storedTrack) return;

    let active = true;
    void settingsService
      .get()
      .then((settings) => {
        if (!active || !settings) return;
        const candidate = settings.activeTrack ?? settings.targetExam;
        if (isValidStudyTrack(candidate)) {
          setActiveTrackState(candidate);
          try {
            localStorage.setItem(STORAGE_KEY, candidate);
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [user]);

  const setActiveTrack = useCallback(
    (track: StudyTrackId) => {
      setActiveTrackState(track);
      try {
        localStorage.setItem(STORAGE_KEY, track);
      } catch {
        // ignore storage errors
      }
      if (user) {
        void settingsService.update({ targetExam: track, activeTrack: track }).catch(() => undefined);
      }
    },
    [user]
  );

  return (
    <StudyTrackContext.Provider
      value={{
        activeTrack,
        trackMeta: STUDY_TRACKS[activeTrack],
        setActiveTrack,
      }}
    >
      {children}
    </StudyTrackContext.Provider>
  );
}

export function useStudyTrack(): StudyTrackContextValue {
  const context = useContext(StudyTrackContext);
  if (!context) {
    throw new Error('useStudyTrack deve ser usado dentro de um StudyTrackProvider');
  }
  return context;
}
