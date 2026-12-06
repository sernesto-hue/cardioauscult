import {
  AuscultationZoneId,
  CardiacPathology
} from '../data/cardiacPathologies';

export type RespiratoryManeuver =
  | 'normale'
  | 'inspiration_profonde'
  | 'expiration_penchee'
  | 'apnee';

export type StethoscopeFilterMode = 'membrane' | 'cloche';

export interface CycleTelemetry {
  phase: number; // 0 to 1 within current beat
  ecgValue: number; // -0.5 to 1.2
  pcgValue: number; // -1.0 to 1.0
  pcgEnvelope: number; // 0 to 1
  currentPhaseLabel: 'B1' | 'Systole' | 'B2' | 'Diastole';
  effectiveMurmurGain: number;
  effectiveB1Gain: number;
  effectiveB2Gain: number;
  splitMs: number;
  isB3Active: boolean;
  isB4Active: boolean;
}

class CardiacAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stethoscopeFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying: boolean = false;
  private isMuted: boolean = false;
  private volume: number = 0.85;
  private bpm: number = 68;
  private pathology: CardiacPathology | null = null;
  private activeZone: AuscultationZoneId = 'aortique';
  private useFocusedMaxListen: boolean = true;
  private stethoscopeMode: StethoscopeFilterMode = 'membrane';
  private maneuver: RespiratoryManeuver = 'normale';

  private schedulerTimer: number | null = null;
  private nextBeatTime: number = 0;
  private lastBeatStartTime: number = 0;
  private firstBeatStartTime: number = 0;
  private currentBeatDuration: number = 60 / 68;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.stethoscopeFilter = this.ctx.createBiquadFilter();
      this.updateStethoscopeFilterNodes();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

      this.stethoscopeFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx, 4.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const bufferSize = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private updateStethoscopeFilterNodes() {
    if (!this.stethoscopeFilter || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.stethoscopeMode === 'cloche') {
      // Bell mode emphasizes low-pitched sounds (30 - 220 Hz) like B3, B4, and RM rumble
      this.stethoscopeFilter.type = 'lowpass';
      this.stethoscopeFilter.frequency.setTargetAtTime(240, now, 0.03);
      this.stethoscopeFilter.Q.setTargetAtTime(1.3, now, 0.03);
    } else {
      // Diaphragm mode transmits higher frequencies (up to 1000 Hz)
      this.stethoscopeFilter.type = 'lowpass';
      this.stethoscopeFilter.frequency.setTargetAtTime(980, now, 0.03);
      this.stethoscopeFilter.Q.setTargetAtTime(0.7, now, 0.03);
    }
  }

  public start(pathology: CardiacPathology, zone?: AuscultationZoneId) {
    this.pathology = pathology;
    if (zone) {
      this.activeZone = zone;
    }
    // If pathology is Galop de Sommation, default BPM higher to reflect tachycardia
    if (pathology.id === 'galop_sommation' && this.bpm < 95) {
      this.setBpm(106);
    }
    const ctx = this.ensureContext();
    if (this.isPlaying) {
      return;
    }
    this.isPlaying = true;
    this.currentBeatDuration = 60 / this.bpm;
    this.nextBeatTime = ctx.currentTime + 0.05;
    this.firstBeatStartTime = this.nextBeatTime;
    this.lastBeatStartTime = this.nextBeatTime;

    this.schedulerTimer = window.setInterval(() => {
      this.scheduleBeats();
    }, 35);
  }

  public stop() {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public setPathology(pathology: CardiacPathology) {
    this.pathology = pathology;
    if (pathology.id === 'galop_sommation' && this.bpm < 95) {
      this.setBpm(106);
    }
  }

  public setActiveZone(zone: AuscultationZoneId, useSpatialAttenuation: boolean = true) {
    this.activeZone = zone;
    this.useFocusedMaxListen = !useSpatialAttenuation;
  }

  public setFocusedMaxListen(focused: boolean) {
    this.useFocusedMaxListen = focused;
  }

  public setBpm(bpm: number) {
    const oldDuration = this.currentBeatDuration;
    this.bpm = Math.max(45, Math.min(130, bpm));
    this.currentBeatDuration = 60 / this.bpm;
    if (this.ctx && this.isPlaying && oldDuration > 0) {
      const now = this.ctx.currentTime;
      const currentPhase =
        (((now - this.firstBeatStartTime) % oldDuration) + oldDuration) % oldDuration /
        oldDuration;
      this.firstBeatStartTime = now - currentPhase * this.currentBeatDuration;
      this.nextBeatTime = this.firstBeatStartTime + this.currentBeatDuration;
    }
  }

  public setStethoscopeMode(mode: StethoscopeFilterMode) {
    this.stethoscopeMode = mode;
    this.updateStethoscopeFilterNodes();
  }

  public setManeuver(maneuver: RespiratoryManeuver) {
    this.maneuver = maneuver;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getPlayheadProgress(numCycles: number = 2): {
    cyclePhase: number;
    overallProgress: number;
    isPlaying: boolean;
  } {
    if (!this.ctx || !this.isPlaying || this.currentBeatDuration <= 0) {
      return { cyclePhase: 0, overallProgress: 0, isPlaying: false };
    }
    const now = this.ctx.currentTime;
    const elapsed = now - this.firstBeatStartTime;
    if (elapsed < 0) {
      return { cyclePhase: 0, overallProgress: 0, isPlaying: true };
    }
    const totalCycleTime = this.currentBeatDuration;
    const currentBeatIndex = Math.floor(elapsed / totalCycleTime);
    const cyclePhase =
      (((elapsed % totalCycleTime) + totalCycleTime) % totalCycleTime) / totalCycleTime;
    const cycleInWindow = ((currentBeatIndex % numCycles) + numCycles) % numCycles;
    const overallProgress = (cycleInWindow + cyclePhase) / numCycles;

    return {
      cyclePhase,
      overallProgress: Math.max(0, Math.min(1, overallProgress)),
      isPlaying: true
    };
  }

  public getEffectiveGains(): {
    b1: number;
    b2: number;
    murmur: number;
    splitMs: number;
    isSplitReversed: boolean;
  } {
    if (!this.pathology) {
      return { b1: 1, b2: 1, murmur: 0, splitMs: 20, isSplitReversed: false };
    }
    const params = this.pathology.acousticParams;
    const targetZone = this.useFocusedMaxListen ? this.pathology.primaryFocus : this.activeZone;
    const spatial = params.spatialMap[targetZone] || { b1: 0.8, b2: 0.8, murmur: 0.5 };

    let murmurMultiplier = 1.0;
    let splitMs = params.b2SplitMs;
    const isSplitReversed = Boolean(params.isSplitReversed);

    if (params.isSplitFixed) {
      // In CIA: fixed split across all respiratory cycles!
      splitMs = params.b2SplitMs;
    } else if (params.isSplitReversed) {
      // In BBG: P2 precedes A2!
      // In expiration, wide split (~55ms). In inspiration, P2 retards towards A2, so split closes (~16ms)!
      if (this.maneuver === 'inspiration_profonde') {
        splitMs = 16; // paradoxical narrowing on inspiration
      } else {
        splitMs = 55; // wide in expiration
      }
    } else {
      // Normal or physiological: inspiration widens A2-P2!
      if (this.maneuver === 'inspiration_profonde') {
        splitMs += 24;
      } else if (this.maneuver === 'expiration_penchee') {
        splitMs = Math.max(12, splitMs - 6);
      }
    }

    if (this.maneuver === 'inspiration_profonde') {
      murmurMultiplier *= this.pathology.maneuverEffect.inspirationMultiplier;
    } else if (this.maneuver === 'expiration_penchee') {
      murmurMultiplier *= this.pathology.maneuverEffect.expirationForwardMultiplier;
    }

    // Bell vs Diaphragm acoustic sensitivity
    if (this.stethoscopeMode === 'cloche') {
      if (params.centerFreqHz < 180) {
        murmurMultiplier *= 1.3;
      } else if (params.centerFreqHz > 400) {
        murmurMultiplier *= 0.55;
      }
    } else {
      if (params.centerFreqHz < 150) {
        murmurMultiplier *= 0.72;
      } else {
        murmurMultiplier *= 1.15;
      }
    }

    return {
      b1: params.b1Amplitude * spatial.b1,
      b2: params.b2Amplitude * spatial.b2,
      murmur: params.baseMurmurGain * spatial.murmur * murmurMultiplier,
      splitMs,
      isSplitReversed
    };
  }

  private scheduleBeats() {
    if (!this.ctx || !this.isPlaying || !this.pathology) return;
    const lookahead = 0.14;
    while (this.nextBeatTime < this.ctx.currentTime + lookahead) {
      this.lastBeatStartTime = this.nextBeatTime;
      this.currentBeatDuration = 60 / this.bpm;
      this.triggerCardiacCycle(this.nextBeatTime, this.currentBeatDuration);
      this.nextBeatTime += this.currentBeatDuration;
    }
  }

  private triggerCardiacCycle(startTime: number, beatDuration: number) {
    if (!this.ctx || !this.stethoscopeFilter || !this.pathology) return;

    const params = this.pathology.acousticParams;
    const gains = this.getEffectiveGains();
    // Fractional alignment exactly identical to the canvas markers:
    // B1 is at phase 0.038, B2 is at phase 0.345
    const b1Time = startTime + beatDuration * 0.038;
    const b2Time = startTime + beatDuration * 0.345;
    const systoleDuration = b2Time - b1Time;
    const diastoleDuration = beatDuration - beatDuration * 0.345;

    // 1. Optional B4 (Presystolic / Atrial Gallop at phase ~0.91)
    if (
      params.extraSound === 'b4_galop' ||
      (this.pathology.extraSoundType === 'b4_galop' && params.extraSound !== 'none')
    ) {
      const b4Time = startTime + beatDuration * 0.91;
      const b4Gain = (params.b4Amplitude || 0.8) * gains.b1;
      const b4BellBoost = this.stethoscopeMode === 'cloche' ? 1.45 : 0.85;
      this.synthesizeHeartThud(b4Time, 44, 28, 0.082, b4Gain * b4BellBoost, false);
    }

    // 2. B1 ("Toum" - M1 + T1 closure at phase 0.038)
    const isSnappyB1 = this.pathology.b1Character === 'eclat';
    const isMuffledB1 = this.pathology.b1Character === 'assourdi';

    if (isMuffledB1) {
      this.synthesizeHeartThud(b1Time, 55, 34, 0.075, 0.35 * gains.b1, false);
    } else if (isSnappyB1) {
      // Eclat de B1: sharp high-frequency snap + body
      this.synthesizeHeartThud(b1Time, 125, 48, 0.095, 0.95 * gains.b1, true);
      this.synthesizeHeartThud(b1Time + 0.018, 85, 40, 0.075, 0.55 * gains.b1, false);
    } else {
      // Normal B1
      this.synthesizeHeartThud(b1Time, 84, 42, 0.092, 0.76 * gains.b1, false);
      this.synthesizeHeartThud(b1Time + 0.022, 72, 38, 0.078, 0.44 * gains.b1, false);
    }

    // 3. Optional Mid-Systolic Click (PVM at phase ~0.175)
    if (params.extraSound === 'clic_mesosystolique') {
      const clickTime = startTime + beatDuration * 0.175;
      this.synthesizeSnapOrClick(clickTime, 260, 0.028, 0.72 * gains.b1);
    }

    // 4. B2 ("Ta" - A2 + P2 closure with splitting at phase 0.345)
    const p2DelaySec = gains.splitMs / 1000;
    const isAboli = this.pathology.b2Character === 'aboli';
    const isP2Loud = Boolean(params.isP2Loud);

    if (gains.isSplitReversed) {
      // Paradoxical splitting (BBG): P2 closes FIRST, then A2!
      this.synthesizeHeartThud(b2Time, 120, 60, 0.065, 0.58 * gains.b2, false); // P2 first
      this.synthesizeHeartThud(b2Time + p2DelaySec, 128, 62, 0.068, 0.65 * gains.b2, false); // A2 delayed
    } else if (isP2Loud) {
      // Eclat de P2 in HTAP: A2 normal, P2 very loud and sharp
      this.synthesizeHeartThud(b2Time, 126, 62, 0.065, 0.62 * gains.b2, false);
      this.synthesizeHeartThud(b2Time + p2DelaySec, 160, 92, 0.082, 1.25 * gains.b2, true); // Loud P2
    } else if (isAboli) {
      // A2 abolished in severe calcified RA: very weak or absent
      this.synthesizeHeartThud(b2Time, 85, 50, 0.05, 0.22 * gains.b2, false);
    } else {
      // Normal A2 then P2
      this.synthesizeHeartThud(b2Time, 130, 64, 0.068, 0.7 * gains.b2, false); // A2
      this.synthesizeHeartThud(b2Time + p2DelaySec, 118, 56, 0.062, 0.52 * gains.b2, false); // P2
    }

    // 5. Optional Opening Snap (COM in RM at phase ~0.435)
    if (params.extraSound === 'com') {
      const comTime = startTime + beatDuration * 0.435;
      this.synthesizeSnapOrClick(comTime, 195, 0.032, 0.78 * gains.b1);
    }

    // 6. Optional B3 (Protodiastolic / Ventricular Gallop at phase ~0.49)
    if (params.extraSound === 'b3_galop' || this.pathology.extraSoundType === 'b3_galop') {
      const b3Time = startTime + beatDuration * 0.49;
      const b3BellBoost = this.stethoscopeMode === 'cloche' ? 1.5 : 0.85;
      const b3Gain = (params.b3Amplitude || 0.85) * gains.b1 * b3BellBoost;
      this.synthesizeHeartThud(b3Time, 46, 28, 0.088, b3Gain, false);
    }

    // 7. Optional Summation Gallop (B3 + B4 in tachycardia at phase ~0.63)
    if (
      params.extraSound === 'galop_sommation' ||
      this.pathology.extraSoundType === 'galop_sommation'
    ) {
      const sumTime = startTime + beatDuration * 0.63;
      const bellBoost = this.stethoscopeMode === 'cloche' ? 1.45 : 0.95;
      this.synthesizeHeartThud(sumTime, 48, 28, 0.095, 0.95 * gains.b1 * bellBoost, false);
    }

    // 8. Pathological Murmur Synthesis
    if (params.murmurType !== 'none' && gains.murmur > 0.01) {
      this.synthesizeMurmur(
        b1Time,
        b2Time,
        systoleDuration,
        diastoleDuration,
        params,
        gains.murmur
      );
    }
  }

  private synthesizeHeartThud(
    time: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    amplitude: number,
    addHighSnap: boolean
  ) {
    if (!this.ctx || !this.stethoscopeFilter || amplitude <= 0.001) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), time + duration);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(Math.min(1.5, amplitude), time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(addHighSnap ? 290 : 145, time);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.stethoscopeFilter);

    osc.start(time);
    osc.stop(time + duration + 0.01);
  }

  private synthesizeSnapOrClick(
    time: number,
    freq: number,
    duration: number,
    amplitude: number
  ) {
    if (!this.ctx || !this.stethoscopeFilter || amplitude <= 0.001) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(85, time + duration);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(Math.min(1.2, amplitude), time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.stethoscopeFilter);

    osc.start(time);
    osc.stop(time + duration + 0.01);
  }

  private synthesizeMurmur(
    startTime: number,
    b2Time: number,
    systoleDuration: number,
    diastoleDuration: number,
    params: CardiacPathology['acousticParams'],
    peakGain: number
  ) {
    if (!this.ctx || !this.stethoscopeFilter || !this.noiseBuffer) return;

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = this.noiseBuffer;
    noiseSource.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(params.centerFreqHz, startTime);
    bandpass.Q.setValueAtTime(params.qFactor, startTime);

    const envGain = this.ctx.createGain();
    envGain.gain.setValueAtTime(0.0001, startTime);

    let stopTime = startTime + systoleDuration + diastoleDuration;
    const scaledPeak = Math.min(1.35, peakGain * 1.15);

    switch (params.murmurType) {
      case 'systolic_diamond': {
        const mStart = startTime + 0.012;
        const mPeak = (startTime + b2Time) * 0.5;
        const mEnd = b2Time - 0.012;
        envGain.gain.setValueAtTime(0.0001, mStart);
        envGain.gain.linearRampToValueAtTime(scaledPeak, mPeak);
        envGain.gain.linearRampToValueAtTime(0.0001, mEnd);
        stopTime = mEnd + 0.02;
        break;
      }

      case 'systolic_plateau': {
        const mStart = startTime + 0.01;
        const mEnd = b2Time + 0.01;
        envGain.gain.setValueAtTime(0.0001, mStart);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.85, mStart + 0.025);
        envGain.gain.setValueAtTime(scaledPeak * 0.85, mEnd - 0.025);
        envGain.gain.linearRampToValueAtTime(0.0001, mEnd);
        stopTime = mEnd + 0.02;
        break;
      }

      case 'systolic_late': {
        const mStart = startTime + systoleDuration * 0.5;
        const mEnd = b2Time + 0.005;
        envGain.gain.setValueAtTime(0.0001, mStart);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.9, mEnd - 0.015);
        envGain.gain.linearRampToValueAtTime(0.0001, mEnd);
        stopTime = mEnd + 0.02;
        break;
      }

      case 'diastolic_decrescendo': {
        const mStart = b2Time + 0.01;
        const mEnd = b2Time + diastoleDuration * 0.78;
        envGain.gain.setValueAtTime(0.0001, mStart);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.85, mStart + 0.025);
        envGain.gain.exponentialRampToValueAtTime(0.001, mEnd);
        stopTime = mEnd + 0.02;
        break;
      }

      case 'diastolic_rumble': {
        const mStart = b2Time + 0.095;
        const midDiastole = b2Time + diastoleDuration * 0.65;
        const preSystolePeak = b2Time + diastoleDuration * 0.92;
        const mEnd = b2Time + diastoleDuration - 0.005;
        envGain.gain.setValueAtTime(0.0001, mStart);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 1.1, mStart + 0.04);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.45, midDiastole);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 1.2, preSystolePeak);
        envGain.gain.linearRampToValueAtTime(0.0001, mEnd);
        stopTime = mEnd + 0.02;
        break;
      }

      case 'continuous_machinery': {
        const mStart = startTime + 0.02;
        const mEnd = startTime + systoleDuration + diastoleDuration * 0.88;
        envGain.gain.setValueAtTime(scaledPeak * 0.25, mStart);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 1.05, b2Time);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.2, mEnd);
        envGain.gain.linearRampToValueAtTime(0.0001, mEnd + 0.02);
        stopTime = mEnd + 0.03;
        break;
      }

      case 'pericardial_rub': {
        const s1Start = startTime + systoleDuration * 0.2;
        const s1Peak = startTime + systoleDuration * 0.5;
        const s1End = startTime + systoleDuration * 0.85;

        const d1Start = b2Time + diastoleDuration * 0.12;
        const d1Peak = b2Time + diastoleDuration * 0.26;
        const d1End = b2Time + diastoleDuration * 0.42;

        const d2Start = b2Time + diastoleDuration * 0.72;
        const d2Peak = b2Time + diastoleDuration * 0.85;
        const d2End = b2Time + diastoleDuration * 0.96;

        envGain.gain.setValueAtTime(0.0001, s1Start);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.95, s1Peak);
        envGain.gain.linearRampToValueAtTime(0.0001, s1End);

        envGain.gain.setValueAtTime(0.0001, d1Start);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.75, d1Peak);
        envGain.gain.linearRampToValueAtTime(0.0001, d1End);

        envGain.gain.setValueAtTime(0.0001, d2Start);
        envGain.gain.linearRampToValueAtTime(scaledPeak * 0.7, d2Peak);
        envGain.gain.linearRampToValueAtTime(0.0001, d2End);
        stopTime = d2End + 0.02;
        break;
      }
    }

    if (params.roughnessModHz > 0) {
      const modOsc = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const carrierGain = this.ctx.createGain();

      modOsc.type = 'sine';
      modOsc.frequency.setValueAtTime(params.roughnessModHz, startTime);
      modGain.gain.setValueAtTime(0.38, startTime);
      carrierGain.gain.setValueAtTime(0.72, startTime);

      modOsc.connect(modGain);
      modGain.connect(carrierGain.gain);

      noiseSource.connect(bandpass);
      bandpass.connect(carrierGain);
      carrierGain.connect(envGain);
      envGain.connect(this.stethoscopeFilter);

      modOsc.start(startTime);
      modOsc.stop(stopTime);
    } else {
      noiseSource.connect(bandpass);
      bandpass.connect(envGain);
      envGain.connect(this.stethoscopeFilter);
    }

    const randomOffset = Math.random() * 2.0;
    noiseSource.start(startTime, randomOffset);
    noiseSource.stop(stopTime);
  }

  public getCycleTelemetry(): CycleTelemetry {
    const gains = this.getEffectiveGains();
    if (!this.ctx || !this.isPlaying || !this.pathology) {
      return {
        phase: 0,
        ecgValue: 0,
        pcgValue: 0,
        pcgEnvelope: 0,
        currentPhaseLabel: 'Diastole',
        effectiveMurmurGain: gains.murmur,
        effectiveB1Gain: gains.b1,
        effectiveB2Gain: gains.b2,
        splitMs: gains.splitMs,
        isB3Active: false,
        isB4Active: false
      };
    }

    const now = this.ctx.currentTime;
    const elapsed = now - this.lastBeatStartTime;
    const phase =
      (((elapsed % this.currentBeatDuration) + this.currentBeatDuration) %
        this.currentBeatDuration) /
      this.currentBeatDuration;

    // ECG DII
    let ecg = 0;
    ecg += 0.18 * Math.exp(-Math.pow((phase - 0.86) / 0.025, 2));
    ecg -= 0.15 * Math.exp(-Math.pow((phase - 0.965) / 0.006, 2));
    ecg += 1.05 * Math.exp(-Math.pow((phase - 0.985) / 0.009, 2));
    ecg -= 0.28 * Math.exp(-Math.pow((phase - 0.005) / 0.007, 2));
    ecg += 0.32 * Math.exp(-Math.pow((phase - 0.27) / 0.038, 2));

    // PCG Envelope
    let pcgEnv = 0;
    const params = this.pathology.acousticParams;

    // B1 envelope (phase ~ 0.035)
    const b1Env = gains.b1 * 0.85 * Math.exp(-Math.pow((phase - 0.035) / 0.022, 2));

    // B2 envelope (around 0.345)
    const splitPhaseOffset = gains.splitMs / 1000 / this.currentBeatDuration;
    let a2Env = 0;
    let p2Env = 0;

    if (gains.isSplitReversed) {
      // P2 first, then A2
      p2Env = gains.b2 * 0.72 * Math.exp(-Math.pow((phase - 0.345) / 0.016, 2));
      a2Env =
        gains.b2 *
        0.78 *
        Math.exp(-Math.pow((phase - (0.345 + splitPhaseOffset)) / 0.016, 2));
    } else {
      // A2 first, then P2
      const a2Amp = this.pathology.b2Character === 'aboli' ? 0.2 : 0.78;
      const p2Amp = params.isP2Loud ? 1.35 : 0.58;
      a2Env = gains.b2 * a2Amp * Math.exp(-Math.pow((phase - 0.345) / 0.016, 2));
      p2Env =
        gains.b2 *
        p2Amp *
        Math.exp(-Math.pow((phase - (0.345 + splitPhaseOffset)) / 0.016, 2));
    }

    pcgEnv = Math.max(b1Env, a2Env, p2Env);

    // Extra sounds
    const isB3Active =
      params.extraSound === 'b3_galop' || this.pathology.extraSoundType === 'b3_galop';
    const isB4Active =
      params.extraSound === 'b4_galop' || this.pathology.extraSoundType === 'b4_galop';

    if (params.extraSound === 'com') {
      const comEnv = gains.b1 * 0.72 * Math.exp(-Math.pow((phase - 0.435) / 0.01, 2));
      pcgEnv = Math.max(pcgEnv, comEnv);
    } else if (params.extraSound === 'clic_mesosystolique') {
      const clicEnv = gains.b1 * 0.75 * Math.exp(-Math.pow((phase - 0.17) / 0.009, 2));
      pcgEnv = Math.max(pcgEnv, clicEnv);
    } else if (isB3Active) {
      const b3Env = gains.b1 * 0.8 * Math.exp(-Math.pow((phase - 0.49) / 0.022, 2));
      pcgEnv = Math.max(pcgEnv, b3Env);
    } else if (isB4Active) {
      const b4Env = gains.b1 * 0.78 * Math.exp(-Math.pow((phase - 0.91) / 0.022, 2));
      pcgEnv = Math.max(pcgEnv, b4Env);
    } else if (
      params.extraSound === 'galop_sommation' ||
      this.pathology.extraSoundType === 'galop_sommation'
    ) {
      const sumEnv = gains.b1 * 0.9 * Math.exp(-Math.pow((phase - 0.63) / 0.028, 2));
      pcgEnv = Math.max(pcgEnv, sumEnv);
    }

    // Murmur envelope
    let murmurEnv = 0;
    const mGain = gains.murmur;
    if (params.murmurType === 'systolic_diamond' && phase > 0.05 && phase < 0.33) {
      const norm = (phase - 0.05) / 0.28;
      murmurEnv = mGain * 0.85 * Math.sin(norm * Math.PI);
    } else if (params.murmurType === 'systolic_plateau' && phase > 0.02 && phase < 0.34) {
      murmurEnv = mGain * 0.72;
    } else if (params.murmurType === 'systolic_late' && phase > 0.17 && phase < 0.34) {
      const norm = (phase - 0.17) / 0.17;
      murmurEnv = mGain * 0.78 * norm;
    } else if (params.murmurType === 'diastolic_decrescendo' && phase > 0.35 && phase < 0.84) {
      const norm = (phase - 0.35) / 0.49;
      murmurEnv = mGain * 0.75 * Math.pow(1 - norm, 1.6);
    } else if (params.murmurType === 'diastolic_rumble' && phase > 0.44 && phase < 0.98) {
      const norm = (phase - 0.44) / 0.54;
      const earlyDecay = 0.65 * Math.pow(1 - norm * 0.65, 1.3);
      const preSystolicBoost = norm > 0.72 ? ((norm - 0.72) / 0.28) * 0.55 : 0;
      murmurEnv = mGain * (earlyDecay + preSystolicBoost);
    } else if (params.murmurType === 'continuous_machinery') {
      if (phase > 0.03 && phase <= 0.35) {
        const norm = (phase - 0.03) / 0.32;
        murmurEnv = mGain * (0.25 + 0.68 * norm);
      } else if (phase > 0.35 && phase < 0.9) {
        const norm = (phase - 0.35) / 0.55;
        murmurEnv = mGain * 0.93 * Math.pow(1 - norm, 1.3);
      }
    } else if (params.murmurType === 'pericardial_rub') {
      const rub1 = Math.exp(-Math.pow((phase - 0.18) / 0.055, 2));
      const rub2 = 0.8 * Math.exp(-Math.pow((phase - 0.52) / 0.05, 2));
      const rub3 = 0.75 * Math.exp(-Math.pow((phase - 0.86) / 0.045, 2));
      murmurEnv = mGain * 0.8 * Math.max(rub1, rub2, rub3);
    }

    const totalEnv = Math.min(1.0, Math.max(pcgEnv, murmurEnv));
    const carrierOsc =
      Math.sin(now * 2 * Math.PI * 65) * 0.55 +
      Math.sin(now * 2 * Math.PI * 195) * 0.3 +
      (Math.random() * 2 - 1) * (murmurEnv > 0.05 ? 0.55 : 0.12);

    const pcgValue = totalEnv * carrierOsc;

    let currentPhaseLabel: CycleTelemetry['currentPhaseLabel'] = 'Diastole';
    if (phase < 0.08) {
      currentPhaseLabel = 'B1';
    } else if (phase < 0.33) {
      currentPhaseLabel = 'Systole';
    } else if (phase < 0.41) {
      currentPhaseLabel = 'B2';
    } else {
      currentPhaseLabel = 'Diastole';
    }

    return {
      phase,
      ecgValue: ecg,
      pcgValue,
      pcgEnvelope: totalEnv,
      currentPhaseLabel,
      effectiveMurmurGain: gains.murmur,
      effectiveB1Gain: gains.b1,
      effectiveB2Gain: gains.b2,
      splitMs: gains.splitMs,
      isB3Active,
      isB4Active
    };
  }
}

export const cardiacAudioEngine = new CardiacAudioEngine();
