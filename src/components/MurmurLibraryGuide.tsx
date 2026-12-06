import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  AUSCULTATION_ZONES,
  CARDIAC_PATHOLOGIES,
  CardiacPathology,
  RADIATION_PATTERNS,
  B1CharacterType,
  B2CharacterType,
  ExtraSoundType
} from '../data/cardiacPathologies';
import {
  cardiacAudioEngine,
  RespiratoryManeuver,
  StethoscopeFilterMode
} from '../services/cardiacAudioEngine';
import { PhonocardiogramCanvas } from './PhonocardiogramCanvas';
import {
  Play,
  Square,
  SkipBack,
  SkipForward,
  Volume2,
  Repeat,
  ArrowLeftRight,
  Headphones,
  Check
} from 'lucide-react';

type LibraryGroupId =
  | 'all'
  | 'normal'
  | 'systolique'
  | 'diastolique'
  | 'continu_pericarde'
  | 'galops_bruits';

interface EarCueMeta {
  group: Exclude<LibraryGroupId, 'all'>;
  groupLabel: string;
  keyDistinction: string;
  listenCue: string;
  mainDifferential: string;
}

const ORDERED_IDS: string[] = [
  'normal',
  // Souffles systoliques
  'ra',
  'rp',
  'im',
  'it',
  'civ',
  'pvm',
  // Souffles diastoliques
  'ia',
  'rm',
  // Continu & péricardique
  'pca',
  'pericardite',
  // Galops & anomalies B1/B2
  'galop_b3',
  'galop_b4',
  'galop_sommation',
  'cia_dedoublement_fixe',
  'bbg_dedoublement_paradoxal',
  'htap_eclat_p2',
  'assourdissement_tamponnade'
];

const EAR_CUES: Record<string, EarCueMeta> = {
  normal: {
    group: 'normal',
    groupLabel: 'Référence',
    keyDistinction: 'Point de repère : « Toum-Ta » net, petit silence (systole) et grand silence (diastole) parfaitement propres.',
    listenCue: 'Mémorisez le rythme B1 (sourd) → B2 (plus sec) avant d’écouter les souffles.',
    mainDifferential: 'Sert de calibrage face à toute anomalie'
  },
  ra: {
    group: 'systolique',
    groupLabel: 'Systolique',
    keyDistinction: 'Intervalle libre après B1, forme en losange rude/râpeuse, B2 diminué ou aboli, irradie aux carotides.',
    listenCue: '« Toum — CHHHH — (ta faible) » : monte puis redescend au milieu de la systole.',
    mainDifferential: 'IM (plateau doux dès B1, irradie à l’aisselle)'
  },
  rp: {
    group: 'systolique',
    groupLabel: 'Systolique',
    keyDistinction: 'Même losange rude que le RA mais au 2e EIC GAUCHE, augmente à l’inspiration, B2 largement dédoublé.',
    listenCue: 'Testez « Inspiration bloquée » : le souffle se renforce (cœur droit).',
    mainDifferential: 'RA (2e EIC droit, irradie aux carotides)'
  },
  im: {
    group: 'systolique',
    groupLabel: 'Systolique',
    keyDistinction: 'Holosystolique en plateau (intensité constante de B1 jusqu’à B2), doux « en jet de vapeur », irradie à l’aisselle.',
    listenCue: 'Pas d’intervalle libre : le souffle englobe B1 (assourdi) et file tout droit jusqu’à B2.',
    mainDifferential: 'RA (losange rude) & IT (Carvallo + en inspiration)'
  },
  it: {
    group: 'systolique',
    groupLabel: 'Systolique',
    keyDistinction: 'Holosystolique en plateau au foyer tricuspide (xiphoïde) qui AUGMENTE nettement en inspiration (signe de Carvallo).',
    listenCue: 'Activez « Inspiration bloquée » pour entendre le renforcement typique du cœur droit.',
    mainDifferential: 'IM (apex, irradie à l’aisselle, n’augmente pas à l’inspiration)'
  },
  civ: {
    group: 'systolique',
    groupLabel: 'Systolique',
    keyDistinction: 'Holosystolique très intense (4-5/6), rude, au foyer mésocardiaque (Erb), irradiant « en rayons de roue ».',
    listenCue: 'Souffle en plateau très puissant et plus rugueux que l’IM, centré sur le 3e-4e EIC G.',
    mainDifferential: 'IM (doux à l’apex) & RA (losange au 2e EIC D)'
  },
  pvm: {
    group: 'systolique',
    groupLabel: 'Systolique',
    keyDistinction: 'Clic sec au milieu de la systole suivi d’un souffle court télésystolique crescendo jusqu’à B2.',
    listenCue: '« Toum — clic-chhh-Ta » : le début de systole est libre jusqu’au clic.',
    mainDifferential: 'IM holosystolique (démarre dès B1 sans clic)'
  },
  ia: {
    group: 'diastolique',
    groupLabel: 'Diastolique',
    keyDistinction: 'Débute immédiatement sur B2 en decrescendo, doux, humé, aspiratif aigu ; mieux perçu penché en avant en expiration.',
    listenCue: '« Toum — Ta-fffff… » : souffle aigu dans le grand silence juste collé à B2.',
    mainDifferential: 'RM (roulement grave à la cloche après un intervalle libre + COM)'
  },
  rm: {
    group: 'diastolique',
    groupLabel: 'Diastolique',
    keyDistinction: 'Triade de Duroziez à l’apex : Éclat sec de B1 + Claquement d’Ouverture (COM) + roulement diastolique grave.',
    listenCue: 'Passez en mode Cloche : roulement sourd après le COM avec renforcement juste avant B1.',
    mainDifferential: 'IA (souffle aigu aspiratif dès B2 à la membrane)'
  },
  pca: {
    group: 'continu_pericarde',
    groupLabel: 'Continu',
    keyDistinction: 'Souffle continu systolo-diastolique « tunnellaire / machine à vapeur » qui chevauche et englobe B2 (pic télésystolique).',
    listenCue: 'Ne s’arrête jamais : monte jusqu’à B2 puis décroît lentement dans la diastole.',
    mainDifferential: 'Double lésion RA+IA (deux souffles séparés) & Frottement'
  },
  pericardite: {
    group: 'continu_pericarde',
    groupLabel: 'Péricarde',
    keyDistinction: 'Bruit superficiel râpeux « cuir neuf / pas dans la neige » à 3 composantes de va-et-vient, ne rayonne pas.',
    listenCue: 'Sensation très proche de l’oreille (« grr-grr-grr »), persiste en apnée (≠ frottement pleural).',
    mainDifferential: 'PCA (continu tunnellaire) & double souffle aortique'
  },
  galop_b3: {
    group: 'galops_bruits',
    groupLabel: 'Galop B3',
    keyDistinction: 'Rythme à 3 temps protodiastolique sourd à basse fréquence (~140 ms après B2) : cadence « Ken-tuck-y » (B1-B2-B3).',
    listenCue: 'Passez à la Cloche : 3e bruit sourd juste après B2, sans souffle.',
    mainDifferential: 'Galop B4 (juste avant B1) & COM du RM (plus sec et aigu)'
  },
  galop_b4: {
    group: 'galops_bruits',
    groupLabel: 'Galop B4',
    keyDistinction: 'Rythme à 3 temps présystolique sourd (~90 ms avant B1) : cadence « Ten-nes-see » (B4-B1-B2).',
    listenCue: 'Passez à la Cloche : petit « boum » sourd collé juste devant B1.',
    mainDifferential: 'Galop B3 (après B2) & dédoublement de B1'
  },
  galop_sommation: {
    group: 'galops_bruits',
    groupLabel: 'Galop B3+B4',
    keyDistinction: 'Fusion de B3 et B4 en un bruit mésodiastolique unique, fort et sourd en contexte de tachycardie (> 100 bpm).',
    listenCue: 'Écoutez la cadence rapide de galop de cheval à 3 temps très marqués.',
    mainDifferential: 'Galop B3 ou B4 isolé (fréquence plus lente)'
  },
  cia_dedoublement_fixe: {
    group: 'galops_bruits',
    groupLabel: 'B2 Fixe',
    keyDistinction: 'B2 nettement dédoublé (A2 — P2) en permanence, INSENSIBLE à l’inspiration/expiration + petit souffle systolique d’hyperdébit.',
    listenCue: 'Testez « Inspiration » vs « Expiration » : l’écart entre A2 et P2 ne bouge pas.',
    mainDifferential: 'Dédoublement physiologique & BBG (varient à la respiration)'
  },
  bbg_dedoublement_paradoxal: {
    group: 'galops_bruits',
    groupLabel: 'B2 Paradoxal',
    keyDistinction: 'P2 précède A2 : le dédoublement est LARGE en expiration et se RESSERRE / fusionne en inspiration.',
    listenCue: 'Basculez entre Respiration normale et Inspiration bloquée pour entendre B2 se refermer.',
    mainDifferential: 'CIA (écart constant) & dédoublement physiologique (s’élargit en inspiration)'
  },
  htap_eclat_p2: {
    group: 'galops_bruits',
    groupLabel: 'Éclat P2',
    keyDistinction: 'Second bruit pulmonaire P2 très sec, aigu, métallique et claqué dominant au 2e EIC gauche.',
    listenCue: '« Toum — CLAC ! » : B2 domine très nettement B1 à la base gauche.',
    mainDifferential: 'Auscultation normale & RA (où B2 est au contraire aboli)'
  },
  assourdissement_tamponnade: {
    group: 'galops_bruits',
    groupLabel: 'Bruits assourdis',
    keyDistinction: 'B1 et B2 sont tous deux très faibles, lointains et étouffés (interposition liquidienne péricardique).',
    listenCue: 'Comparez immédiatement avec « Cœur Normal » pour percevoir l’atténuation globale.',
    mainDifferential: 'Cœur normal (bruits nets et claqués)'
  }
};

interface EarDuel {
  id: string;
  label: string;
  aId: string;
  bId: string;
  summary: string;
}

const CLASSIC_EAR_DUELS: EarDuel[] = [
  {
    id: 'ra_im',
    label: 'RA vs IM',
    aId: 'ra',
    bId: 'im',
    summary: 'Losange rude après intervalle libre + B2 aboli (RA) vs Plateau doux dès B1 + B1 assourdi (IM)'
  },
  {
    id: 'ia_rm',
    label: 'IA vs RM',
    aId: 'ia',
    bId: 'rm',
    summary: 'Aspiratif aigu decrescendo collé à B2 (IA) vs Éclat B1 + COM + Roulement grave à la cloche (RM)'
  },
  {
    id: 'im_it',
    label: 'IM vs IT (Carvallo)',
    aId: 'im',
    bId: 'it',
    summary: 'Deux plateaux holosystoliques : activez l’Inspiration profonde — l’IT se renforce, pas l’IM'
  },
  {
    id: 'b3_b4',
    label: 'Galop B3 vs B4',
    aId: 'galop_b3',
    bId: 'galop_b4',
    summary: 'Protodiastole « Ken-tuck-y » après B2 (B3) vs Présystole « Ten-nes-see » juste avant B1 (B4)'
  },
  {
    id: 'cia_bbg',
    label: 'CIA vs BBG (B2)',
    aId: 'cia_dedoublement_fixe',
    bId: 'bbg_dedoublement_paradoxal',
    summary: 'Testez l’Inspiration : B2 reste fixe dans la CIA, il se resserre dans le BBG (paradoxal)'
  },
  {
    id: 'pca_peri',
    label: 'PCA vs Frottement',
    aId: 'pca',
    bId: 'pericardite',
    summary: 'Continu tunnellaire chevauchant B2 (PCA) vs Va-et-vient superficiel « cuir neuf » à 3 temps'
  }
];

function formatB1(b1: B1CharacterType): string {
  if (b1 === 'eclat') return 'Éclat de B1';
  if (b1 === 'assourdi') return 'B1 assourdi';
  return 'B1 normal';
}

function formatB2(b2: B2CharacterType): string {
  switch (b2) {
    case 'aboli':
      return 'B2 diminué / aboli';
    case 'eclat_p2':
      return 'Éclat de P2';
    case 'dedoublement_large_fixe':
      return 'B2 dédoublé fixe';
    case 'dedoublement_paradoxal':
      return 'B2 paradoxal';
    case 'dedoublement_physiologique':
      return 'B2 normal (déd. physio)';
    default:
      return 'B2 normal';
  }
}

function formatExtra(extra: ExtraSoundType): string {
  switch (extra) {
    case 'b3_galop':
      return 'Galop B3';
    case 'b4_galop':
      return 'Galop B4';
    case 'galop_sommation':
      return 'Galop sommation';
    case 'com':
      return 'COM (claquement)';
    case 'clic_mesosystolique':
      return 'Clic mésosystolique';
    default:
      return 'Aucun';
  }
}

export const MurmurLibraryGuide: React.FC = () => {
  const orderedPathologies = useMemo(() => {
    const map = new Map(CARDIAC_PATHOLOGIES.map((p) => [p.id, p]));
    const sorted = ORDERED_IDS.map((id) => map.get(id)).filter(
      (p): p is CardiacPathology => Boolean(p)
    );
    // Append any remaining pathology just in case
    CARDIAC_PATHOLOGIES.forEach((p) => {
      if (!sorted.some((s) => s.id === p.id)) sorted.push(p);
    });
    return sorted;
  }, []);

  const normalPathology = useMemo(
    () => CARDIAC_PATHOLOGIES.find((p) => p.id === 'normal') || orderedPathologies[0],
    [orderedPathologies]
  );

  const [groupFilter, setGroupFilter] = useState<LibraryGroupId>('all');
  const [activeId, setActiveId] = useState<string>('ra');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [compareNormalActive, setCompareNormalActive] = useState<boolean>(false);
  const [activeDuelId, setActiveDuelId] = useState<string | null>(null);

  // Sequential Auto-Play state
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);
  const [stepDurationSec, setStepDurationSec] = useState<number>(10);
  const [stepProgressPct, setStepProgressPct] = useState<number>(0);

  // Acoustic settings
  const [bpm, setBpm] = useState<number>(68);
  const [stethoscopeMode, setStethoscopeMode] = useState<StethoscopeFilterMode>('membrane');
  const [autoStetho, setAutoStetho] = useState<boolean>(true);
  const [maneuver, setManeuver] = useState<RespiratoryManeuver>('normale');

  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

  const visibleList = useMemo(() => {
    if (groupFilter === 'all') return orderedPathologies;
    return orderedPathologies.filter((p) => EAR_CUES[p.id]?.group === groupFilter);
  }, [groupFilter, orderedPathologies]);

  const activePathology = useMemo(() => {
    return (
      orderedPathologies.find((p) => p.id === activeId) ||
      visibleList[0] ||
      orderedPathologies[0]
    );
  }, [activeId, orderedPathologies, visibleList]);

  const heardPathology = compareNormalActive ? normalPathology : activePathology;
  const currentIndexInVisible = visibleList.findIndex((p) => p.id === activePathology.id);

  // Start playing a specific pathology cleanly at its primary focus
  const playPathology = useCallback(
    (target: CardiacPathology, startAudio: boolean = true) => {
      setActiveId(target.id);
      setCompareNormalActive(false);

      const recommendedMode: StethoscopeFilterMode = target.bestStethoscopeMode;
      if (autoStetho) {
        setStethoscopeMode(recommendedMode);
        cardiacAudioEngine.setStethoscopeMode(recommendedMode);
      }

      const targetBpm = target.id === 'galop_sommation' ? 106 : bpm > 95 ? 68 : bpm;
      if (targetBpm !== bpm) {
        setBpm(targetBpm);
        cardiacAudioEngine.setBpm(targetBpm);
      }

      cardiacAudioEngine.setPathology(target);
      cardiacAudioEngine.setActiveZone(target.primaryFocus, false);

      if (startAudio) {
        cardiacAudioEngine.stop();
        cardiacAudioEngine.start(target, target.primaryFocus);
        setIsPlaying(true);
      }
    },
    [autoStetho, bpm]
  );

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      cardiacAudioEngine.stop();
    };
  }, []);

  // Step previous / next in currently visible playlist
  const handleStep = useCallback(
    (direction: -1 | 1) => {
      if (visibleList.length === 0) return;
      const idx = visibleList.findIndex((p) => p.id === activePathology.id);
      const safeIdx = idx === -1 ? 0 : idx;
      const nextIdx = (safeIdx + direction + visibleList.length) % visibleList.length;
      const nextItem = visibleList[nextIdx];
      playPathology(nextItem, true);

      const rowEl = rowRefs.current[nextItem.id];
      if (rowEl) {
        rowEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
    [visibleList, activePathology.id, playPathology]
  );

  // Sequential Auto-Advance timer ("les écouter en suivant")
  useEffect(() => {
    if (!autoAdvance || !isPlaying || compareNormalActive) {
      setStepProgressPct(0);
      return;
    }

    const startMs = performance.now();
    const durationMs = stepDurationSec * 1000;

    const tick = window.setInterval(() => {
      const elapsed = performance.now() - startMs;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setStepProgressPct(pct);
      if (elapsed >= durationMs) {
        handleStep(1);
      }
    }, 100);

    return () => {
      clearInterval(tick);
    };
  }, [autoAdvance, isPlaying, compareNormalActive, stepDurationSec, activePathology.id, handleStep]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      cardiacAudioEngine.stop();
      setIsPlaying(false);
    } else {
      cardiacAudioEngine.setPathology(heardPathology);
      cardiacAudioEngine.setActiveZone(heardPathology.primaryFocus, false);
      cardiacAudioEngine.start(heardPathology, heardPathology.primaryFocus);
      setIsPlaying(true);
    }
  };

  const handleToggleCompareNormal = () => {
    const next = !compareNormalActive;
    setCompareNormalActive(next);
    const target = next ? normalPathology : activePathology;
    cardiacAudioEngine.setPathology(target);
    cardiacAudioEngine.setActiveZone(target.primaryFocus, false);
    if (isPlaying) {
      cardiacAudioEngine.stop();
      cardiacAudioEngine.start(target, target.primaryFocus);
    } else {
      cardiacAudioEngine.start(target, target.primaryFocus);
      setIsPlaying(true);
    }
  };

  const handleChangeStethoscope = (mode: StethoscopeFilterMode) => {
    setAutoStetho(false);
    setStethoscopeMode(mode);
    cardiacAudioEngine.setStethoscopeMode(mode);
  };

  const handleChangeManeuver = (nextManeuver: RespiratoryManeuver) => {
    setManeuver(nextManeuver);
    cardiacAudioEngine.setManeuver(nextManeuver);
  };

  const handleChangeBpm = (nextBpm: number) => {
    setBpm(nextBpm);
    cardiacAudioEngine.setBpm(nextBpm);
  };

  const activeDuel = CLASSIC_EAR_DUELS.find((d) => d.id === activeDuelId) || null;
  const duelA = activeDuel
    ? orderedPathologies.find((p) => p.id === activeDuel.aId) || null
    : null;
  const duelB = activeDuel
    ? orderedPathologies.find((p) => p.id === activeDuel.bId) || null
    : null;

  const activeCue = EAR_CUES[heardPathology.id];
  const activePrimaryZone = AUSCULTATION_ZONES.find(
    (z) => z.id === heardPathology.primaryFocus
  );
  const activeRadiationObj = RADIATION_PATTERNS.find(
    (r) => r.id === heardPathology.radiationZone
  );

  const filterButtons: { id: LibraryGroupId; label: string; count: number }[] = [
    { id: 'all', label: 'Tous les bruits & souffles', count: orderedPathologies.length },
    {
      id: 'systolique',
      label: 'Souffles Systoliques',
      count: orderedPathologies.filter((p) => EAR_CUES[p.id]?.group === 'systolique').length
    },
    {
      id: 'diastolique',
      label: 'Souffles Diastoliques',
      count: orderedPathologies.filter((p) => EAR_CUES[p.id]?.group === 'diastolique').length
    },
    {
      id: 'continu_pericarde',
      label: 'Continu & Péricarde',
      count: orderedPathologies.filter((p) => EAR_CUES[p.id]?.group === 'continu_pericarde')
        .length
    },
    {
      id: 'galops_bruits',
      label: 'Galops & B1/B2',
      count: orderedPathologies.filter((p) => EAR_CUES[p.id]?.group === 'galops_bruits').length
    },
    { id: 'normal', label: 'Normal', count: 1 }
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* 1. SEQUENTIAL EAR-TRAINING PLAYER + LIVE PCG */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        {/* Top Player Header */}
        <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono-tabular font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded">
                  {compareNormalActive
                    ? 'RÉFÉRENCE NORMALE'
                    : `${currentIndexInVisible >= 0 ? currentIndexInVisible + 1 : 1} / ${visibleList.length}`}
                </span>
                <span className="font-medium text-slate-500">
                  {activeCue?.groupLabel}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono-tabular text-slate-600">
                  Foyer : <strong className="text-slate-900">{activePrimaryZone?.shortLabel}</strong>
                </span>
              </div>
              <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate mt-0.5">
                {heardPathology.name}
              </h1>
            </div>
          </div>

          {/* Playback & Sequential Transport Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className="px-2.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
              title="Son précédent"
            >
              <SkipBack className="w-3.5 h-3.5" />
              Précédent
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                isPlaying
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-sky-600 hover:bg-sky-700 text-white'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Écouter
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleStep(1)}
              className="px-2.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
              title="Son suivant"
            >
              Suivant
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <div className="h-5 w-px bg-slate-200 hidden sm:block mx-0.5" />

            {/* Auto-advance sequential mode */}
            <button
              type="button"
              onClick={() => {
                const nextAuto = !autoAdvance;
                setAutoAdvance(nextAuto);
                if (nextAuto && !isPlaying) {
                  playPathology(activePathology, true);
                }
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors whitespace-nowrap cursor-pointer ${
                autoAdvance
                  ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              Écoute enchaînée
            </button>

            {autoAdvance && (
              <select
                value={stepDurationSec}
                onChange={(e) => setStepDurationSec(Number(e.target.value))}
                aria-label="Durée par son"
                className="px-2 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono-tabular text-slate-800 focus:outline-none focus:border-sky-600"
              >
                <option value={6}>6 s / son</option>
                <option value={10}>10 s / son</option>
                <option value={15}>15 s / son</option>
              </select>
            )}

            {/* Instant Normal Reference Calibrator */}
            <button
              type="button"
              onClick={handleToggleCompareNormal}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                compareNormalActive
                  ? 'bg-amber-500 border-amber-500 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {compareNormalActive ? 'Revenir au souffle' : 'Comparer au Cœur Normal'}
            </button>
          </div>
        </div>

        {/* Auto-Advance Progress Bar */}
        {autoAdvance && isPlaying && !compareNormalActive && (
          <div className="h-1 bg-slate-100 w-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-[width] duration-100 ease-linear"
              style={{ width: `${stepProgressPct}%` }}
            />
          </div>
        )}

        {/* Acoustic Controls Strip (Membrane/Cloche, Maneuver, BPM) */}
        <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Membrane / Cloche */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Stéthoscope :</span>
              <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 border border-slate-200 rounded-md">
                <button
                  type="button"
                  onClick={() => handleChangeStethoscope('membrane')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    stethoscopeMode === 'membrane'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Membrane (Aigus)
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeStethoscope('cloche')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    stethoscopeMode === 'cloche'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Cloche (Graves / Galops)
                </button>
              </div>
              <label className="inline-flex items-center gap-1 text-[11px] text-slate-500 cursor-pointer select-none ml-1">
                <input
                  type="checkbox"
                  checked={autoStetho}
                  onChange={(e) => setAutoStetho(e.target.checked)}
                  className="accent-sky-600"
                />
                Auto ({heardPathology.bestStethoscopeMode === 'cloche' ? 'Cloche' : 'Membrane'})
              </label>
            </div>

            {/* Respiratory Maneuver */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Manœuvre :</span>
              <select
                value={maneuver}
                onChange={(e) => handleChangeManeuver(e.target.value as RespiratoryManeuver)}
                className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 focus:outline-none focus:border-sky-600"
              >
                <option value="normale">Respiration normale</option>
                <option value="inspiration_profonde">
                  Inspiration profonde (Carvallo / B2)
                </option>
                <option value="expiration_penchee">
                  Expiration penchée en avant (IA / RA)
                </option>
              </select>
            </div>
          </div>

          {/* BPM */}
          <div className="flex items-center gap-2 font-mono-tabular text-slate-600">
            <span>FC : {bpm} bpm</span>
            <input
              type="range"
              min={45}
              max={120}
              value={bpm}
              onChange={(e) => handleChangeBpm(Number(e.target.value))}
              className="w-20 accent-sky-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Synchronized Phonocardiogram for active sound */}
        <div className="p-3 bg-slate-50/50 border-b border-slate-200">
          <PhonocardiogramCanvas
            pathology={heardPathology}
            isPlaying={isPlaying}
            bpm={bpm}
            blindMode={false}
            onToggleBlindMode={() => {}}
            isRevealed={true}
            maneuver={maneuver}
            stethoscopeMode={stethoscopeMode}
          />
        </div>

        {/* Live Ear-Training Discriminating Strip for Active Sound */}
        <div className="px-4 py-3 bg-white grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="md:col-span-2 p-2.5 rounded-lg bg-sky-50/70 border border-sky-200">
            <div className="font-semibold text-sky-950 mb-0.5">
              Comment le reconnaître à l’oreille :
            </div>
            <p className="text-sky-900 leading-relaxed">{activeCue?.keyDistinction}</p>
            <p className="text-[11px] font-mono-tabular text-sky-700 mt-1">
              Repère auditif : {activeCue?.listenCue}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-slate-500 font-medium mb-0.5">Foyer, Irradiation & B1/B2</div>
            <div className="font-semibold text-slate-900">
              {activePrimaryZone?.name} ({activePrimaryZone?.intercostalSpace})
            </div>
            <div className="text-slate-700 mt-0.5">
              Irradiation : {activeRadiationObj?.shortLabel}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              {formatB1(heardPathology.b1Character)} · {formatB2(heardPathology.b2Character)}
              {heardPathology.extraSoundType !== 'none'
                ? ` · ${formatExtra(heardPathology.extraSoundType)}`
                : ''}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200">
            <div className="text-amber-900 font-semibold mb-0.5">
              À ne pas confondre avec :
            </div>
            <div className="text-amber-950 leading-relaxed">{activeCue?.mainDifferential}</div>
            <div className="text-[11px] text-amber-800 mt-1">
              Manœuvre : {heardPathology.maneuverEffect.description}
            </div>
          </div>
        </div>
      </div>

      {/* 2. CLASSIC EAR DUELS (A/B RAPID COMPARISON) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Duels d’oreille classiques (Basculer en 1 clic pour comparer)
            </h2>
          </div>
          {activeDuel && (
            <button
              type="button"
              onClick={() => setActiveDuelId(null)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Fermer le duel
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CLASSIC_EAR_DUELS.map((duel) => {
            const isSelected = activeDuelId === duel.id;
            return (
              <button
                key={duel.id}
                type="button"
                onClick={() => {
                  setActiveDuelId(duel.id);
                  const first = orderedPathologies.find((p) => p.id === duel.aId);
                  if (first) playPathology(first, true);
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                }`}
              >
                {duel.label}
              </button>
            );
          })}
        </div>

        {activeDuel && duelA && duelB && (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Différence clé :</strong> {activeDuel.summary}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => playPathology(duelA, true)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activePathology.id === duelA.id && isPlaying && !compareNormalActive
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                A · {duelA.shortName}
              </button>
              <button
                type="button"
                onClick={() => playPathology(duelB, true)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activePathology.id === duelB.id && isPlaying && !compareNormalActive
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                B · {duelB.shortName}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. MASTER TABLE OF ALL MURMURS & HEART SOUNDS WITH DISCRIMINATING CRITERIA */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Répertoire Complet des Souffles & Bruits Cardiaques — Critères de Distinction
            </h2>
            <p className="text-xs text-slate-500">
              Cliquez sur une ligne pour l’écouter immédiatement ou lancez l’Écoute enchaînée pour les parcourir dans l’ordre.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg">
            {filterButtons.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  setGroupFilter(btn.id);
                  const nextList =
                    btn.id === 'all'
                      ? orderedPathologies
                      : orderedPathologies.filter((p) => EAR_CUES[p.id]?.group === btn.id);
                  if (nextList.length > 0 && !nextList.some((p) => p.id === activeId)) {
                    playPathology(nextList[0], isPlaying);
                  }
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  groupFilter === btn.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {btn.label}{' '}
                <span className="font-mono-tabular text-[10px] text-slate-400">
                  ({btn.count})
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-3 font-medium w-12 text-center">Écoute</th>
                <th className="py-2.5 px-3 font-medium min-w-[200px]">
                  Souffle / Pathologie
                </th>
                <th className="py-2.5 px-3 font-medium min-w-[160px]">
                  Temps & Morphologie
                </th>
                <th className="py-2.5 px-3 font-medium min-w-[155px]">
                  B1 / B2 & Surajouté
                </th>
                <th className="py-2.5 px-3 font-medium min-w-[165px]">
                  Ton, Intensité & Stétho
                </th>
                <th className="py-2.5 px-3 font-medium min-w-[165px]">
                  Foyer & Irradiation
                </th>
                <th className="py-2.5 px-3 font-medium min-w-[240px]">
                  Critère clé pour le distinguer
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visibleList.map((item, idx) => {
                const isCurrent = item.id === activePathology.id && !compareNormalActive;
                const isRowPlaying = isCurrent && isPlaying;
                const zone = AUSCULTATION_ZONES.find((z) => z.id === item.primaryFocus);
                const rad = RADIATION_PATTERNS.find((r) => r.id === item.radiationZone);
                const cue = EAR_CUES[item.id];

                return (
                  <tr
                    key={item.id}
                    ref={(el) => {
                      rowRefs.current[item.id] = el;
                    }}
                    onClick={() => playPathology(item, true)}
                    className={`cursor-pointer transition-colors align-top ${
                      isCurrent
                        ? 'bg-sky-50/85 ring-1 ring-inset ring-sky-300'
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isRowPlaying) {
                            cardiacAudioEngine.stop();
                            setIsPlaying(false);
                          } else {
                            playPathology(item, true);
                          }
                        }}
                        aria-label={`Écouter ${item.name}`}
                        className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                          isRowPlaying
                            ? 'bg-sky-600 text-white'
                            : isCurrent
                            ? 'bg-sky-100 text-sky-800 border border-sky-300'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {isRowPlaying ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        )}
                      </button>
                      <div className="text-[10px] font-mono-tabular text-slate-400 mt-1">
                        #{idx + 1}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">{item.name}</span>
                        {isCurrent && (
                          <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-sky-700 font-medium mt-0.5">
                        {cue?.groupLabel}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-900">{item.envelopeLabel}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{item.timing}</div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-slate-800 font-medium">
                        {formatB1(item.b1Character)}
                      </div>
                      <div className="text-slate-800">{formatB2(item.b2Character)}</div>
                      {item.extraSoundType !== 'none' && (
                        <div className="text-[11px] font-semibold text-amber-800 mt-0.5">
                          + {formatExtra(item.extraSoundType)}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-slate-800">{item.timbre}</div>
                      <div className="text-[11px] font-mono-tabular text-slate-500 mt-1">
                        {item.intensityGrade} ·{' '}
                        <strong className="text-slate-700">
                          {item.bestStethoscopeMode === 'cloche' ? 'Cloche' : 'Membrane'}
                        </strong>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-900">{zone?.shortLabel}</div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        Irrad. : {rad?.shortLabel}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-slate-900 leading-relaxed">
                        {cue?.keyDistinction}
                      </div>
                      <div className="text-[11px] text-sky-700 font-mono-tabular mt-1">
                        {cue?.listenCue}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
