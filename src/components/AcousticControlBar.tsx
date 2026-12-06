import React from 'react';
import {
  RespiratoryManeuver,
  StethoscopeFilterMode
} from '../services/cardiacAudioEngine';
import { Play, Square, Volume2, Sliders } from 'lucide-react';

interface AcousticControlBarProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  bpm: number;
  onChangeBpm: (bpm: number) => void;
  stethoscopeMode: StethoscopeFilterMode;
  onChangeStethoscopeMode: (mode: StethoscopeFilterMode) => void;
  maneuver: RespiratoryManeuver;
  onChangeManeuver: (maneuver: RespiratoryManeuver) => void;
  spatialExploration: boolean;
  onToggleSpatialExploration: (spatial: boolean) => void;
}

export const AcousticControlBar: React.FC<AcousticControlBarProps> = ({
  isPlaying,
  onTogglePlay,
  bpm,
  onChangeBpm,
  stethoscopeMode,
  onChangeStethoscopeMode,
  maneuver,
  onChangeManeuver,
  spatialExploration,
  onToggleSpatialExploration
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3.5">
      {/* Primary Action Row: Play Sound + Spatial Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onTogglePlay}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              isPlaying
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                Arrêter l’écoute
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Écouter le bruit cardiaque
              </>
            )}
          </button>

          <div className="hidden sm:flex flex-col">
            <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              {isPlaying ? '● TRANSMISSION AUDIO ACTIVE' : '■ EN ATTENTE D’ÉCOUTE'}
            </span>
            <span className="text-[11px] text-slate-500">
              Utilisez un casque ou des écouteurs pour percevoir les basses fréquences (B3, B4, roulement)
            </span>
          </div>
        </div>

        {/* Acoustic Source Mode: Direct Target Sound vs Spatial Chest Exploration */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={() => onToggleSpatialExploration(false)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              !spatialExploration
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Son au foyer maximal
          </button>
          <button
            type="button"
            onClick={() => onToggleSpatialExploration(true)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              spatialExploration
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Auscultation spatiale par foyer
          </button>
        </div>
      </div>

      {/* Secondary Instrument Calibration Row */}
      <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* 1. Stethoscope Chestpiece (Membrane vs Cloche) */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-slate-400" />
            Pavillon du stéthoscope
          </span>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onChangeStethoscopeMode('membrane')}
              className={`flex-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                stethoscopeMode === 'membrane'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Membrane (Aigus)
            </button>
            <button
              type="button"
              onClick={() => onChangeStethoscopeMode('cloche')}
              className={`flex-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                stethoscopeMode === 'cloche'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cloche (Graves / RM)
            </button>
          </div>
        </div>

        {/* 2. Dynamic Respiratory Maneuvers */}
        <div className="flex flex-col gap-1">
          <label htmlFor="maneuver-select" className="text-xs font-medium text-slate-600">
            Manœuvre dynamique respiratoire
          </label>
          <select
            id="maneuver-select"
            value={maneuver}
            onChange={(e) => onChangeManeuver(e.target.value as RespiratoryManeuver)}
            className="w-full px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600"
          >
            <option value="normale">Respiration calme (Base)</option>
            <option value="inspiration_profonde">Inspiration bloquée (Manœuvre de Carvallo — Cœur droit)</option>
            <option value="expiration_penchee">Expiration forcée penché en avant (Base / IA)</option>
            <option value="apnee">Apnée stricte (Diagnostic du frottement péricardique)</option>
          </select>
        </div>

        {/* 3. Heart Rate (BPM) & Pedagogical Slow-Motion */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="bpm-slider" className="font-medium text-slate-600">
              Fréquence cardiaque
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeBpm(48)}
                className="text-[11px] font-mono-tabular text-sky-700 hover:underline"
              >
                Ralenti (48 bpm)
              </button>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {bpm} <span className="text-slate-400 font-normal">bpm</span>
              </span>
            </div>
          </div>
          <input
            id="bpm-slider"
            type="range"
            min={45}
            max={110}
            step={1}
            value={bpm}
            onChange={(e) => onChangeBpm(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
