/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  AUSCULTATION_ZONES,
  AuscultationZoneId,
  CARDIAC_PATHOLOGIES,
  CardiacPathology,
  RADIATION_PATTERNS,
  RadiationPatternId,
  B1CharacterType,
  B2CharacterType,
  ExtraSoundType,
  MurmurTimingChoice,
  MurmurTypeChoice,
  MurmurIntensityChoice,
  MurmurToneChoice
} from './data/cardiacPathologies';
import {
  cardiacAudioEngine,
  RespiratoryManeuver,
  StethoscopeFilterMode
} from './services/cardiacAudioEngine';
import { ThoraxAuscultationMap } from './components/ThoraxAuscultationMap';
import { PhonocardiogramCanvas } from './components/PhonocardiogramCanvas';
import { AcousticControlBar } from './components/AcousticControlBar';
import { ClinicalQuizDeck } from './components/ClinicalQuizDeck';
import { SemiologyAtlasView } from './components/SemiologyAtlasView';
import { PcgDrawingWorkshop } from './components/PcgDrawingWorkshop';
import { MurmurLibraryGuide } from './components/MurmurLibraryGuide';
import { Volume2, VolumeX, RotateCcw, Check, X, Play, EyeOff } from 'lucide-react';

type ActiveTab =
  | 'entrainement'
  | 'bibliotheque'
  | 'atelier_dessin'
  | 'ecos'
  | 'atlas'
  | 'reperes';

interface QuizAttemptRecord {
  caseNumber: number;
  pathology: CardiacPathology;
  selectedZone: AuscultationZoneId;
  selectedRadiation: RadiationPatternId;
  selectedPathologyId: string;
  isZoneCorrect: boolean;
  isRadiationCorrect: boolean;
  isPathologyCorrect: boolean;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('entrainement');

  // Audio Engine State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [bpm, setBpm] = useState<number>(68);
  const [stethoscopeMode, setStethoscopeMode] = useState<StethoscopeFilterMode>('membrane');
  const [maneuver, setManeuver] = useState<RespiratoryManeuver>('normale');
  const [spatialExploration, setSpatialExploration] = useState<boolean>(false);

  // Visual Overlays State — Phonocardiogram shown by default (blindMode = false)
  const [showAnatomicalLandmarks, setShowAnatomicalLandmarks] = useState<boolean>(true);
  const [showCardiacSilhouette, setShowCardiacSilhouette] = useState<boolean>(false);
  const [blindMode, setBlindMode] = useState<boolean>(false);
  const [hideVignette, setHideVignette] = useState<boolean>(false);

  // Current Case / Pathology State
  const [currentPathology, setCurrentPathology] = useState<CardiacPathology>(
    CARDIAC_PATHOLOGIES[0]
  );
  const [vignetteIndex, setVignetteIndex] = useState<number>(0);

  // Student Quiz Selection State (Step-by-step clinical reasoning)
  const [selectedB1, setSelectedB1] = useState<B1CharacterType | null>(null);
  const [selectedB2Anomaly, setSelectedB2Anomaly] = useState<B2CharacterType | null>(null);
  const [selectedExtraSound, setSelectedExtraSound] = useState<ExtraSoundType | null>(null);
  const [selectedMurmurTiming, setSelectedMurmurTiming] = useState<MurmurTimingChoice | null>(null);
  const [selectedMurmurType, setSelectedMurmurType] = useState<MurmurTypeChoice | null>(null);
  const [selectedMurmurIntensity, setSelectedMurmurIntensity] =
    useState<MurmurIntensityChoice | null>(null);
  const [selectedMurmurTone, setSelectedMurmurTone] = useState<MurmurToneChoice | null>(null);
  const [selectedZone, setSelectedZone] = useState<AuscultationZoneId | null>(null);
  const [listeningZone, setListeningZone] = useState<AuscultationZoneId>('aortique');
  const [selectedPathologyId, setSelectedPathologyId] = useState<string | null>(null);
  const [selectedRadiation, setSelectedRadiation] = useState<RadiationPatternId | null>(null);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);

  // Session Score & ECOS Exam Queue
  const [caseNumber, setCaseNumber] = useState<number>(1);
  const [attemptHistory, setAttemptHistory] = useState<QuizAttemptRecord[]>([]);
  const [ecosQueue, setEcosQueue] = useState<CardiacPathology[]>([]);
  const [ecosCompleted, setEcosCompleted] = useState<boolean>(false);

  // Pick a random pathology (avoiding immediate repeat)
  const loadRandomCase = useCallback(
    (autoPlay: boolean = true, customPathology?: CardiacPathology) => {
      let nextPathology = customPathology;
      if (!nextPathology) {
        const candidates = CARDIAC_PATHOLOGIES.filter((p) => p.id !== currentPathology.id);
        nextPathology = candidates[Math.floor(Math.random() * candidates.length)];
      }

      const nextVignetteIdx = Math.floor(
        Math.random() * nextPathology.clinicalVignettes.length
      );

      setCurrentPathology(nextPathology);
      setVignetteIndex(nextVignetteIdx);
      setSelectedB1(null);
      setSelectedB2Anomaly(null);
      setSelectedExtraSound(null);
      setSelectedMurmurTiming(null);
      setSelectedMurmurType(null);
      setSelectedMurmurIntensity(null);
      setSelectedMurmurTone(null);
      setSelectedZone(null);
      setSelectedPathologyId(null);
      setSelectedRadiation(null);
      setIsRevealed(false);

      setListeningZone(nextPathology.primaryFocus);
      cardiacAudioEngine.setPathology(nextPathology);
      cardiacAudioEngine.setActiveZone(nextPathology.primaryFocus, spatialExploration);

      if (autoPlay) {
        cardiacAudioEngine.start(nextPathology, nextPathology.primaryFocus);
        setIsPlaying(true);
      }
    },
    [currentPathology.id, spatialExploration]
  );

  // Start a structured 10-case ECOS exam
  const startEcosSession = useCallback(() => {
    const shuffled = [...CARDIAC_PATHOLOGIES].sort(() => Math.random() - 0.5).slice(0, 10);
    setEcosQueue(shuffled);
    setEcosCompleted(false);
    setAttemptHistory([]);
    setCaseNumber(1);
    setBlindMode(false);
    loadRandomCase(true, shuffled[0]);
  }, [loadRandomCase]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      cardiacAudioEngine.stop();
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      cardiacAudioEngine.stop();
      setIsPlaying(false);
    } else {
      cardiacAudioEngine.start(currentPathology, listeningZone);
      setIsPlaying(true);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    cardiacAudioEngine.setMuted(nextMuted);
  };

  const handleChangeBpm = (nextBpm: number) => {
    setBpm(nextBpm);
    cardiacAudioEngine.setBpm(nextBpm);
  };

  const handleChangeStethoscopeMode = (mode: StethoscopeFilterMode) => {
    setStethoscopeMode(mode);
    cardiacAudioEngine.setStethoscopeMode(mode);
  };

  const handleChangeManeuver = (nextManeuver: RespiratoryManeuver) => {
    setManeuver(nextManeuver);
    cardiacAudioEngine.setManeuver(nextManeuver);
  };

  const handleToggleSpatialExploration = (spatial: boolean) => {
    setSpatialExploration(spatial);
    cardiacAudioEngine.setFocusedMaxListen(!spatial);
  };

  // When clicking a focus on the thorax or in the quiz deck
  const handleSelectZone = (zoneId: AuscultationZoneId) => {
    if (!isRevealed) {
      setSelectedZone(zoneId);
    }
    setListeningZone(zoneId);
    cardiacAudioEngine.setActiveZone(zoneId, spatialExploration);
    if (!isPlaying) {
      cardiacAudioEngine.start(currentPathology, zoneId);
      setIsPlaying(true);
    }
  };

  // Handle murmur timing selection (resets incompatible murmur sub-selections)
  const handleSelectMurmurTiming = (timing: MurmurTimingChoice) => {
    setSelectedMurmurTiming(timing);
    if (timing === 'aucun') {
      setSelectedMurmurType(null);
      setSelectedMurmurIntensity(null);
      setSelectedMurmurTone(null);
    } else if (timing === 'continu') {
      setSelectedMurmurType('continu_tunnellaire');
    } else if (timing === 'frottement') {
      setSelectedMurmurType('frottement_va_et_vient');
    } else {
      setSelectedMurmurType(null);
    }
  };

  // Validate current quiz response
  const handleValidateQuiz = () => {
    const hasMurmur = selectedMurmurTiming !== null && selectedMurmurTiming !== 'aucun';
    const murmurComplete =
      selectedMurmurTiming === 'aucun' ||
      (hasMurmur &&
        selectedMurmurType !== null &&
        selectedMurmurIntensity !== null &&
        selectedMurmurTone !== null);

    if (
      !selectedB1 ||
      !selectedB2Anomaly ||
      !selectedExtraSound ||
      !murmurComplete ||
      !selectedZone ||
      !selectedPathologyId ||
      !selectedRadiation
    ) {
      return;
    }

    setIsRevealed(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const isZoneOk =
      selectedZone === currentPathology.primaryFocus ||
      Boolean(currentPathology.acceptedSecondaryFoci?.includes(selectedZone));
    const isRadiationOk = selectedRadiation === currentPathology.radiationZone;
    const isPathOk = selectedPathologyId === currentPathology.id;

    setAttemptHistory((prev) => [
      ...prev,
      {
        caseNumber,
        pathology: currentPathology,
        selectedZone,
        selectedRadiation,
        selectedPathologyId,
        isZoneCorrect: isZoneOk,
        isRadiationCorrect: isRadiationOk,
        isPathologyCorrect: isPathOk
      }
    ]);
  };

  // Proceed to next case
  const handleNextCase = () => {
    if (activeTab === 'ecos') {
      if (caseNumber >= 10) {
        setEcosCompleted(true);
        cardiacAudioEngine.stop();
        setIsPlaying(false);
        return;
      }
      const nextIdx = caseNumber;
      setCaseNumber(nextIdx + 1);
      loadRandomCase(true, ecosQueue[nextIdx]);
    } else {
      setCaseNumber((c) => c + 1);
      loadRandomCase(true);
    }
  };

  // Switch tab handler
  const handleSwitchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'atelier_dessin' || tab === 'bibliotheque') {
      cardiacAudioEngine.stop();
      setIsPlaying(false);
    } else if (tab === 'ecos') {
      startEcosSession();
    } else if (tab === 'atlas') {
      setBlindMode(false);
      setIsRevealed(true);
      setSelectedZone(currentPathology.primaryFocus);
      setSelectedRadiation(currentPathology.radiationZone);
    } else if (tab === 'entrainement') {
      setBlindMode(false);
      setEcosCompleted(false);
      if (isRevealed) {
        loadRandomCase(false);
      }
    }
  };

  const currentVignette =
    currentPathology.clinicalVignettes[vignetteIndex] ||
    currentPathology.clinicalVignettes[0];

  const correctSoundCount = attemptHistory.filter((a) => a.isPathologyCorrect).length;
  const correctZoneCount = attemptHistory.filter((a) => a.isZoneCorrect).length;
  const correctRadiationCount = attemptHistory.filter((a) => a.isRadiationCorrect).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* 3-Zone Top Navigation Bar Contract */}
      <header className="flex items-center justify-between px-6 py-3.5 bg-white border-b border-slate-200 sticky top-0 z-30">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleSwitchTab('entrainement');
          }}
          className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap"
        >
          CardioAuscult
        </a>

        {/* Zone 2: clean text navigation links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleSwitchTab('entrainement')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'entrainement'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-sky-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Entraînement
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('bibliotheque')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'bibliotheque'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-sky-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Tous les Souffles
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('atelier_dessin')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'atelier_dessin'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-sky-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Atelier Dessin PCG
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('ecos')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'ecos'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-sky-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Examen ECOS
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('atlas')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'atlas'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-sky-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Atlas
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('reperes')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'reperes'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-sky-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Repères EIC
          </button>
        </nav>

        {/* Zone 3: 2 primary actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleMute}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-rose-600" />
                Son coupé
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                Audio actif
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeTab === 'ecos') {
                startEcosSession();
              } else if (activeTab === 'atelier_dessin') {
                // Handled in workshop
                handleSwitchTab('atelier_dessin');
              } else {
                setActiveTab('entrainement');
                setCaseNumber((c) => c + 1);
                loadRandomCase(true);
              }
            }}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Nouveau son aléatoire
          </button>
        </div>
      </header>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex items-center gap-1 px-4 py-2 bg-white border-b border-slate-200 overflow-x-auto">
        {(
          [
            { id: 'entrainement', label: 'Entraînement' },
            { id: 'bibliotheque', label: 'Tous les Souffles' },
            { id: 'atelier_dessin', label: 'Dessin PCG' },
            { id: 'ecos', label: 'Examen ECOS' },
            { id: 'atlas', label: 'Atlas' },
            { id: 'reperes', label: 'Repères EIC' }
          ] as { id: ActiveTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSwitchTab(item.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              activeTab === item.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Sub-Header Clinical Telemetry Strip */}
      <div className="bg-slate-100/80 border-b border-slate-200 px-6 py-2">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">
              Simulateur d’Auscultation & Phonocardiographie (DFGSM / DFASM / EDN)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Mode actif :{' '}
              <strong className="text-slate-900">
                {activeTab === 'entrainement' &&
                  'Raisonnement Clinique (B1/B2, Surajouté, Souffle, Foyer & Diagnostic)'}
                {activeTab === 'bibliotheque' &&
                  'Répertoire Complet des Souffles, Critères de Distinction & Écoute Enchaînée'}
                {activeTab === 'atelier_dessin' &&
                  'Atelier Graphique : Écoute d’un son aléatoire, Dessin libre du phonogramme & Diagnostic'}
                {activeTab === 'ecos' && 'Station ECOS Chronométrée (10 cas)'}
                {activeTab === 'atlas' && 'Atlas Sémiologique & Diagnostic Différentiel'}
                {activeTab === 'reperes' && 'Topographie des Espaces Intercostaux'}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono-tabular">
            <span>
              Cas validés : <strong className="text-slate-900">{attemptHistory.length}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Souffles :{' '}
              <strong className="text-emerald-700">
                {correctSoundCount}/{attemptHistory.length}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Foyers :{' '}
              <strong className="text-sky-700">
                {correctZoneCount}/{attemptHistory.length}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Irradiations :{' '}
              <strong className="text-amber-700">
                {correctRadiationCount}/{attemptHistory.length}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Workspace Container */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* TAB: BIBLIOTHÈQUE COMPLÈTE & ÉCOUTE ENCHAÎNÉE */}
        {activeTab === 'bibliotheque' ? (
          <MurmurLibraryGuide />
        ) : activeTab === 'atelier_dessin' ? (
          <PcgDrawingWorkshop onBackToTraining={() => handleSwitchTab('entrainement')} />
        ) : activeTab === 'reperes' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <ThoraxAuscultationMap
                selectedZone={selectedZone || 'aortique'}
                selectedRadiation={selectedRadiation}
                listeningZone={listeningZone}
                onSelectZone={handleSelectZone}
                pathology={currentPathology}
                showAnatomicalLandmarks={true}
                onToggleLandmarks={() => setShowAnatomicalLandmarks((v) => !v)}
                showCardiacSilhouette={true}
                onToggleSilhouette={() => setShowCardiacSilhouette((v) => !v)}
                isRevealed={false}
                isPlaying={isPlaying}
              />
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h1 className="font-display text-xl font-semibold text-slate-900 mb-2">
                  Repérage Palpatoire & Topographie des Foyers d’Auscultation
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  En clinique, un foyer d’auscultation ne correspond pas toujours à la projection anatomique exacte de la valve, mais au point de la paroi thoracique où le flux sanguin issu de cette valve se propage avec le maximum d’intensité acoustique.
                </p>

                <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-lg mb-5">
                  <div className="text-xs font-semibold text-sky-950 mb-1">
                    Méthode clinique pour trouver le 2e Espace Intercostal (Angle de Louis) :
                  </div>
                  <p className="text-xs text-sky-900 leading-relaxed">
                    1. Palpez la fourchette sternale en haut du manubrium. 2. Descendez les doigts verticalement de 4 à 5 cm jusqu’à percevoir une crête osseuse horizontale saillante : c’est <strong>l’Angle sternal de Louis</strong> (jonction manubrio-sternale). 3. Le cartilage costal qui s’insère latéralement sur cet angle est toujours la <strong>2e côte</strong>. L’espace situé juste en dessous est donc le <strong>2e espace intercostal (EIC)</strong>.
                  </p>
                </div>

                <h2 className="text-sm font-semibold text-slate-900 mb-3">
                  Récapitulatif des 5 Foyers Principaux & 2 Zones d’Irradiation
                </h2>

                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                  {AUSCULTATION_ZONES.map((zone) => (
                    <div
                      key={zone.id}
                      onClick={() => handleSelectZone(zone.id)}
                      className="p-3 bg-white hover:bg-slate-50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {zone.name}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-mono-tabular text-sky-700 font-medium">
                            {zone.anatomicalPosition}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{zone.description}</p>
                      </div>
                      <span className="text-[11px] font-mono-tabular text-slate-500 shrink-0">
                        Cliquer pour cibler
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'ecos' && ecosCompleted ? (
          /* ECOS EXAM FINAL SUMMARY REPORT */
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-5xl mx-auto w-full flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Bilan de la Station ECOS — Auscultation Cardiaque
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Évaluation sur 10 cas cliniques : Souffle, Foyer maximal (EIC) & Irradiation
                </p>
              </div>

              <button
                type="button"
                onClick={startEcosSession}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Relancer une nouvelle session ECOS (10 cas)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs text-slate-500">Diagnostic du souffle</div>
                <div className="text-2xl font-mono-tabular font-semibold text-slate-900 mt-1">
                  {correctSoundCount} / {attemptHistory.length}
                </div>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs text-slate-500">Localisation précise (EIC)</div>
                <div className="text-2xl font-mono-tabular font-semibold text-slate-900 mt-1">
                  {correctZoneCount} / {attemptHistory.length}
                </div>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs text-slate-500">Irradiation sémiologique</div>
                <div className="text-2xl font-mono-tabular font-semibold text-slate-900 mt-1">
                  {correctRadiationCount} / {attemptHistory.length}
                </div>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs text-slate-500">Score global combiné</div>
                <div className="text-2xl font-mono-tabular font-semibold text-sky-700 mt-1">
                  {Math.round(
                    ((correctSoundCount + correctZoneCount + correctRadiationCount) /
                      Math.max(1, attemptHistory.length * 3)) *
                      100
                  )}{' '}
                  %
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 px-3 font-mono-tabular">#</th>
                    <th className="py-2.5 px-3">Souffle envoyé</th>
                    <th className="py-2.5 px-3">Votre diagnostic</th>
                    <th className="py-2.5 px-3">Localisation (Foyer)</th>
                    <th className="py-2.5 px-3">Irradiation</th>
                    <th className="py-2.5 px-3 text-right">Réécoute</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {attemptHistory.map((att) => {
                    const userPath = CARDIAC_PATHOLOGIES.find(
                      (p) => p.id === att.selectedPathologyId
                    );
                    const expectedZone = AUSCULTATION_ZONES.find(
                      (z) => z.id === att.pathology.primaryFocus
                    );
                    const userZone = AUSCULTATION_ZONES.find(
                      (z) => z.id === att.selectedZone
                    );
                    const expectedRad = RADIATION_PATTERNS.find(
                      (r) => r.id === att.pathology.radiationZone
                    );
                    const userRad = RADIATION_PATTERNS.find(
                      (r) => r.id === att.selectedRadiation
                    );

                    return (
                      <tr key={att.caseNumber}>
                        <td className="py-2.5 px-3 font-mono-tabular font-semibold">
                          {att.caseNumber}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          {att.pathology.name}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              att.isPathologyCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {att.isPathologyCorrect ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <X className="w-3.5 h-3.5" />
                            )}
                            {userPath?.shortName || att.selectedPathologyId}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-col">
                            <span
                              className={`inline-flex items-center gap-1 font-mono-tabular font-medium ${
                                att.isZoneCorrect ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {att.isZoneCorrect ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <X className="w-3.5 h-3.5" />
                              )}
                              {userZone?.shortLabel}
                            </span>
                            {!att.isZoneCorrect && (
                              <span className="text-[11px] text-slate-500">
                                Attendu : {expectedZone?.shortLabel}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-col">
                            <span
                              className={`inline-flex items-center gap-1 font-medium ${
                                att.isRadiationCorrect ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {att.isRadiationCorrect ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <X className="w-3.5 h-3.5" />
                              )}
                              {userRad?.shortLabel}
                            </span>
                            {!att.isRadiationCorrect && (
                              <span className="text-[11px] text-slate-500">
                                Attendu : {expectedRad?.shortLabel}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setCurrentPathology(att.pathology);
                              cardiacAudioEngine.start(
                                att.pathology,
                                att.pathology.primaryFocus
                              );
                              setIsPlaying(true);
                            }}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            Réécouter
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* STANDARD WORKBENCH: PHONOCARDIOGRAM FIRST + STETHOSCOPE CONTROLS + THORAX MAP & QUIZ/ATLAS */
          <>
            {/* 1. Phonocardiogram (PCG) — Hidden before correction in Training/ECOS, always shown in Atlas */}
            {isRevealed || activeTab === 'atlas' ? (
              <PhonocardiogramCanvas
                pathology={currentPathology}
                isPlaying={isPlaying}
                bpm={bpm}
                blindMode={activeTab === 'atlas' ? blindMode : false}
                onToggleBlindMode={() => setBlindMode((b) => !b)}
                isRevealed={true}
                maneuver={maneuver}
                stethoscopeMode={stethoscopeMode}
              />
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <EyeOff className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="font-semibold text-slate-900">
                    Phonocardiogramme masqué avant la correction
                  </span>
                  <span className="hidden sm:inline text-slate-500">
                    · Écoutez au stéthoscope (B1/B2, bruit surajouté, souffle) puis validez pour révéler le tracé PCG.
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] font-medium text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded">
                  Mode Auscultation Clinique
                </span>
              </div>
            )}

            {/* 2. Acoustic & Stethoscope Control Console */}
            <AcousticControlBar
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              bpm={bpm}
              onChangeBpm={handleChangeBpm}
              stethoscopeMode={stethoscopeMode}
              onChangeStethoscopeMode={handleChangeStethoscopeMode}
              maneuver={maneuver}
              onChangeManeuver={handleChangeManeuver}
              spatialExploration={spatialExploration}
              onToggleSpatialExploration={handleToggleSpatialExploration}
            />

            {/* 3. Two-Zone Interactive Stage: Left = Thorax Auscultation Map, Right = Quiz Deck or Atlas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column (5 cols): Interactive Anatomical Thorax */}
              <div className="lg:col-span-5 lg:sticky lg:top-20">
                <ThoraxAuscultationMap
                  selectedZone={selectedZone}
                  selectedRadiation={selectedRadiation}
                  listeningZone={listeningZone}
                  onSelectZone={handleSelectZone}
                  pathology={currentPathology}
                  showAnatomicalLandmarks={showAnatomicalLandmarks}
                  onToggleLandmarks={() => setShowAnatomicalLandmarks((v) => !v)}
                  showCardiacSilhouette={showCardiacSilhouette}
                  onToggleSilhouette={() => setShowCardiacSilhouette((v) => !v)}
                  isRevealed={isRevealed || activeTab === 'atlas'}
                  isPlaying={isPlaying}
                  hideLabelsForExam={activeTab === 'ecos' && !isRevealed}
                />
              </div>

              {/* Right Column (7 cols): Clinical Quiz Deck OR Semiology Atlas */}
              <div className="lg:col-span-7">
                {activeTab === 'atlas' ? (
                  <SemiologyAtlasView
                    activePathology={currentPathology}
                    onSelectPathology={(p) => {
                      setCurrentPathology(p);
                      setSelectedZone(p.primaryFocus);
                      setSelectedRadiation(p.radiationZone);
                      setListeningZone(p.primaryFocus);
                      cardiacAudioEngine.setPathology(p);
                      cardiacAudioEngine.setActiveZone(p.primaryFocus, spatialExploration);
                    }}
                    isPlaying={isPlaying}
                    onPlayPathology={(p) => {
                      setCurrentPathology(p);
                      setSelectedZone(p.primaryFocus);
                      setSelectedRadiation(p.radiationZone);
                      setListeningZone(p.primaryFocus);
                      cardiacAudioEngine.start(p, p.primaryFocus);
                      setIsPlaying(true);
                    }}
                  />
                ) : (
                  <ClinicalQuizDeck
                    pathology={currentPathology}
                    vignette={currentVignette}
                    hideVignette={hideVignette}
                    onToggleHideVignette={() => setHideVignette((v) => !v)}
                    selectedB1={selectedB1}
                    onSelectB1={setSelectedB1}
                    selectedB2Anomaly={selectedB2Anomaly}
                    onSelectB2Anomaly={setSelectedB2Anomaly}
                    selectedExtraSound={selectedExtraSound}
                    onSelectExtraSound={setSelectedExtraSound}
                    selectedMurmurTiming={selectedMurmurTiming}
                    onSelectMurmurTiming={handleSelectMurmurTiming}
                    selectedMurmurType={selectedMurmurType}
                    onSelectMurmurType={setSelectedMurmurType}
                    selectedMurmurIntensity={selectedMurmurIntensity}
                    onSelectMurmurIntensity={setSelectedMurmurIntensity}
                    selectedMurmurTone={selectedMurmurTone}
                    onSelectMurmurTone={setSelectedMurmurTone}
                    selectedZone={selectedZone}
                    onSelectZone={handleSelectZone}
                    selectedRadiation={selectedRadiation}
                    onSelectRadiation={setSelectedRadiation}
                    selectedPathologyId={selectedPathologyId}
                    onSelectPathologyId={setSelectedPathologyId}
                    isRevealed={isRevealed}
                    onValidate={handleValidateQuiz}
                    onNextCase={handleNextCase}
                    caseNumber={caseNumber}
                    totalCases={activeTab === 'ecos' ? 10 : undefined}
                  />
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Quiet Clinical Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-4 mt-auto">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            CardioAuscult — Outil pédagogique d’entraînement à la sémiologie cardiaque (DFGSM2 / DFASM / EDN)
          </span>
          <span>
            Phonocardiogramme temps réel B1/B2, bruits surajoutés et souffles valvulaires
          </span>
        </div>
      </footer>
    </div>
  );
}
