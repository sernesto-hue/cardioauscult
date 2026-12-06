import React, { useEffect, useRef, useState } from 'react';
import { CardiacPathology } from '../data/cardiacPathologies';
import {
  cardiacAudioEngine,
  CycleTelemetry,
  RespiratoryManeuver,
  StethoscopeFilterMode
} from '../services/cardiacAudioEngine';
import { Eye, EyeOff, Activity } from 'lucide-react';

interface PhonocardiogramCanvasProps {
  pathology: CardiacPathology;
  isPlaying: boolean;
  bpm: number;
  blindMode: boolean;
  onToggleBlindMode: () => void;
  isRevealed: boolean;
  maneuver?: RespiratoryManeuver;
  stethoscopeMode?: StethoscopeFilterMode;
}

function sampleCycleAtPhase(
  phase: number,
  sampleIndex: number,
  pathology: CardiacPathology,
  showPathologicalTrace: boolean,
  maneuver: RespiratoryManeuver = 'normale',
  stethoscopeMode: StethoscopeFilterMode = 'membrane'
): {
  ecg: number;
  pcgEnv: number;
  murmurEnv: number;
  pcgWave: number;
  isB1: boolean;
  isA2: boolean;
  isP2: boolean;
  isB3: boolean;
  isB4: boolean;
} {
  // ECG DII
  let ecg = 0;
  ecg += 0.18 * Math.exp(-Math.pow((phase - 0.86) / 0.024, 2));
  ecg -= 0.16 * Math.exp(-Math.pow((phase - 0.962) / 0.006, 2));
  ecg += 1.05 * Math.exp(-Math.pow((phase - 0.982) / 0.0085, 2));
  ecg += 1.05 * Math.exp(-Math.pow((phase + 0.018) / 0.0085, 2));
  ecg -= 0.28 * Math.exp(-Math.pow((phase - 0.004) / 0.007, 2));
  ecg += 0.32 * Math.exp(-Math.pow((phase - 0.27) / 0.036, 2));

  if (!showPathologicalTrace) {
    const b1 = 0.78 * Math.exp(-Math.pow((phase - 0.038) / 0.018, 2));
    const b2 = 0.72 * Math.exp(-Math.pow((phase - 0.345) / 0.015, 2));
    const env = Math.max(b1, b2);
    const wave = env * Math.sin(sampleIndex * 0.65);
    return {
      ecg,
      pcgEnv: env,
      murmurEnv: 0,
      pcgWave: wave,
      isB1: phase >= 0.02 && phase <= 0.06,
      isA2: phase >= 0.33 && phase <= 0.36,
      isP2: false,
      isB3: false,
      isB4: false
    };
  }

  const params = pathology.acousticParams;
  let splitMs = params.b2SplitMs;
  const isSplitReversed = Boolean(params.isSplitReversed);

  if (params.isSplitFixed) {
    splitMs = params.b2SplitMs;
  } else if (isSplitReversed) {
    splitMs = maneuver === 'inspiration_profonde' ? 16 : 55;
  } else {
    if (maneuver === 'inspiration_profonde') {
      splitMs += 24;
    } else if (maneuver === 'expiration_penchee') {
      splitMs = Math.max(12, splitMs - 6);
    }
  }

  // B1 calculation
  const isSnappyB1 = pathology.b1Character === 'eclat';
  const isMuffledB1 = pathology.b1Character === 'assourdi';
  let b1Amp = isMuffledB1 ? 0.35 : isSnappyB1 ? 1.35 : params.b1Amplitude * 0.82;
  const b1Env = b1Amp * Math.exp(-Math.pow((phase - 0.038) / (isSnappyB1 ? 0.014 : 0.02), 2));

  // B2 calculation (A2 and P2)
  const splitPhase = Math.min(0.09, splitMs / 880);
  let a2Env = 0;
  let p2Env = 0;

  if (isSplitReversed) {
    // P2 first, A2 delayed
    p2Env = params.b2Amplitude * 0.72 * Math.exp(-Math.pow((phase - 0.345) / 0.014, 2));
    a2Env =
      params.b2Amplitude *
      0.78 *
      Math.exp(-Math.pow((phase - (0.345 + splitPhase)) / 0.014, 2));
  } else {
    // A2 first, P2 delayed
    const a2Amp = pathology.b2Character === 'aboli' ? 0.22 : 0.76;
    const p2Amp = params.isP2Loud ? 1.35 : 0.58;
    a2Env = params.b2Amplitude * a2Amp * Math.exp(-Math.pow((phase - 0.345) / 0.014, 2));
    p2Env =
      params.b2Amplitude *
      p2Amp *
      Math.exp(-Math.pow((phase - (0.345 + splitPhase)) / 0.014, 2));
  }

  let heartSoundEnv = Math.max(b1Env, a2Env, p2Env);

  // Extra sounds: B3, B4, Gallops, COM, Clic
  let isB3 = false;
  let isB4 = false;

  const b3Boost = stethoscopeMode === 'cloche' ? 1.35 : 0.85;
  const b4Boost = stethoscopeMode === 'cloche' ? 1.35 : 0.85;

  if (params.extraSound === 'b3_galop' || pathology.extraSoundType === 'b3_galop') {
    const b3Amp = (params.b3Amplitude || 0.85) * b3Boost;
    const b3Env = b3Amp * Math.exp(-Math.pow((phase - 0.49) / 0.022, 2));
    heartSoundEnv = Math.max(heartSoundEnv, b3Env);
    isB3 = true;
  }

  if (params.extraSound === 'b4_galop' || pathology.extraSoundType === 'b4_galop') {
    const b4Amp = (params.b4Amplitude || 0.82) * b4Boost;
    const b4Env = b4Amp * Math.exp(-Math.pow((phase - 0.91) / 0.022, 2));
    heartSoundEnv = Math.max(heartSoundEnv, b4Env);
    isB4 = true;
  }

  if (
    params.extraSound === 'galop_sommation' ||
    pathology.extraSoundType === 'galop_sommation'
  ) {
    const sumAmp = 0.95 * b3Boost;
    const sumEnv = sumAmp * Math.exp(-Math.pow((phase - 0.63) / 0.028, 2));
    heartSoundEnv = Math.max(heartSoundEnv, sumEnv);
  }

  if (params.extraSound === 'com') {
    const comEnv = 0.78 * Math.exp(-Math.pow((phase - 0.435) / 0.009, 2));
    heartSoundEnv = Math.max(heartSoundEnv, comEnv);
  } else if (params.extraSound === 'clic_mesosystolique') {
    const clicEnv = 0.82 * Math.exp(-Math.pow((phase - 0.175) / 0.008, 2));
    heartSoundEnv = Math.max(heartSoundEnv, clicEnv);
  }

  // Murmur envelope
  let murmurEnv = 0;
  let murmurBoost = 1.0;
  if (maneuver === 'inspiration_profonde') {
    murmurBoost *= pathology.maneuverEffect.inspirationMultiplier;
  } else if (maneuver === 'expiration_penchee') {
    murmurBoost *= pathology.maneuverEffect.expirationForwardMultiplier;
  }

  const mGain = Math.min(1.0, params.baseMurmurGain * murmurBoost);

  if (params.murmurType === 'systolic_diamond' && phase > 0.055 && phase < 0.33) {
    const norm = (phase - 0.055) / 0.275;
    murmurEnv = mGain * 0.82 * Math.sin(norm * Math.PI);
  } else if (params.murmurType === 'systolic_plateau' && phase > 0.03 && phase < 0.345) {
    murmurEnv = mGain * 0.68;
  } else if (params.murmurType === 'systolic_late' && phase > 0.175 && phase < 0.345) {
    const norm = (phase - 0.175) / 0.17;
    murmurEnv = mGain * 0.78 * norm;
  } else if (params.murmurType === 'diastolic_decrescendo' && phase > 0.35 && phase < 0.84) {
    const norm = (phase - 0.35) / 0.49;
    murmurEnv = mGain * 0.72 * Math.pow(1 - norm, 1.55);
  } else if (params.murmurType === 'diastolic_rumble' && phase > 0.44 && phase < 0.97) {
    const norm = (phase - 0.44) / 0.53;
    const earlyDecay = 0.62 * Math.pow(1 - norm * 0.65, 1.25);
    const preSystolicBoost = norm > 0.7 ? ((norm - 0.7) / 0.3) * 0.58 : 0;
    murmurEnv = mGain * (earlyDecay + preSystolicBoost);
  } else if (params.murmurType === 'continuous_machinery') {
    if (phase > 0.03 && phase <= 0.35) {
      const norm = (phase - 0.03) / 0.32;
      murmurEnv = mGain * (0.24 + 0.68 * norm);
    } else if (phase > 0.35 && phase < 0.89) {
      const norm = (phase - 0.35) / 0.54;
      murmurEnv = mGain * 0.92 * Math.pow(1 - norm, 1.3);
    }
  } else if (params.murmurType === 'pericardial_rub') {
    const rub1 = Math.exp(-Math.pow((phase - 0.18) / 0.048, 2));
    const rub2 = 0.82 * Math.exp(-Math.pow((phase - 0.52) / 0.045, 2));
    const rub3 = 0.75 * Math.exp(-Math.pow((phase - 0.85) / 0.042, 2));
    murmurEnv = mGain * 0.78 * Math.max(rub1, rub2, rub3);
  }

  const lowOsc = Math.sin(sampleIndex * 0.55);
  const highOsc =
    Math.sin(sampleIndex * 1.65) * 0.45 +
    Math.cos(sampleIndex * 2.85) * 0.35 +
    Math.sin(sampleIndex * 4.2) * 0.2;

  const pcgWave = heartSoundEnv * lowOsc + murmurEnv * highOsc;
  const totalEnv = Math.min(1.0, Math.max(heartSoundEnv, murmurEnv));

  return {
    ecg,
    pcgEnv: totalEnv,
    murmurEnv,
    pcgWave,
    isB1: phase >= 0.02 && phase <= 0.06,
    isA2: !isSplitReversed
      ? phase >= 0.33 && phase <= 0.36
      : phase >= 0.33 + splitPhase && phase <= 0.36 + splitPhase,
    isP2: !isSplitReversed
      ? phase >= 0.33 + splitPhase && phase <= 0.36 + splitPhase
      : phase >= 0.33 && phase <= 0.36,
    isB3,
    isB4
  };
}

export const PhonocardiogramCanvas: React.FC<PhonocardiogramCanvasProps> = ({
  pathology,
  isPlaying,
  bpm,
  blindMode,
  onToggleBlindMode,
  isRevealed,
  maneuver = 'normale',
  stethoscopeMode = 'membrane'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentPhase, setCurrentPhase] = useState<CycleTelemetry['currentPhaseLabel']>('Systole');

  const showPathologicalTrace = !blindMode || isRevealed;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const numCyclesDisplayed = 2.5;

    let animId: number;

    const render = () => {
      const telemetry = cardiacAudioEngine.getCycleTelemetry();
      if (isPlaying) {
        setCurrentPhase(telemetry.currentPhaseLabel);
      }

      ctx.fillStyle = '#0B0F19';
      ctx.fillRect(0, 0, width, height);

      // Millimetric medical grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.75)';
      ctx.lineWidth = 1;
      const gridStep = 24;
      ctx.beginPath();
      for (let x = 0; x < width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      const cycleWidth = width / numCyclesDisplayed;
      const ecgBaseline = 46;
      const pcgBaseline = 136;

      ctx.font = '600 10px "IBM Plex Mono", monospace';
      for (let c = 0; c < Math.ceil(numCyclesDisplayed); c++) {
        const startX = c * cycleWidth;
        const b1X = startX + 0.038 * cycleWidth;
        const b2X = startX + 0.345 * cycleWidth;
        const nextB1X = (c + 1) * cycleWidth + 0.038 * cycleWidth;

        // Systole background tint
        ctx.fillStyle = 'rgba(14, 165, 233, 0.045)';
        ctx.fillRect(b1X, 0, b2X - b1X, height);

        // Vertical B1 marker
        if (b1X < width) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.beginPath();
          ctx.moveTo(b1X, 0);
          ctx.lineTo(b1X, height);
          ctx.stroke();
          ctx.fillStyle = '#38BDF8';
          ctx.fillText('B1', b1X + 4, 14);
        }

        // Systole label
        if (b1X + 35 < width) {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.7)';
          ctx.fillText('SYSTOLE', (b1X + b2X) / 2 - 22, 14);
        }

        // Vertical B2 marker
        if (b2X < width) {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
          ctx.beginPath();
          ctx.moveTo(b2X, 0);
          ctx.lineTo(b2X, height);
          ctx.stroke();
          ctx.fillStyle = '#FBBF24';
          ctx.fillText('B2', b2X + 4, 14);
        }

        // Diastole label
        if (b2X + 55 < width) {
          ctx.fillStyle = 'rgba(253, 230, 138, 0.65)';
          ctx.fillText('DIASTOLE', (b2X + Math.min(width, nextB1X)) / 2 - 26, 14);
        }

        // Annotations for extra sounds and splitting
        if (showPathologicalTrace) {
          // B3 Gallop
          if (
            pathology.acousticParams.extraSound === 'b3_galop' ||
            pathology.extraSoundType === 'b3_galop'
          ) {
            const b3X = startX + 0.49 * cycleWidth;
            if (b3X < width) {
              ctx.fillStyle = '#38BDF8';
              ctx.fillText('B3 (Galop)', b3X - 18, pcgBaseline - 40);
            }
          }

          // B4 Gallop
          if (
            pathology.acousticParams.extraSound === 'b4_galop' ||
            pathology.extraSoundType === 'b4_galop'
          ) {
            const b4X = startX + 0.91 * cycleWidth;
            if (b4X < width) {
              ctx.fillStyle = '#F59E0B';
              ctx.fillText('B4 (Galop)', b4X - 18, pcgBaseline - 40);
            }
          }

          // Summation gallop
          if (
            pathology.acousticParams.extraSound === 'galop_sommation' ||
            pathology.extraSoundType === 'galop_sommation'
          ) {
            const sumX = startX + 0.63 * cycleWidth;
            if (sumX < width) {
              ctx.fillStyle = '#EC4899';
              ctx.fillText('Galop Sommation', sumX - 35, pcgBaseline - 40);
            }
          }

          // Fixed B2 split (CIA) or Paradoxical (BBG)
          if (pathology.b2Character === 'dedoublement_large_fixe') {
            const p2X = startX + (0.345 + 68 / 880) * cycleWidth;
            if (p2X < width) {
              ctx.fillStyle = '#FBBF24';
              ctx.fillText('A2   P2 (Fixe)', b2X - 2, 26);
            }
          } else if (pathology.b2Character === 'dedoublement_paradoxal') {
            const a2X = startX + (0.345 + 55 / 880) * cycleWidth;
            if (a2X < width) {
              ctx.fillStyle = '#FBBF24';
              ctx.fillText('P2   A2 (Paradox)', b2X - 2, 26);
            }
          } else if (pathology.b2Character === 'eclat_p2') {
            if (b2X < width) {
              ctx.fillStyle = '#EF4444';
              ctx.fillText('Éclat P2', b2X + 18, 26);
            }
          }

          if (pathology.acousticParams.extraSound === 'com') {
            const comX = startX + 0.435 * cycleWidth;
            if (comX < width) {
              ctx.fillStyle = '#FB7185';
              ctx.fillText('COM', comX - 10, pcgBaseline - 44);
            }
          } else if (pathology.acousticParams.extraSound === 'clic_mesosystolique') {
            const clicX = startX + 0.175 * cycleWidth;
            if (clicX < width) {
              ctx.fillStyle = '#FB7185';
              ctx.fillText('CLIC', clicX - 12, pcgBaseline - 44);
            }
          }
        }
      }

      // Pre-compute samples across canvas width
      const ecgPoints: number[] = new Array(width);
      const pcgWavePoints: number[] = new Array(width);
      const murmurEnvPoints: number[] = new Array(width);

      for (let x = 0; x < width; x++) {
        const phase = ((x / cycleWidth) % 1 + 1) % 1;
        const sample = sampleCycleAtPhase(
          phase,
          x,
          pathology,
          showPathologicalTrace,
          maneuver,
          stethoscopeMode
        );
        ecgPoints[x] = sample.ecg;
        pcgWavePoints[x] = sample.pcgWave;
        murmurEnvPoints[x] = sample.murmurEnv;
      }

      // Shaded murmur envelope
      if (showPathologicalTrace && pathology.acousticParams.murmurType !== 'none') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, pcgBaseline);
        for (let x = 0; x < width; x++) {
          ctx.lineTo(x, pcgBaseline - murmurEnvPoints[x] * 48);
        }
        for (let x = width - 1; x >= 0; x--) {
          ctx.lineTo(x, pcgBaseline + murmurEnvPoints[x] * 48);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Draw ECG DII trace
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const y = ecgBaseline - ecgPoints[x] * 24;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw PCG Waveform
      ctx.strokeStyle = showPathologicalTrace ? '#38BDF8' : '#94A3B8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const y = pcgBaseline - pcgWavePoints[x] * 48;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Live Sweeping Playhead locked to Web Audio API clock
      if (isPlaying) {
        const prog = cardiacAudioEngine.getPlayheadProgress(numCyclesDisplayed);
        const playheadX = prog.overallProgress * width;

        const grad = ctx.createLinearGradient(playheadX - 28, 0, playheadX, 0);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.25)');
        ctx.fillStyle = grad;
        ctx.fillRect(playheadX - 28, 0, 28, height);

        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(playheadX, 0);
        ctx.lineTo(playheadX, height);
        ctx.stroke();
      }

      // Channel HUD Badges
      ctx.fillStyle = 'rgba(11, 15, 25, 0.86)';
      ctx.fillRect(8, 22, 102, 18);
      ctx.fillStyle = '#10B981';
      ctx.fillText('ECG DII (Sync)', 14, 34);

      ctx.fillStyle = 'rgba(11, 15, 25, 0.86)';
      ctx.fillRect(8, 74, 230, 18);
      ctx.fillStyle = showPathologicalTrace ? '#38BDF8' : '#94A3B8';
      ctx.fillText(
        showPathologicalTrace
          ? 'PHONOCARDIOGRAMME (B1/B2/B3/B4)'
          : 'PCG [Mode Oreille Pure : Masqué]',
        14,
        86
      );

      if (isPlaying) {
        animId = requestAnimationFrame(render);
      }
    };

    render();
    if (isPlaying) {
      animId = requestAnimationFrame(render);
    }
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying, showPathologicalTrace, pathology, bpm, maneuver, stethoscopeMode]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
      {/* Header bar */}
      <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-sky-600" />
            <h2 className="text-xs font-semibold text-slate-900">
              Phonocardiogramme (PCG) & Bruits Cardiaques B1 / B2 / B3 / B4
            </h2>
          </div>
          <span className="text-xs text-slate-300">·</span>
          <span className="text-xs font-mono-tabular text-slate-600">
            FC : <strong className="text-slate-900">{bpm}</strong> bpm
          </span>
          <span className="text-xs text-slate-300">·</span>
          <span className="text-xs font-mono-tabular text-slate-600">
            Temps :{' '}
            <strong
              className={
                currentPhase === 'B1' || currentPhase === 'Systole'
                  ? 'text-sky-700'
                  : 'text-amber-700'
              }
            >
              {currentPhase}
            </strong>
          </span>
          {isRevealed && (
            <>
              <span className="text-xs text-slate-300">·</span>
              <span className="text-xs font-semibold text-emerald-700">
                {pathology.envelopeLabel}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleBlindMode}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
        >
          {blindMode && !isRevealed ? (
            <>
              <Eye className="w-3.5 h-3.5 text-sky-600" />
              Afficher le Phonocardiogramme
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
              Masquer le PCG (Oreille pure)
            </>
          )}
        </button>
      </div>

      {/* Main Phonocardiogram Display + Schematic Envelope */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 bg-[#0B0F19] relative flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={720}
            height={196}
            className="w-full h-[196px] block"
          />
        </div>

        {/* Canonical Cycle Envelope Schematic */}
        <div className="lg:col-span-4 p-4 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Morphologie Sémiologique du Cycle
            </span>
            <span className="text-[11px] font-mono-tabular text-sky-700 font-medium">
              {showPathologicalTrace
                ? isRevealed
                  ? pathology.envelopeLabel
                  : 'Tracé visible'
                : 'Masqué'}
            </span>
          </div>

          {/* SVG Schematic of 1 Cardiac Cycle */}
          <svg
            viewBox="0 0 260 96"
            className="w-full h-[96px] my-1.5 bg-white border border-slate-200 rounded-lg"
          >
            <line x1="12" y1="50" x2="248" y2="50" stroke="#CBD5E1" strokeWidth="1" />

            {/* Systole / Diastole brackets */}
            <text
              x="70"
              y="14"
              textAnchor="middle"
              className="text-[9px] font-mono-tabular fill-sky-700 font-semibold"
            >
              SYSTOLE
            </text>
            <text
              x="176"
              y="14"
              textAnchor="middle"
              className="text-[9px] font-mono-tabular fill-amber-700 font-semibold"
            >
              DIASTOLE
            </text>

            {/* Optional B4 (Presystolic) before B1 */}
            {showPathologicalTrace &&
              (pathology.extraSoundType === 'b4_galop' ||
                pathology.envelopeShape === 'galop_b4_presystole') && (
                <>
                  <rect x="14" y="30" width="7" height="40" rx="2" fill="#F59E0B" />
                  <text
                    x="17"
                    y="88"
                    textAnchor="middle"
                    className="text-[8px] font-mono-tabular fill-amber-700 font-bold"
                  >
                    B4
                  </text>
                </>
              )}

            {/* B1 Bar at x=34 */}
            <rect
              x="30"
              y={
                showPathologicalTrace && pathology.b1Character === 'eclat'
                  ? '14'
                  : showPathologicalTrace && pathology.b1Character === 'assourdi'
                  ? '36'
                  : '22'
              }
              width="8"
              height={
                showPathologicalTrace && pathology.b1Character === 'eclat'
                  ? '70'
                  : showPathologicalTrace && pathology.b1Character === 'assourdi'
                  ? '28'
                  : '56'
              }
              rx="2"
              fill="#0284C7"
            />
            <text
              x="34"
              y="90"
              textAnchor="middle"
              className="text-[9px] font-mono-tabular fill-slate-700 font-bold"
            >
              B1
            </text>

            {/* B2 Bars (A2 and P2) */}
            {showPathologicalTrace &&
            (pathology.b2Character === 'dedoublement_large_fixe' ||
              pathology.envelopeShape === 'dedoublement_fixe_cia') ? (
              // Wide fixed A2 and P2
              <>
                <rect x="104" y="24" width="6" height="52" rx="1.5" fill="#D97706" />
                <text
                  x="107"
                  y="88"
                  textAnchor="middle"
                  className="text-[8px] font-mono-tabular fill-amber-700 font-bold"
                >
                  A2
                </text>
                <rect x="119" y="24" width="6" height="52" rx="1.5" fill="#F59E0B" />
                <text
                  x="122"
                  y="88"
                  textAnchor="middle"
                  className="text-[8px] font-mono-tabular fill-amber-700 font-bold"
                >
                  P2
                </text>
              </>
            ) : showPathologicalTrace &&
              (pathology.b2Character === 'dedoublement_paradoxal' ||
                pathology.envelopeShape === 'dedoublement_paradoxal_bbg') ? (
              // Paradoxical P2 before A2
              <>
                <rect x="104" y="24" width="6" height="52" rx="1.5" fill="#F59E0B" />
                <text
                  x="107"
                  y="88"
                  textAnchor="middle"
                  className="text-[8px] font-mono-tabular fill-amber-700 font-bold"
                >
                  P2
                </text>
                <rect x="118" y="24" width="6" height="52" rx="1.5" fill="#D97706" />
                <text
                  x="121"
                  y="88"
                  textAnchor="middle"
                  className="text-[8px] font-mono-tabular fill-amber-700 font-bold"
                >
                  A2
                </text>
              </>
            ) : showPathologicalTrace &&
              (pathology.b2Character === 'eclat_p2' ||
                pathology.envelopeShape === 'eclat_p2_htap') ? (
              // Tall P2
              <>
                <rect x="106" y="24" width="6" height="52" rx="1.5" fill="#D97706" />
                <rect x="115" y="14" width="7" height="72" rx="1.5" fill="#EF4444" />
                <text
                  x="118"
                  y="92"
                  textAnchor="middle"
                  className="text-[8px] font-mono-tabular fill-rose-600 font-bold"
                >
                  P2 Éclat
                </text>
              </>
            ) : (
              // Normal single / subtle A2-P2
              <>
                <rect
                  x="108"
                  y={
                    showPathologicalTrace && pathology.b2Character === 'aboli'
                      ? '38'
                      : '24'
                  }
                  width="7"
                  height={
                    showPathologicalTrace && pathology.b2Character === 'aboli'
                      ? '24'
                      : '52'
                  }
                  rx="2"
                  fill="#D97706"
                />
                <text
                  x="112"
                  y="90"
                  textAnchor="middle"
                  className="text-[9px] font-mono-tabular fill-slate-700 font-bold"
                >
                  B2
                </text>
              </>
            )}

            {/* Optional B3 (Protodiastolic) */}
            {showPathologicalTrace &&
              (pathology.extraSoundType === 'b3_galop' ||
                pathology.envelopeShape === 'galop_b3_protodiastole') && (
                <>
                  <rect x="146" y="28" width="7" height="44" rx="2" fill="#38BDF8" />
                  <text
                    x="149"
                    y="88"
                    textAnchor="middle"
                    className="text-[8px] font-mono-tabular fill-sky-600 font-bold"
                  >
                    B3
                  </text>
                </>
              )}

            {/* Optional Summation Gallop */}
            {showPathologicalTrace &&
              (pathology.extraSoundType === 'galop_sommation' ||
                pathology.envelopeShape === 'galop_sommation') && (
                <>
                  <rect x="155" y="20" width="9" height="60" rx="2" fill="#EC4899" />
                  <text
                    x="159"
                    y="88"
                    textAnchor="middle"
                    className="text-[8px] font-mono-tabular fill-pink-600 font-bold"
                  >
                    B3+B4
                  </text>
                </>
              )}

            {/* Next B1 Bar at x=232 */}
            <rect x="228" y="22" width="8" height="56" rx="2" fill="#0284C7" />
            <text
              x="232"
              y="90"
              textAnchor="middle"
              className="text-[9px] font-mono-tabular fill-slate-700 font-bold"
            >
              B1
            </text>

            {/* Murmurs shapes */}
            {showPathologicalTrace && (
              <g>
                {pathology.envelopeShape === 'losangique' && (
                  <polygon
                    points="42,50 75,22 104,50 75,78"
                    fill="#0284C7"
                    fillOpacity="0.28"
                    stroke="#0284C7"
                    strokeWidth="1.5"
                  />
                )}
                {pathology.envelopeShape === 'rectangulaire' && (
                  <rect
                    x="38"
                    y="28"
                    width="70"
                    height="44"
                    fill="#0284C7"
                    fillOpacity="0.28"
                    stroke="#0284C7"
                    strokeWidth="1.5"
                  />
                )}
                {pathology.envelopeShape === 'decrescendo' && (
                  <polygon
                    points="116,24 205,50 116,76"
                    fill="#D97706"
                    fillOpacity="0.28"
                    stroke="#D97706"
                    strokeWidth="1.5"
                  />
                )}
                {pathology.envelopeShape === 'roulement_presystolique' && (
                  <>
                    <line
                      x1="130"
                      y1="20"
                      x2="130"
                      y2="78"
                      stroke="#E11D48"
                      strokeWidth="2.5"
                    />
                    <text
                      x="130"
                      y="90"
                      textAnchor="middle"
                      className="text-[8px] font-mono-tabular fill-rose-600 font-bold"
                    >
                      COM
                    </text>
                    <polygon
                      points="133,26 195,39 226,20 226,80 195,61 133,74"
                      fill="#D97706"
                      fillOpacity="0.28"
                      stroke="#D97706"
                      strokeWidth="1.5"
                    />
                  </>
                )}
              </g>
            )}
          </svg>

          <div className="text-[11px] text-slate-600 flex items-center justify-between">
            {pathology.cadenceDescription ? (
              <span className="font-medium text-slate-800">
                {pathology.cadenceDescription}
              </span>
            ) : (
              <>
                <span>B1 : M1/T1</span>
                <span>·</span>
                <span>B2 : A2/P2</span>
                <span>·</span>
                <span>B3/B4 : Galops</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
