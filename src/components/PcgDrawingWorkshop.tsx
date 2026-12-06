import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  CARDIAC_PATHOLOGIES,
  CardiacPathology,
  AUSCULTATION_ZONES
} from '../data/cardiacPathologies';
import {
  cardiacAudioEngine,
  RespiratoryManeuver,
  StethoscopeFilterMode
} from '../services/cardiacAudioEngine';
import {
  Play,
  Square,
  Volume2,
  RotateCcw,
  Undo2,
  Trash2,
  Check,
  X,
  Sparkles,
  ArrowRight,
  PenTool,
  Eraser,
  Sliders
} from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  size: number;
  isEraser?: boolean;
}

interface PcgDrawingWorkshopProps {
  onBackToTraining?: () => void;
}

export const PcgDrawingWorkshop: React.FC<PcgDrawingWorkshopProps> = () => {
  // Mystery Pathology State
  const [currentPathology, setCurrentPathology] = useState<CardiacPathology>(() => {
    return CARDIAC_PATHOLOGIES[Math.floor(Math.random() * CARDIAC_PATHOLOGIES.length)];
  });
  const [caseIndex, setCaseIndex] = useState<number>(1);

  // Audio Playback State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [bpm, setBpm] = useState<number>(68);
  const [stethoscopeMode, setStethoscopeMode] = useState<StethoscopeFilterMode>('membrane');
  const [maneuver, setManeuver] = useState<RespiratoryManeuver>('normale');

  // Drawing Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const comparisonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [activeTool, setActiveTool] = useState<'pen' | 'eraser'>('pen');
  const [brushColor, setBrushColor] = useState<string>('#38BDF8'); // cyan/sky
  const [brushSize, setBrushSize] = useState<number>(3);
  const [playheadPercent, setPlayheadPercent] = useState<number>(0);

  // Student Diagnosis Selection & Result State
  const [selectedPathologyId, setSelectedPathologyId] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('Tous');

  // Real-time sweeping playhead strictly locked to Web Audio API clock and cardiac sound events
  useEffect(() => {
    if (!isPlaying) return;
    let animId: number;
    const updatePlayhead = () => {
      const prog = cardiacAudioEngine.getPlayheadProgress(2);
      if (prog.isPlaying) {
        setPlayheadPercent(prog.overallProgress * 100);
      }
      animId = requestAnimationFrame(updatePlayhead);
    };
    animId = requestAnimationFrame(updatePlayhead);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying]);

  // Pick a new random pathology
  const handleNewMysterySound = useCallback(() => {
    const nextList = CARDIAC_PATHOLOGIES.filter((p) => p.id !== currentPathology.id);
    const nextPathology = nextList[Math.floor(Math.random() * nextList.length)];
    setCurrentPathology(nextPathology);
    setCaseIndex((prev) => prev + 1);
    setSelectedPathologyId(null);
    setIsRevealed(false);
    setStrokes([]);
    setCurrentStroke(null);

    // Stop audio, set pathology at primaryFocus
    cardiacAudioEngine.stop();
    setIsPlaying(false);
    cardiacAudioEngine.setPathology(nextPathology);
    cardiacAudioEngine.setActiveZone(nextPathology.primaryFocus, false);
    cardiacAudioEngine.start(nextPathology, nextPathology.primaryFocus);
    setIsPlaying(true);
  }, [currentPathology.id]);

  // Start audio on mount
  useEffect(() => {
    cardiacAudioEngine.setPathology(currentPathology);
    cardiacAudioEngine.setActiveZone(currentPathology.primaryFocus, false);
    cardiacAudioEngine.start(currentPathology, currentPathology.primaryFocus);
    setIsPlaying(true);

    return () => {
      cardiacAudioEngine.stop();
    };
  }, [currentPathology]);

  // Audio Play/Pause toggle
  const handleTogglePlay = () => {
    if (isPlaying) {
      cardiacAudioEngine.stop();
      setIsPlaying(false);
    } else {
      cardiacAudioEngine.start(currentPathology, currentPathology.primaryFocus);
      setIsPlaying(true);
    }
  };

  const handleChangeBpm = (val: number) => {
    setBpm(val);
    cardiacAudioEngine.setBpm(val);
  };

  const handleChangeStethoscope = (mode: StethoscopeFilterMode) => {
    setStethoscopeMode(mode);
    cardiacAudioEngine.setStethoscopeMode(mode);
  };

  const handleChangeManeuver = (man: RespiratoryManeuver) => {
    setManeuver(man);
    cardiacAudioEngine.setManeuver(man);
  };

  // Drawing Canvas Logic (Pointer coordinates relative to canvas)
  const getCanvasCoordinates = (
    e: React.PointerEvent<HTMLCanvasElement>
  ): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return;
    const pt = getCanvasCoordinates(e);
    if (!pt) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setCurrentStroke({
      points: [pt],
      color: activeTool === 'eraser' ? '#0B0F19' : brushColor,
      size: activeTool === 'eraser' ? 24 : brushSize,
      isEraser: activeTool === 'eraser'
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentStroke) return;
    const pt = getCanvasCoordinates(e);
    if (!pt) return;
    setCurrentStroke((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        points: [...prev.points, pt]
      };
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentStroke && currentStroke.points.length > 0) {
      setStrokes((prev) => [...prev, currentStroke]);
    }
    setCurrentStroke(null);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    setStrokes((prev) => prev.slice(0, prev.length - 1));
  };

  const handleClear = () => {
    setStrokes([]);
    setCurrentStroke(null);
  };

  // Pre-made stamp helpers (adds pre-drawn morphological wave to canvas)
  const handleAddStamp = (
    type: 'losange' | 'plateau' | 'decrescendo' | 'galop_b3' | 'galop_b4' | 'clic'
  ) => {
    if (isRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const cycleWidth = width / 2; // 2 cycles
    const pcgY = 145;

    let pts: Point[] = [];
    if (type === 'losange') {
      // Systolic diamond between B1 and B2
      const startX = 0.05 * cycleWidth;
      const midX = 0.18 * cycleWidth;
      const endX = 0.32 * cycleWidth;
      pts = [
        { x: startX, y: pcgY },
        { x: midX, y: pcgY - 45 },
        { x: endX, y: pcgY },
        { x: midX, y: pcgY + 45 },
        { x: startX, y: pcgY }
      ];
    } else if (type === 'plateau') {
      // Systolic plateau between B1 and B2
      const startX = 0.04 * cycleWidth;
      const endX = 0.33 * cycleWidth;
      pts = [
        { x: startX, y: pcgY - 35 },
        { x: endX, y: pcgY - 35 },
        { x: endX, y: pcgY + 35 },
        { x: startX, y: pcgY + 35 },
        { x: startX, y: pcgY - 35 }
      ];
    } else if (type === 'decrescendo') {
      // Early diastolic decrescendo after B2
      const startX = 0.36 * cycleWidth;
      const midX = 0.58 * cycleWidth;
      const endX = 0.82 * cycleWidth;
      pts = [
        { x: startX, y: pcgY - 42 },
        { x: midX, y: pcgY - 18 },
        { x: endX, y: pcgY },
        { x: midX, y: pcgY + 18 },
        { x: startX, y: pcgY + 42 },
        { x: startX, y: pcgY - 42 }
      ];
    } else if (type === 'galop_b3') {
      // B3 Protodiastolic thump
      const b3X = 0.49 * cycleWidth;
      pts = [
        { x: b3X, y: pcgY - 32 },
        { x: b3X + 4, y: pcgY - 32 },
        { x: b3X + 4, y: pcgY + 32 },
        { x: b3X, y: pcgY + 32 },
        { x: b3X, y: pcgY - 32 }
      ];
    } else if (type === 'galop_b4') {
      // B4 Presystolic thump
      const b4X = 0.91 * cycleWidth;
      pts = [
        { x: b4X, y: pcgY - 28 },
        { x: b4X + 4, y: pcgY - 28 },
        { x: b4X + 4, y: pcgY + 28 },
        { x: b4X, y: pcgY - 28 },
        { x: b4X, y: pcgY - 28 }
      ];
    } else if (type === 'clic') {
      // Sharp click in mid systole
      const clicX = 0.18 * cycleWidth;
      pts = [
        { x: clicX, y: pcgY - 40 },
        { x: clicX, y: pcgY + 40 }
      ];
    }

    if (pts.length > 0) {
      setStrokes((prev) => [
        ...prev,
        {
          points: pts,
          color: brushColor,
          size: brushSize
        }
      ]);
    }
  };

  // Render the Blank / User Drawing Canvas with Medical Grid & Synchronized ECG Reference
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const numCycles = 2;
    const cycleWidth = width / numCycles;

    // Clear background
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

    // Baseline axis for PCG channel
    const ecgBaseline = 44;
    const pcgBaseline = 145;

    // Shaded Systole bands
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    for (let c = 0; c < numCycles; c++) {
      const startX = c * cycleWidth;
      const b1X = startX + 0.038 * cycleWidth;
      const b2X = startX + 0.345 * cycleWidth;
      const nextB1X = (c + 1) * cycleWidth + 0.038 * cycleWidth;

      // Systole tint
      ctx.fillStyle = 'rgba(14, 165, 233, 0.05)';
      ctx.fillRect(b1X, 0, b2X - b1X, height);

      // B1 vertical guide
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.beginPath();
      ctx.moveTo(b1X, 0);
      ctx.lineTo(b1X, height);
      ctx.stroke();

      ctx.fillStyle = '#38BDF8';
      ctx.fillText('B1 (Début Systole)', b1X + 4, 14);

      // B2 vertical guide
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
      ctx.beginPath();
      ctx.moveTo(b2X, 0);
      ctx.lineTo(b2X, height);
      ctx.stroke();

      ctx.fillStyle = '#FBBF24';
      ctx.fillText('B2 (Début Diastole)', b2X + 4, 14);

      // Label Systole & Diastole on PCG baseline
      ctx.fillStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.fillText('SYSTOLE', (b1X + b2X) / 2 - 20, pcgBaseline + 55);
      ctx.fillText('DIASTOLE', (b2X + nextB1X) / 2 - 24, pcgBaseline + 55);

      // Standard B1 and B2 reference bars
      ctx.fillStyle = 'rgba(2, 132, 199, 0.55)';
      ctx.fillRect(b1X - 3, pcgBaseline - 25, 6, 50);

      ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
      ctx.fillRect(b2X - 3, pcgBaseline - 22, 6, 44);
    }

    // Horizontal PCG baseline
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, pcgBaseline);
    ctx.lineTo(width, pcgBaseline);
    ctx.stroke();

    // Channel 1: Canonical Reference ECG DII
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x < width; x++) {
      const phase = ((x / cycleWidth) % 1 + 1) % 1;
      let ecg = 0;
      ecg += 0.18 * Math.exp(-Math.pow((phase - 0.86) / 0.024, 2));
      ecg -= 0.16 * Math.exp(-Math.pow((phase - 0.962) / 0.006, 2));
      ecg += 1.05 * Math.exp(-Math.pow((phase - 0.982) / 0.0085, 2));
      ecg += 1.05 * Math.exp(-Math.pow((phase + 0.018) / 0.0085, 2));
      ecg -= 0.28 * Math.exp(-Math.pow((phase - 0.004) / 0.007, 2));
      ecg += 0.32 * Math.exp(-Math.pow((phase - 0.27) / 0.036, 2));

      const y = ecgBaseline - ecg * 24;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Channel HUD Labels
    ctx.fillStyle = 'rgba(11, 15, 25, 0.85)';
    ctx.fillRect(8, 20, 130, 18);
    ctx.fillStyle = '#10B981';
    ctx.fillText('ECG DII (Repère)', 14, 32);

    ctx.fillStyle = 'rgba(11, 15, 25, 0.85)';
    ctx.fillRect(8, 74, 280, 18);
    ctx.fillStyle = '#38BDF8';
    ctx.fillText('VOTRE DESSIN PHONOCARDIOGRAMME (PCG)', 14, 86);

    // Draw all user strokes
    const allStrokes = currentStroke ? [...strokes, currentStroke] : strokes;
    for (const stroke of allStrokes) {
      if (stroke.points.length === 0) continue;
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    }
  }, [strokes, currentStroke]);

  // Render Theoretical Comparison Canvas (upon validation)
  useEffect(() => {
    if (!isRevealed) return;
    const canvas = comparisonCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const numCycles = 2;
    const cycleWidth = width / numCycles;

    ctx.fillStyle = '#0B0F19';
    ctx.fillRect(0, 0, width, height);

    // Grid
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

    const ecgBaseline = 44;
    const pcgBaseline = 145;

    // Draw ECG
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x < width; x++) {
      const phase = ((x / cycleWidth) % 1 + 1) % 1;
      let ecg = 0;
      ecg += 0.18 * Math.exp(-Math.pow((phase - 0.86) / 0.024, 2));
      ecg -= 0.16 * Math.exp(-Math.pow((phase - 0.962) / 0.006, 2));
      ecg += 1.05 * Math.exp(-Math.pow((phase - 0.982) / 0.0085, 2));
      ecg += 1.05 * Math.exp(-Math.pow((phase + 0.018) / 0.0085, 2));
      ecg -= 0.28 * Math.exp(-Math.pow((phase - 0.004) / 0.007, 2));
      ecg += 0.32 * Math.exp(-Math.pow((phase - 0.27) / 0.036, 2));

      const y = ecgBaseline - ecg * 24;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Pre-compute theoretical PCG waveform for the current pathology
    const params = currentPathology.acousticParams;
    const murmurEnvPoints: number[] = new Array(width).fill(0);
    const pcgWavePoints: number[] = new Array(width).fill(0);

    for (let x = 0; x < width; x++) {
      const phase = ((x / cycleWidth) % 1 + 1) % 1;

      // Heart sounds B1 & B2
      const isSnappyB1 = currentPathology.b1Character === 'eclat';
      const isMuffledB1 = currentPathology.b1Character === 'assourdi';
      const b1Amp = isMuffledB1 ? 0.35 : isSnappyB1 ? 1.35 : params.b1Amplitude * 0.82;
      const b1Env = b1Amp * Math.exp(-Math.pow((phase - 0.038) / (isSnappyB1 ? 0.014 : 0.02), 2));

      const splitPhase = Math.min(0.09, params.b2SplitMs / 880);
      let a2Env = 0;
      let p2Env = 0;

      if (params.isSplitReversed) {
        p2Env = params.b2Amplitude * 0.72 * Math.exp(-Math.pow((phase - 0.345) / 0.014, 2));
        a2Env =
          params.b2Amplitude *
          0.78 *
          Math.exp(-Math.pow((phase - (0.345 + splitPhase)) / 0.014, 2));
      } else {
        const a2Amp = currentPathology.b2Character === 'aboli' ? 0.22 : 0.76;
        const p2Amp = params.isP2Loud ? 1.35 : 0.58;
        a2Env = params.b2Amplitude * a2Amp * Math.exp(-Math.pow((phase - 0.345) / 0.014, 2));
        p2Env =
          params.b2Amplitude *
          p2Amp *
          Math.exp(-Math.pow((phase - (0.345 + splitPhase)) / 0.014, 2));
      }

      let heartSoundEnv = Math.max(b1Env, a2Env, p2Env);

      // Extra sounds: B3, B4, Gallops, COM, Clic
      if (params.extraSound === 'b3_galop' || currentPathology.extraSoundType === 'b3_galop') {
        const b3Env = (params.b3Amplitude || 0.85) * Math.exp(-Math.pow((phase - 0.49) / 0.022, 2));
        heartSoundEnv = Math.max(heartSoundEnv, b3Env);
      }
      if (params.extraSound === 'b4_galop' || currentPathology.extraSoundType === 'b4_galop') {
        const b4Env = (params.b4Amplitude || 0.82) * Math.exp(-Math.pow((phase - 0.91) / 0.022, 2));
        heartSoundEnv = Math.max(heartSoundEnv, b4Env);
      }
      if (
        params.extraSound === 'galop_sommation' ||
        currentPathology.extraSoundType === 'galop_sommation'
      ) {
        const sumEnv = 0.95 * Math.exp(-Math.pow((phase - 0.63) / 0.028, 2));
        heartSoundEnv = Math.max(heartSoundEnv, sumEnv);
      }
      if (params.extraSound === 'com') {
        const comEnv = 0.78 * Math.exp(-Math.pow((phase - 0.435) / 0.009, 2));
        heartSoundEnv = Math.max(heartSoundEnv, comEnv);
      } else if (params.extraSound === 'clic_mesosystolique') {
        const clicEnv = 0.82 * Math.exp(-Math.pow((phase - 0.175) / 0.008, 2));
        heartSoundEnv = Math.max(heartSoundEnv, clicEnv);
      }

      // Murmurs
      let murmurEnv = 0;
      const mGain = Math.min(1.0, params.baseMurmurGain);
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

      murmurEnvPoints[x] = murmurEnv;

      const lowOsc = Math.sin(x * 0.55);
      const highOsc =
        Math.sin(x * 1.65) * 0.45 +
        Math.cos(x * 2.85) * 0.35 +
        Math.sin(x * 4.2) * 0.2;

      pcgWavePoints[x] = heartSoundEnv * lowOsc + murmurEnv * highOsc;
    }

    // Shaded murmur envelope
    if (params.murmurType !== 'none') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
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

    // Draw PCG Waveform
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x < width; x++) {
      const y = pcgBaseline - pcgWavePoints[x] * 48;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw Annotations (B1, B2, B3, B4, COM, Clic)
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    for (let c = 0; c < numCycles; c++) {
      const startX = c * cycleWidth;
      const b1X = startX + 0.038 * cycleWidth;
      const b2X = startX + 0.345 * cycleWidth;

      ctx.fillStyle = '#38BDF8';
      ctx.fillText('B1', b1X - 2, pcgBaseline - 40);

      ctx.fillStyle = '#FBBF24';
      ctx.fillText('B2', b2X - 2, pcgBaseline - 40);

      if (params.extraSound === 'b3_galop' || currentPathology.extraSoundType === 'b3_galop') {
        ctx.fillStyle = '#38BDF8';
        ctx.fillText('B3 (Galop)', startX + 0.49 * cycleWidth - 16, pcgBaseline - 40);
      }
      if (params.extraSound === 'b4_galop' || currentPathology.extraSoundType === 'b4_galop') {
        ctx.fillStyle = '#F59E0B';
        ctx.fillText('B4 (Galop)', startX + 0.91 * cycleWidth - 16, pcgBaseline - 40);
      }
      if (params.extraSound === 'com') {
        ctx.fillStyle = '#FB7185';
        ctx.fillText('COM', startX + 0.435 * cycleWidth - 8, pcgBaseline - 42);
      }
      if (params.extraSound === 'clic_mesosystolique') {
        ctx.fillStyle = '#FB7185';
        ctx.fillText('CLIC', startX + 0.175 * cycleWidth - 10, pcgBaseline - 42);
      }
    }

    ctx.fillStyle = 'rgba(11, 15, 25, 0.85)';
    ctx.fillRect(8, 74, 280, 18);
    ctx.fillStyle = '#10B981';
    ctx.fillText('VRAI PHONOCARDIOGRAMME RÉEL (CORRECTION)', 14, 86);
  }, [isRevealed, currentPathology]);

  // Validation
  const handleValidate = () => {
    if (!selectedPathologyId) return;
    setIsRevealed(true);
  };

  const isDiagnosisCorrect = selectedPathologyId === currentPathology.id;
  const primaryZoneObj = AUSCULTATION_ZONES.find(
    (z) => z.id === currentPathology.primaryFocus
  );

  // Filter list of pathologies
  const filteredPathologies = CARDIAC_PATHOLOGIES.filter((p) => {
    if (activeCategoryFilter === 'Tous') return true;
    if (activeCategoryFilter === 'Bruits & Galops') {
      return p.soundDomain === 'galop' || p.soundDomain === 'anomalie_b1_b2';
    }
    if (activeCategoryFilter === 'Systolique') return p.category === 'Systolique';
    if (activeCategoryFilter === 'Diastolique') return p.category === 'Diastolique';
    if (activeCategoryFilter === 'Continu & Péricarde') {
      return p.category === 'Continu' || p.category === 'Péricardique';
    }
    if (activeCategoryFilter === 'Physiologique') return p.category === 'Physiologique';
    return true;
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Top Banner & Instructions */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-tabular font-bold text-sky-700 text-xs px-2 py-0.5 bg-sky-50 rounded border border-sky-200">
              CAS MYSTÈRE #{caseIndex}
            </span>
            <span className="text-xs text-slate-500">·</span>
            <span className="text-xs font-semibold text-slate-900">
              Atelier Graphique : « Dessine ce que tu entends »
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Un bruit ou souffle cardiaque mystère est diffusé à son foyer maximal. <strong>La barre de lecture défile en synchronisation exacte avec le son</strong>. Dessinez ce que vous entendez sur le tracé vierge, choisissez votre diagnostic puis comparez avec le vrai tracé !
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewMysterySound}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Nouveau son mystère
        </button>
      </div>

      {/* PROMINENT CLINICAL CARD: FOYER D'AUSCULTATION ÉCOUTÉ */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white rounded-xl p-4 sm:p-5 border border-sky-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {/* Stethoscope Pulse Icon with Active Beacon */}
          <div className="relative shrink-0 w-13 h-13 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 shadow-inner">
            <Volume2 className="w-7 h-7 text-sky-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-sky-500 border-2 border-slate-900"></span>
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-sky-400/20 text-sky-300 border border-sky-400/40">
                Foyer d'Auscultation Écouté
              </span>
              <span className="text-xs text-sky-200/50">·</span>
              <span className="text-xs font-mono-tabular text-amber-300 font-semibold px-2 py-0.5 rounded bg-amber-400/10 border border-amber-400/30">
                {primaryZoneObj?.intercostalSpace}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1.5 flex items-center gap-2">
              <span>{primaryZoneObj?.name}</span>
            </h2>

            <div className="text-xs text-slate-300 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>
                  Localisation anatomique :{' '}
                  <strong className="text-white font-medium">
                    {primaryZoneObj?.anatomicalPosition}
                  </strong>
                </span>
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-300/80 italic">
                {primaryZoneObj?.description}
              </span>
            </div>
          </div>
        </div>

        {/* Mini Thorax Locator Preview */}
        <div className="flex items-center gap-3 shrink-0 bg-slate-950/70 p-3 rounded-lg border border-sky-500/30 self-stretch sm:self-auto">
          <svg viewBox="140 160 260 260" className="w-20 h-20 overflow-visible shrink-0">
            {/* Clavicles */}
            <path d="M160 178 Q220 188 250 188" stroke="#475569" strokeWidth="2.5" fill="none" />
            <path d="M340 178 Q280 188 250 188" stroke="#475569" strokeWidth="2.5" fill="none" />
            {/* Sternum */}
            <path d="M244 186 L256 186 L254 330 L246 330 Z" fill="#334155" stroke="#64748B" strokeWidth="1" />
            {/* Ribs guides */}
            <path d="M210 218 Q170 230 150 250" stroke="#334155" strokeWidth="1.5" fill="none" />
            <path d="M290 218 Q330 230 350 250" stroke="#334155" strokeWidth="1.5" fill="none" />
            <path d="M210 270 Q165 285 145 310" stroke="#334155" strokeWidth="1.5" fill="none" />
            <path d="M290 270 Q335 285 355 310" stroke="#334155" strokeWidth="1.5" fill="none" />
            {/* All foci nodes */}
            {AUSCULTATION_ZONES.filter((z) => z.isPrimaryFoyer).map((z) => {
              const isActive = z.id === primaryZoneObj?.id;
              return (
                <g key={z.id}>
                  {isActive && (
                    <circle cx={z.cx} cy={z.cy} r="14" fill="#38BDF8" opacity="0.35" className="animate-ping" />
                  )}
                  <circle
                    cx={z.cx}
                    cy={z.cy}
                    r={isActive ? '7.5' : '4'}
                    fill={isActive ? '#38BDF8' : '#475569'}
                    stroke={isActive ? '#FFFFFF' : '#1E293B'}
                    strokeWidth="1.5"
                  />
                  {isActive && (
                    <circle cx={z.cx} cy={z.cy} r="2.5" fill="#FFFFFF" />
                  )}
                </g>
              );
            })}
          </svg>

          <div className="text-[11px] leading-tight">
            <div className="font-mono-tabular font-bold text-sky-400 uppercase tracking-wide">
              Stéthoscope posé
            </div>
            <div className="text-white font-semibold mt-1 max-w-[130px] truncate">
              {primaryZoneObj?.shortLabel}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              Foyer électif maximal
            </div>
          </div>
        </div>
      </div>

      {/* Audio Control Bar for the Mystery Sound */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleTogglePlay}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              isPlaying
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                Mettre en pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Écouter le son mystère
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5 text-xs">
            <Volume2 className="w-3.5 h-3.5 text-sky-600" />
            <span className="text-slate-600">
              Diffusion active sur :{' '}
              <strong className="text-slate-900 font-semibold">
                {primaryZoneObj?.name} ({primaryZoneObj?.intercostalSpace})
              </strong>
            </span>
          </div>
        </div>

        {/* Stethoscope & Maneuver Helpers */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Stethoscope Bell/Diaphragm */}
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => handleChangeStethoscope('membrane')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                stethoscopeMode === 'membrane'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Membrane
            </button>
            <button
              type="button"
              onClick={() => handleChangeStethoscope('cloche')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                stethoscopeMode === 'cloche'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Cloche (Galops)
            </button>
          </div>

          {/* Dynamic Maneuver select */}
          <select
            value={maneuver}
            onChange={(e) => handleChangeManeuver(e.target.value as RespiratoryManeuver)}
            className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 focus:outline-none"
          >
            <option value="normale">Respiration normale</option>
            <option value="inspiration_profonde">Inspiration bloquée (Carvallo/B2)</option>
            <option value="expiration_penchee">Expiration penchée en avant</option>
          </select>

          {/* BPM */}
          <div className="flex items-center gap-1 text-xs font-mono-tabular text-slate-600 pl-2 border-l border-slate-200">
            <span>{bpm} bpm</span>
            <input
              type="range"
              min={45}
              max={115}
              value={bpm}
              onChange={(e) => handleChangeBpm(Number(e.target.value))}
              className="w-16 accent-sky-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Main Interactive Drawing Studio */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        {/* Drawing Toolbar Header */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5 text-sky-600" />
              Outils de dessin du Phonocardiogramme :
            </span>

            {/* Pen Tool */}
            <button
              type="button"
              onClick={() => setActiveTool('pen')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md flex items-center gap-1 transition-colors cursor-pointer ${
                activeTool === 'pen'
                  ? 'bg-sky-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <PenTool className="w-3 h-3" />
              Crayon
            </button>

            {/* Eraser Tool */}
            <button
              type="button"
              onClick={() => setActiveTool('eraser')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md flex items-center gap-1 transition-colors cursor-pointer ${
                activeTool === 'eraser'
                  ? 'bg-rose-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Eraser className="w-3 h-3" />
              Gomme
            </button>

            {/* Color Palette */}
            {activeTool === 'pen' && (
              <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
                {[
                  { color: '#38BDF8', label: 'Cyan' },
                  { color: '#FBBF24', label: 'Ambre' },
                  { color: '#EF4444', label: 'Rose' },
                  { color: '#10B981', label: 'Émeraude' },
                  { color: '#FFFFFF', label: 'Blanc' }
                ].map((c) => (
                  <button
                    key={c.color}
                    type="button"
                    onClick={() => setBrushColor(c.color)}
                    style={{ backgroundColor: c.color }}
                    aria-label={c.label}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      brushColor === c.color
                        ? 'scale-125 border-slate-900 ring-2 ring-sky-500'
                        : 'border-slate-400 opacity-80 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Stethoscope Focus Indicator Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-sky-950 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
            <span>Foyer écouté : <strong className="text-sky-900">{primaryZoneObj?.name}</strong> ({primaryZoneObj?.intercostalSpace})</span>
          </div>

          {/* Canvas Actions: Undo, Clear */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={strokes.length === 0 || isRevealed}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Undo2 className="w-3 h-3" />
              Annuler
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={strokes.length === 0 || isRevealed}
              className="px-2.5 py-1 text-xs font-medium text-rose-700 bg-white border border-rose-200 rounded-md hover:bg-rose-50 disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Effacer tout
            </button>
          </div>
        </div>

        {/* Quick Semiological Shape Stamps */}
        <div className="px-4 py-2 bg-slate-100/70 border-b border-slate-200 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Formes pré-calibrées rapides :
          </span>
          <button
            type="button"
            onClick={() => handleAddStamp('losange')}
            disabled={isRevealed}
            className="px-2 py-0.5 bg-white border border-slate-200 hover:border-sky-500 rounded text-[11px] text-slate-700 hover:text-sky-700 transition-colors cursor-pointer"
          >
            + Losange éjectionnel (Systole)
          </button>
          <button
            type="button"
            onClick={() => handleAddStamp('plateau')}
            disabled={isRevealed}
            className="px-2 py-0.5 bg-white border border-slate-200 hover:border-sky-500 rounded text-[11px] text-slate-700 hover:text-sky-700 transition-colors cursor-pointer"
          >
            + Plateau rectangulaire (Systole)
          </button>
          <button
            type="button"
            onClick={() => handleAddStamp('decrescendo')}
            disabled={isRevealed}
            className="px-2 py-0.5 bg-white border border-slate-200 hover:border-amber-500 rounded text-[11px] text-slate-700 hover:text-amber-700 transition-colors cursor-pointer"
          >
            + Decrescendo aspiratif (Diastole)
          </button>
          <button
            type="button"
            onClick={() => handleAddStamp('galop_b3')}
            disabled={isRevealed}
            className="px-2 py-0.5 bg-white border border-slate-200 hover:border-sky-500 rounded text-[11px] text-slate-700 hover:text-sky-700 transition-colors cursor-pointer"
          >
            + Bruit B3 (Protodiastole)
          </button>
          <button
            type="button"
            onClick={() => handleAddStamp('galop_b4')}
            disabled={isRevealed}
            className="px-2 py-0.5 bg-white border border-slate-200 hover:border-amber-500 rounded text-[11px] text-slate-700 hover:text-amber-700 transition-colors cursor-pointer"
          >
            + Bruit B4 (Présystole)
          </button>
          <button
            type="button"
            onClick={() => handleAddStamp('clic')}
            disabled={isRevealed}
            className="px-2 py-0.5 bg-white border border-slate-200 hover:border-rose-500 rounded text-[11px] text-slate-700 hover:text-rose-700 transition-colors cursor-pointer"
          >
            + Clic sec
          </button>
        </div>

        {/* Student Drawing Canvas */}
        <div className="relative bg-[#0B0F19] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={840}
            height={220}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-[220px] block cursor-crosshair touch-none select-none"
          />
          {strokes.length === 0 && !isRevealed && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <span className="text-xs font-mono-tabular text-slate-500/80 bg-slate-950/70 px-3 py-1.5 rounded-md border border-slate-800">
                ✎ Cliquez et glissez pour dessiner les bruits ou souffles entendus sur le tracé
              </span>
            </div>
          )}

          {/* Live Sweeping Playhead on Drawing Canvas */}
          {isPlaying && (
            <div
              className="absolute top-0 bottom-0 pointer-events-none transition-none z-10"
              style={{
                left: `${playheadPercent}%`,
                width: '2px',
                backgroundColor: 'rgba(56, 189, 248, 0.95)',
                boxShadow: '0 0 8px #38BDF8, 0 0 16px rgba(56, 189, 248, 0.4)'
              }}
            >
              <div className="w-2.5 h-2.5 -ml-1 rounded-full bg-sky-300 -mt-1 shadow-xs" />
            </div>
          )}
        </div>

        {/* Revealed Theoretical PCG Canvas (Shown after validation) */}
        {isRevealed && (
          <div className="border-t border-slate-800">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                Vrai Tracé Phonocardiographique Théorique & Réel ({currentPathology.name})
              </span>
              <span className="text-slate-400 font-mono-tabular text-[11px]">
                {currentPathology.envelopeLabel}
              </span>
            </div>
            <div className="bg-[#0B0F19] relative overflow-hidden">
              <canvas
                ref={comparisonCanvasRef}
                width={840}
                height={220}
                className="w-full h-[220px] block"
              />
              {isPlaying && (
                <div
                  className="absolute top-0 bottom-0 pointer-events-none transition-none z-10"
                  style={{
                    left: `${playheadPercent}%`,
                    width: '2px',
                    backgroundColor: 'rgba(16, 185, 129, 0.95)',
                    boxShadow: '0 0 8px #10B981, 0 0 16px rgba(16, 185, 129, 0.4)'
                  }}
                >
                  <div className="w-2.5 h-2.5 -ml-1 rounded-full bg-emerald-300 -mt-1 shadow-xs" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Diagnosis Selection Matrix (List of Pathologies) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Choisissez votre diagnostic dans la liste :
            </h3>
            <p className="text-xs text-slate-500">
              Quelle anomalie auscultatoire correspond au son et au dessin que vous venez de réaliser ?
            </p>
          </div>

          {/* Quick Domain Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            {[
              'Tous',
              'Bruits & Galops',
              'Systolique',
              'Diastolique',
              'Continu & Péricarde',
              'Physiologique'
            ].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveCategoryFilter(tab)}
                className={`px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  activeCategoryFilter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Grid of Choices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto pr-1">
          {filteredPathologies.map((item) => {
            const isSelected = selectedPathologyId === item.id;
            const isTarget = item.id === currentPathology.id;

            let btnStyle =
              'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
            if (isRevealed) {
              if (isTarget) {
                btnStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
              } else if (isSelected && !isTarget) {
                btnStyle = 'bg-rose-50 border-rose-600 text-rose-950';
              }
            } else if (isSelected) {
              btnStyle =
                'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
            }

            return (
              <button
                key={item.id}
                type="button"
                disabled={isRevealed}
                onClick={() => setSelectedPathologyId(item.id)}
                className={`px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{item.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {item.soundDomain === 'galop'
                      ? 'Galop B3/B4'
                      : item.soundDomain === 'anomalie_b1_b2'
                      ? 'Anomalie B1/B2'
                      : item.category}{' '}
                    · {item.timing}
                  </div>
                </div>
                {isRevealed && isTarget && (
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                {isRevealed && isSelected && !isTarget && (
                  <X className="w-4 h-4 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Action Button: Validate or Next Sound */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          {!isRevealed ? (
            <>
              <span className="text-xs text-slate-500">
                {selectedPathologyId
                  ? 'Prêt à valider votre dessin et votre diagnostic.'
                  : 'Sélectionnez un diagnostic ci-dessus pour comparer avec le tracé réel.'}
              </span>
              <button
                type="button"
                disabled={!selectedPathologyId}
                onClick={handleValidate}
                className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedPathologyId
                    ? 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Valider mon dessin & mon diagnostic
              </button>
            </>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold">
                {isDiagnosisCorrect ? (
                  <span className="text-emerald-700 flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    EXCELLENT ! Diagnostic exact : {currentPathology.name}
                  </span>
                ) : (
                  <span className="text-rose-700 flex items-center gap-1.5">
                    <X className="w-4 h-4" />
                    INCORRECT — Le son envoyé était : {currentPathology.name}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleNewMysterySound}
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                Son mystère suivant
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Explanatory Clinical Feedback Card (When Revealed) */}
      {isRevealed && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-bold text-slate-900">
              Analyse Morphologique du Tracé & Sémiologie EDN
            </span>
            <span className="text-xs font-mono-tabular text-slate-500">
              Foyer maximal : {primaryZoneObj?.name}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-slate-500 font-medium">Morphologie Phonocardiographique</div>
              <div className="font-semibold text-slate-900 mt-1">
                {currentPathology.envelopeLabel}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-slate-500 font-medium">Temps & Bruits Fondamentaux</div>
              <div className="font-semibold text-slate-900 mt-1">
                {currentPathology.timing}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-slate-500 font-medium">Irradiation & Timbre</div>
              <div className="font-semibold text-slate-900 mt-1">
                {currentPathology.radiationDescription} — {currentPathology.timbre}
              </div>
            </div>
          </div>

          <div className="pt-1">
            <span className="text-xs font-semibold text-slate-800">
              Points clés pour l’auscultation :
            </span>
            <ul className="mt-1 space-y-1 text-xs text-slate-700 list-disc list-inside">
              {currentPathology.ednPearls.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
