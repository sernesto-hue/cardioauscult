import React, { useState } from 'react';
import {
  AUSCULTATION_ZONES,
  AuscultationZoneId,
  CARDIAC_PATHOLOGIES,
  CardiacPathology,
  ClinicalVignette,
  RADIATION_PATTERNS,
  RadiationPatternId,
  B1CharacterType,
  B2CharacterType,
  ExtraSoundType,
  MurmurTimingChoice,
  MurmurTypeChoice,
  MurmurIntensityChoice,
  MurmurToneChoice,
  getSemiologyExpectedProfile
} from '../data/cardiacPathologies';
import {
  Check,
  X,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
  Activity,
  Stethoscope
} from 'lucide-react';

interface ClinicalQuizDeckProps {
  pathology: CardiacPathology;
  vignette: ClinicalVignette;
  hideVignette: boolean;
  onToggleHideVignette: () => void;
  // Step 1: B1 & B2
  selectedB1: B1CharacterType | null;
  onSelectB1: (b1: B1CharacterType) => void;
  selectedB2Anomaly: B2CharacterType | null;
  onSelectB2Anomaly: (b2: B2CharacterType) => void;
  // Step 2: Extra sound
  selectedExtraSound: ExtraSoundType | null;
  onSelectExtraSound: (extra: ExtraSoundType) => void;
  // Step 3: Murmur characterization (Timing, Type, Intensity, Tone)
  selectedMurmurTiming: MurmurTimingChoice | null;
  onSelectMurmurTiming: (timing: MurmurTimingChoice) => void;
  selectedMurmurType: MurmurTypeChoice | null;
  onSelectMurmurType: (type: MurmurTypeChoice) => void;
  selectedMurmurIntensity: MurmurIntensityChoice | null;
  onSelectMurmurIntensity: (intensity: MurmurIntensityChoice) => void;
  selectedMurmurTone: MurmurToneChoice | null;
  onSelectMurmurTone: (tone: MurmurToneChoice) => void;
  // Step 4: Localization & Radiation
  selectedZone: AuscultationZoneId | null;
  onSelectZone: (zone: AuscultationZoneId) => void;
  selectedRadiation: RadiationPatternId | null;
  onSelectRadiation: (rad: RadiationPatternId) => void;
  // Step 5: Probable pathology
  selectedPathologyId: string | null;
  onSelectPathologyId: (id: string) => void;
  // Quiz lifecycle
  isRevealed: boolean;
  onValidate: () => void;
  onNextCase: () => void;
  caseNumber: number;
  totalCases?: number;
}

const B1_OPTIONS: { id: B1CharacterType; label: string; desc: string }[] = [
  {
    id: 'normal',
    label: 'B1 Normal',
    desc: 'Fermeture AV normale (« Toum » net)'
  },
  {
    id: 'eclat',
    label: 'Éclat de B1',
    desc: 'Claquement sec et intense (ex. RM)'
  },
  {
    id: 'assourdi',
    label: 'B1 Assourdi / Diminué',
    desc: 'Fermeture atténuée ou masquée (IM, épanchement)'
  }
];

const B2_ANOMALY_OPTIONS: { id: B2CharacterType; label: string; desc: string }[] = [
  {
    id: 'normal',
    label: 'B2 Normal',
    desc: 'Normal (ou dédoublement physiologique à l’inspiration)'
  },
  {
    id: 'aboli',
    label: 'B2 Diminué / Aboli',
    desc: 'Atténué ou aboli (RA calcifié, tamponnade)'
  },
  {
    id: 'eclat_p2',
    label: 'Éclat de B2 (P2)',
    desc: 'Claquement pulmonaire sec et métallique (HTAP)'
  },
  {
    id: 'dedoublement_large_fixe',
    label: 'Dédoublement large & fixe',
    desc: 'A2–P2 séparés sans variation respiratoire (CIA)'
  },
  {
    id: 'dedoublement_paradoxal',
    label: 'Dédoublement paradoxal',
    desc: 'Élargi en expiration, se resserre à l’inspiration (BBG)'
  }
];

const EXTRA_SOUND_OPTIONS: { id: ExtraSoundType; label: string; desc: string }[] = [
  {
    id: 'none',
    label: 'Aucun bruit surajouté',
    desc: 'Rythme pur à 2 temps'
  },
  {
    id: 'b3_galop',
    label: 'Galop B3 (Protodiastolique)',
    desc: 'Bruit sourd en début de diastole (« Ken-tuck-y »)'
  },
  {
    id: 'b4_galop',
    label: 'Galop B4 (Présystolique)',
    desc: 'Bruit sourd juste avant B1 (« Ten-nes-see »)'
  },
  {
    id: 'galop_sommation',
    label: 'Galop de sommation (B3 + B4)',
    desc: 'Bruit mésodiastolique franc en tachycardie'
  },
  {
    id: 'com',
    label: 'Claquement d’ouverture (COM)',
    desc: 'Claquement sec ~80 ms après B2 (RM)'
  },
  {
    id: 'clic_mesosystolique',
    label: 'Clic mésosystolique',
    desc: 'Clic sec au milieu de la systole (PVM)'
  }
];

const MURMUR_TIMING_OPTIONS: { id: MurmurTimingChoice; label: string; desc: string }[] = [
  {
    id: 'aucun',
    label: 'Aucun souffle',
    desc: 'Silence systolique et diastolique'
  },
  {
    id: 'systolique',
    label: 'Systolique',
    desc: 'Entre B1 et B2 (petit silence)'
  },
  {
    id: 'diastolique',
    label: 'Diastolique',
    desc: 'Entre B2 et B1 (grand silence)'
  },
  {
    id: 'continu',
    label: 'Continu',
    desc: 'Systolo-diastolique, chevauche B2'
  },
  {
    id: 'frottement',
    label: 'Frottement (3 temps)',
    desc: 'Va-et-vient systolo-diastolique superficiel'
  }
];

const MURMUR_TYPE_OPTIONS: {
  id: MurmurTypeChoice;
  label: string;
  desc: string;
  timingGroup: MurmurTimingChoice;
}[] = [
  {
    id: 'ejectionnel',
    label: 'Éjectionnel (losangique)',
    desc: 'Crescendo-decrescendo mésosystolique avec intervalle libre après B1',
    timingGroup: 'systolique'
  },
  {
    id: 'regurgitation_holosystolique',
    label: 'Régurgitation (holosystolique en plateau)',
    desc: 'Rectangulaire, d’emblée maximal dès B1 jusqu’à B2',
    timingGroup: 'systolique'
  },
  {
    id: 'telesystolique',
    label: 'Télésystolique (crescendo)',
    desc: 'Débute tardivement en systole jusqu’à B2',
    timingGroup: 'systolique'
  },
  {
    id: 'decrescendo_diastolique',
    label: 'Régurgitation diastolique (decrescendo)',
    desc: 'Débute dès B2 et décroît progressivement en diastole',
    timingGroup: 'diastolique'
  },
  {
    id: 'roulement_diastolique',
    label: 'Roulement diastolique',
    desc: 'Mésodiastolique avec renforcement présystolique',
    timingGroup: 'diastolique'
  },
  {
    id: 'continu_tunnellaire',
    label: 'Continu (tunnellaire)',
    desc: 'Renforcement télésystolique autour de B2',
    timingGroup: 'continu'
  },
  {
    id: 'frottement_va_et_vient',
    label: 'Frottement superficiel (va-et-vient)',
    desc: 'Bruit péricardique indépendant des bruits valvulaires',
    timingGroup: 'frottement'
  }
];

const MURMUR_INTENSITY_OPTIONS: { id: MurmurIntensityChoice; label: string; desc: string }[] = [
  {
    id: 'faible',
    label: 'Faible (1/6 – 2/6)',
    desc: 'Discret, perçu attentivement au calme'
  },
  {
    id: 'moderee',
    label: 'Modérée (3/6)',
    desc: 'Net et franc, sans frémissement palpatoire'
  },
  {
    id: 'intense',
    label: 'Intense / Frémissante (4/6 – 5/6)',
    desc: 'Fort, volontiers associé à un frémissement'
  }
];

const MURMUR_TONE_OPTIONS: { id: MurmurToneChoice; label: string; desc: string }[] = [
  {
    id: 'rude_rapeux',
    label: 'Rude, râpeux',
    desc: 'Tonalité moyenne-grave, rugueux'
  },
  {
    id: 'doux_vapeur',
    label: 'Doux, en jet de vapeur',
    desc: 'Tonalité moyenne-aiguë, soufflant'
  },
  {
    id: 'doux_aspiratif_aigu',
    label: 'Doux, humé, aspiratif (aigu)',
    desc: 'Haute tonalité, lointain, soufflant doux'
  },
  {
    id: 'grave_roulement',
    label: 'Grave, sourd (roulement)',
    desc: 'Basse fréquence, grondant (mieux à la cloche)'
  },
  {
    id: 'tunnellaire',
    label: 'Tunnellaire / machine à vapeur',
    desc: 'Grondement continu à renforcement autour de B2'
  },
  {
    id: 'superficiel_cuir',
    label: 'Superficiel, « cuir neuf »',
    desc: 'Crissement râpeux très proche de l’oreille'
  }
];

const LABEL_MAP: {
  b1: Record<string, string>;
  b2: Record<string, string>;
  extra: Record<string, string>;
  timing: Record<string, string>;
  type: Record<string, string>;
  intensity: Record<string, string>;
  tone: Record<string, string>;
} = {
  b1: Object.fromEntries(B1_OPTIONS.map((o) => [o.id, o.label])),
  b2: Object.fromEntries(B2_ANOMALY_OPTIONS.map((o) => [o.id, o.label])),
  extra: Object.fromEntries(EXTRA_SOUND_OPTIONS.map((o) => [o.id, o.label])),
  timing: Object.fromEntries(MURMUR_TIMING_OPTIONS.map((o) => [o.id, o.label])),
  type: {
    aucun: 'Aucun souffle',
    ...Object.fromEntries(MURMUR_TYPE_OPTIONS.map((o) => [o.id, o.label]))
  },
  intensity: {
    aucun: 'Aucun souffle (0/6)',
    ...Object.fromEntries(MURMUR_INTENSITY_OPTIONS.map((o) => [o.id, o.label]))
  },
  tone: {
    aucun: 'Aucun souffle',
    ...Object.fromEntries(MURMUR_TONE_OPTIONS.map((o) => [o.id, o.label]))
  }
};

export const ClinicalQuizDeck: React.FC<ClinicalQuizDeckProps> = ({
  pathology,
  vignette,
  hideVignette,
  onToggleHideVignette,
  selectedB1,
  onSelectB1,
  selectedB2Anomaly,
  onSelectB2Anomaly,
  selectedExtraSound,
  onSelectExtraSound,
  selectedMurmurTiming,
  onSelectMurmurTiming,
  selectedMurmurType,
  onSelectMurmurType,
  selectedMurmurIntensity,
  onSelectMurmurIntensity,
  selectedMurmurTone,
  onSelectMurmurTone,
  selectedZone,
  onSelectZone,
  selectedRadiation,
  onSelectRadiation,
  selectedPathologyId,
  onSelectPathologyId,
  isRevealed,
  onValidate,
  onNextCase,
  caseNumber,
  totalCases
}) => {
  const [diagFilter, setDiagFilter] = useState<string>('Tous');
  const primaryFoyers = AUSCULTATION_ZONES.filter((z) => z.isPrimaryFoyer);
  const expected = getSemiologyExpectedProfile(pathology);

  const hasSelectedMurmur = selectedMurmurTiming !== null && selectedMurmurTiming !== 'aucun';
  const expectedHasMurmur = expected.murmurTiming !== 'aucun';

  // Evaluation per reasoning step
  const isB1Match = selectedB1 === expected.b1;
  const isB2Match =
    selectedB2Anomaly !== null && expected.acceptedB2.includes(selectedB2Anomaly);
  const isExtraMatch = selectedExtraSound === expected.extraSound;
  const isTimingMatch = selectedMurmurTiming === expected.murmurTiming;

  const effectiveSelectedType: MurmurTypeChoice | null =
    selectedMurmurTiming === 'aucun' ? 'aucun' : selectedMurmurType;
  const effectiveSelectedIntensity: MurmurIntensityChoice | null =
    selectedMurmurTiming === 'aucun' ? 'aucun' : selectedMurmurIntensity;
  const effectiveSelectedTone: MurmurToneChoice | null =
    selectedMurmurTiming === 'aucun' ? 'aucun' : selectedMurmurTone;

  const isTypeMatch = effectiveSelectedType === expected.murmurType;
  const isIntensityMatch =
    effectiveSelectedIntensity !== null &&
    expected.acceptedIntensities.includes(effectiveSelectedIntensity);
  const isToneMatch =
    effectiveSelectedTone !== null &&
    expected.acceptedTones.includes(effectiveSelectedTone);

  const isZoneMatch =
    selectedZone === pathology.primaryFocus ||
    (selectedZone !== null && Boolean(pathology.acceptedSecondaryFoci?.includes(selectedZone)));
  const isRadiationMatch = selectedRadiation === pathology.radiationZone;
  const isPathologyMatch = selectedPathologyId === pathology.id;

  const expectedRadiationObj = RADIATION_PATTERNS.find(
    (r) => r.id === pathology.radiationZone
  );
  const selectedRadiationObj = RADIATION_PATTERNS.find(
    (r) => r.id === selectedRadiation
  );
  const expectedZoneObj = AUSCULTATION_ZONES.find(
    (z) => z.id === pathology.primaryFocus
  );
  const selectedZoneObj = AUSCULTATION_ZONES.find((z) => z.id === selectedZone);

  // Step completion tracking
  const step1Done = selectedB1 !== null && selectedB2Anomaly !== null;
  const step2Done = selectedExtraSound !== null;
  const step3Done =
    selectedMurmurTiming === 'aucun' ||
    (hasSelectedMurmur &&
      selectedMurmurType !== null &&
      selectedMurmurIntensity !== null &&
      selectedMurmurTone !== null);
  const step4Done = selectedZone !== null && selectedRadiation !== null;
  const step5Done = selectedPathologyId !== null;

  const completedStepsCount = [step1Done, step2Done, step3Done, step4Done, step5Done].filter(
    Boolean
  ).length;
  const canValidate = step1Done && step2Done && step3Done && step4Done && step5Done;

  // Filtered diagnosis list
  const filteredPathologies = CARDIAC_PATHOLOGIES.filter((p) => {
    if (diagFilter === 'Tous') return true;
    if (diagFilter === 'Systolique') return p.category === 'Systolique';
    if (diagFilter === 'Diastolique') return p.category === 'Diastolique';
    if (diagFilter === 'Continu & Péricarde') {
      return p.category === 'Continu' || p.category === 'Péricardique';
    }
    if (diagFilter === 'Bruits & Galops') {
      return p.soundDomain === 'galop' || p.soundDomain === 'anomalie_b1_b2';
    }
    if (diagFilter === 'Physiologique') return p.category === 'Physiologique';
    return true;
  });

  // Reasoning criteria summary for post-validation correction table
  const reasoningAuditRows = [
    {
      label: 'B1 (1er bruit)',
      userVal: selectedB1 ? LABEL_MAP.b1[selectedB1] : '—',
      expectedVal: LABEL_MAP.b1[expected.b1],
      ok: isB1Match
    },
    {
      label: 'B2 (2e bruit)',
      userVal: selectedB2Anomaly ? LABEL_MAP.b2[selectedB2Anomaly] : '—',
      expectedVal: LABEL_MAP.b2[expected.b2],
      ok: isB2Match
    },
    {
      label: 'Bruit surajouté',
      userVal: selectedExtraSound ? LABEL_MAP.extra[selectedExtraSound] : '—',
      expectedVal: LABEL_MAP.extra[expected.extraSound],
      ok: isExtraMatch
    },
    {
      label: 'Souffle · Temps',
      userVal: selectedMurmurTiming ? LABEL_MAP.timing[selectedMurmurTiming] : '—',
      expectedVal: LABEL_MAP.timing[expected.murmurTiming],
      ok: isTimingMatch
    },
    ...(expectedHasMurmur || hasSelectedMurmur
      ? [
          {
            label: 'Souffle · Type',
            userVal: effectiveSelectedType ? LABEL_MAP.type[effectiveSelectedType] : '—',
            expectedVal: LABEL_MAP.type[expected.murmurType],
            ok: isTypeMatch
          },
          {
            label: 'Souffle · Intensité',
            userVal: effectiveSelectedIntensity
              ? LABEL_MAP.intensity[effectiveSelectedIntensity]
              : '—',
            expectedVal: `${LABEL_MAP.intensity[expected.primaryIntensity]} (${pathology.intensityGrade})`,
            ok: isIntensityMatch
          },
          {
            label: 'Souffle · Ton / Timbre',
            userVal: effectiveSelectedTone ? LABEL_MAP.tone[effectiveSelectedTone] : '—',
            expectedVal: LABEL_MAP.tone[expected.murmurTone],
            ok: isToneMatch
          }
        ]
      : []),
    {
      label: 'Foyer maximal',
      userVal: selectedZoneObj?.shortLabel || '—',
      expectedVal: expectedZoneObj?.shortLabel || pathology.primaryFocus,
      ok: isZoneMatch
    },
    {
      label: 'Irradiation',
      userVal: selectedRadiationObj?.shortLabel || '—',
      expectedVal: expectedRadiationObj?.shortLabel || pathology.radiationZone,
      ok: isRadiationMatch
    },
    {
      label: 'Pathologie probable',
      userVal:
        CARDIAC_PATHOLOGIES.find((p) => p.id === selectedPathologyId)?.name || '—',
      expectedVal: pathology.name,
      ok: isPathologyMatch
    }
  ];

  const auditScore = reasoningAuditRows.filter((r) => r.ok).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Clinical Vignette Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono-tabular font-semibold text-slate-900">
              Cas Clinique #{caseNumber}
              {totalCases ? ` / ${totalCases}` : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span>Dossier d’admission</span>
          </div>
          <button
            type="button"
            onClick={onToggleHideVignette}
            className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {hideVignette ? (
              <>
                <Eye className="w-3.5 h-3.5 text-sky-600" />
                Afficher le contexte clinique
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                Mode Son Pur (Masquer la clinique)
              </>
            )}
          </button>
        </div>

        {hideVignette && !isRevealed ? (
          <div className="py-3 text-xs text-slate-500">
            Contexte clinique masqué volontairement. Fiez-vous uniquement à votre stéthoscope et déroulez le raisonnement auscultatoire étape par étape.
          </div>
        ) : (
          <div className="pt-2.5 flex flex-col gap-1.5">
            <div className="text-sm font-semibold text-slate-900">
              {vignette.patientProfile} — {vignette.chiefComplaint}
            </div>
            <div className="text-xs font-mono-tabular text-slate-600">
              {vignette.vitalsAndSigns}
            </div>
          </div>
        )}
      </div>

      {/* Post-Validation Executive Verdict & Reasoning Audit (shown at top when revealed) */}
      {isRevealed && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Correction du Raisonnement Auscultatoire — {pathology.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Le phonocardiogramme complet (PCG + ECG) vient d’être révélé ci-dessus.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono-tabular font-semibold text-slate-900">
                Raisonnement : {auditScore} / {reasoningAuditRows.length}
              </span>
              <button
                type="button"
                onClick={onNextCase}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                Cas suivant
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-2 px-3 font-medium">Étape sémiologique</th>
                  <th className="py-2 px-3 font-medium">Votre analyse</th>
                  <th className="py-2 px-3 font-medium">Attendu à l’auscultation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reasoningAuditRows.map((row) => (
                  <tr
                    key={row.label}
                    className={row.ok ? 'bg-emerald-50/35' : 'bg-rose-50/40'}
                  >
                    <td className="py-2 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          row.ok ? 'text-emerald-800' : 'text-rose-700'
                        }`}
                      >
                        {row.ok ? (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <X className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {row.userVal}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-900 font-medium">
                      {row.expectedVal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Step-by-Step Clinical Auscultation Reasoning Deck */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-5">
        {/* Deck Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Démarche d’Auscultation Clinique (Étape par étape)
            </h2>
          </div>
          <span className="text-xs font-mono-tabular text-slate-500">
            Progression : <strong className="text-slate-900">{completedStepsCount}/5</strong> étapes
          </span>
        </div>

        {/* ============================================================ */}
        {/* STEP 1: B1 & B2 FUNDAMENTAL HEART SOUNDS                     */}
        {/* ============================================================ */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-mono-tabular font-semibold flex items-center justify-center ${
                  step1Done
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {step1Done ? <Check className="w-3 h-3" /> : '1'}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                Bruits fondamentaux : B1 et B2
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Écoutez d’abord « Toum » (B1) puis « Ta » (B2)
            </span>
          </div>

          {/* 1A: B1 */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">
              1a. Premier bruit B1 (« Toum ») :
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {B1_OPTIONS.map((opt) => {
                const isSelected = selectedB1 === opt.id;
                const isTarget = expected.b1 === opt.id;

                let style =
                  'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                if (isRevealed) {
                  if (isTarget) {
                    style =
                      'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                  } else if (isSelected && !isTarget) {
                    style = 'bg-rose-50 border-rose-600 text-rose-950';
                  }
                } else if (isSelected) {
                  style =
                    'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => onSelectB1(opt.id)}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{opt.label}</div>
                      <div className="text-[10.5px] text-slate-500 truncate">{opt.desc}</div>
                    </div>
                    {isRevealed && isTarget && (
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    {isRevealed && isSelected && !isTarget && (
                      <X className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1B: B2 */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">
              1b. Second bruit B2 (« Ta » — intensité et dédoublement A2-P2) :
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {B2_ANOMALY_OPTIONS.map((opt) => {
                const isSelected = selectedB2Anomaly === opt.id;
                const isTarget = expected.acceptedB2.includes(opt.id);

                let style =
                  'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                if (isRevealed) {
                  if (isTarget) {
                    style =
                      'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                  } else if (isSelected && !isTarget) {
                    style = 'bg-rose-50 border-rose-600 text-rose-950';
                  }
                } else if (isSelected) {
                  style =
                    'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => onSelectB2Anomaly(opt.id)}
                    className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{opt.label}</div>
                      <div className="text-[10.5px] text-slate-500 truncate">{opt.desc}</div>
                    </div>
                    {isRevealed && isTarget && (
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    {isRevealed && isSelected && !isTarget && (
                      <X className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* STEP 2: EXTRA SOUNDS (GALOP B3 / B4 / SOMMATION / COM / CLIC) */}
        {/* ============================================================ */}
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-mono-tabular font-semibold flex items-center justify-center ${
                  step2Done
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {step2Done ? <Check className="w-3 h-3" /> : '2'}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                Bruit surajouté (Rythme à 3 temps, Galop, Clic, COM)
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Pensez à la cloche pour B3 et B4
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {EXTRA_SOUND_OPTIONS.map((opt) => {
              const isSelected = selectedExtraSound === opt.id;
              const isTarget = expected.extraSound === opt.id;

              let style =
                'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
              if (isRevealed) {
                if (isTarget) {
                  style =
                    'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                } else if (isSelected && !isTarget) {
                  style = 'bg-rose-50 border-rose-600 text-rose-950';
                }
              } else if (isSelected) {
                style =
                  'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isRevealed}
                  onClick={() => onSelectExtraSound(opt.id)}
                  className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{opt.label}</div>
                    <div className="text-[10.5px] text-slate-500 truncate">{opt.desc}</div>
                  </div>
                  {isRevealed && isTarget && (
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                  {isRevealed && isSelected && !isTarget && (
                    <X className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* STEP 3: SOUFFLE — TEMPS (SYSTOLE/DIASTOLE), TYPE, INTENSITÉ, TON */}
        {/* ============================================================ */}
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-mono-tabular font-semibold flex items-center justify-center ${
                  step3Done
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {step3Done ? <Check className="w-3 h-3" /> : '3'}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                Souffle : Temps (Systole / Diastole), Type, Intensité & Ton
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Caractérisation sémiologique complète
            </span>
          </div>

          {/* 3a. Temps : Systole / Diastole / Continu / Aucun */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">
              3a. Temps dans le cycle cardiaque :
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {MURMUR_TIMING_OPTIONS.map((opt) => {
                const isSelected = selectedMurmurTiming === opt.id;
                const isTarget = expected.murmurTiming === opt.id;

                let style =
                  'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                if (isRevealed) {
                  if (isTarget) {
                    style =
                      'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                  } else if (isSelected && !isTarget) {
                    style = 'bg-rose-50 border-rose-600 text-rose-950';
                  }
                } else if (isSelected) {
                  style =
                    'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => onSelectMurmurTiming(opt.id)}
                    className={`px-2.5 py-2 rounded-lg border text-left transition-colors flex items-start justify-between gap-1 cursor-pointer ${style}`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">{opt.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                        {opt.desc}
                      </div>
                    </div>
                    {isRevealed && isTarget && (
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                    {isRevealed && isSelected && !isTarget && (
                      <X className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMurmurTiming === 'aucun' && !isRevealed && (
            <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
              Aucun souffle retenu : les sous-items (type, intensité, ton) sont automatiquement considérés sans objet. Passez à la localisation et à la pathologie probable.
            </div>
          )}

          {/* 3b, 3c, 3d: Shown when a murmur timing is selected OR when revealed and expected has a murmur */}
          {(hasSelectedMurmur || (isRevealed && expectedHasMurmur)) && (
            <div className="flex flex-col gap-3 pl-3 border-l-2 border-sky-200">
              {/* 3b. Type / Morphologie */}
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
                  3b. Type / Morphologie du souffle :
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {MURMUR_TYPE_OPTIONS.filter((opt) => {
                    if (isRevealed) return true;
                    if (!selectedMurmurTiming || selectedMurmurTiming === 'aucun') return true;
                    return opt.timingGroup === selectedMurmurTiming;
                  }).map((opt) => {
                    const isSelected = selectedMurmurType === opt.id;
                    const isTarget = expected.murmurType === opt.id;

                    let style =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                    if (isRevealed) {
                      if (isTarget) {
                        style =
                          'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                      } else if (isSelected && !isTarget) {
                        style = 'bg-rose-50 border-rose-600 text-rose-950';
                      }
                    } else if (isSelected) {
                      style =
                        'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isRevealed}
                        onClick={() => onSelectMurmurType(opt.id)}
                        className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{opt.label}</div>
                          <div className="text-[10.5px] text-slate-500 truncate">
                            {opt.desc}
                          </div>
                        </div>
                        {isRevealed && isTarget && (
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        {isRevealed && isSelected && !isTarget && (
                          <X className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3c. Intensité (Échelle de Levine) */}
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
                  3c. Intensité (Échelle de Levine /6) :
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {MURMUR_INTENSITY_OPTIONS.map((opt) => {
                    const isSelected = selectedMurmurIntensity === opt.id;
                    const isTarget = expected.acceptedIntensities.includes(opt.id);

                    let style =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                    if (isRevealed) {
                      if (isTarget) {
                        style =
                          'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                      } else if (isSelected && !isTarget) {
                        style = 'bg-rose-50 border-rose-600 text-rose-950';
                      }
                    } else if (isSelected) {
                      style =
                        'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isRevealed}
                        onClick={() => onSelectMurmurIntensity(opt.id)}
                        className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{opt.label}</div>
                          <div className="text-[10.5px] text-slate-500 truncate">
                            {opt.desc}
                          </div>
                        </div>
                        {isRevealed && isTarget && (
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        {isRevealed && isSelected && !isTarget && (
                          <X className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3d. Ton / Timbre */}
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
                  3d. Ton & Timbre (tonalité) :
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {MURMUR_TONE_OPTIONS.map((opt) => {
                    const isSelected = selectedMurmurTone === opt.id;
                    const isTarget = expected.acceptedTones.includes(opt.id);

                    let style =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                    if (isRevealed) {
                      if (isTarget) {
                        style =
                          'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                      } else if (isSelected && !isTarget) {
                        style = 'bg-rose-50 border-rose-600 text-rose-950';
                      }
                    } else if (isSelected) {
                      style =
                        'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isRevealed}
                        onClick={() => onSelectMurmurTone(opt.id)}
                        className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{opt.label}</div>
                          <div className="text-[10.5px] text-slate-500 truncate">
                            {opt.desc}
                          </div>
                        </div>
                        {isRevealed && isTarget && (
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        {isRevealed && isSelected && !isTarget && (
                          <X className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ============================================================ */}
        {/* STEP 4: LOCALISATION (FOYER MAXIMAL) & IRRADIATION           */}
        {/* ============================================================ */}
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-mono-tabular font-semibold flex items-center justify-center ${
                  step4Done
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {step4Done ? <Check className="w-3 h-3" /> : '4'}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                Localisation (Foyer maximal) & Irradiation
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Cliquez sur le thorax ou sélectionnez ci-dessous
            </span>
          </div>

          {/* 4a. Foyer maximal */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">
              4a. Foyer d’écoute maximal (Espace intercostal) :
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {primaryFoyers.map((zone) => {
                const isSelected = selectedZone === zone.id;
                const isTarget =
                  zone.id === pathology.primaryFocus ||
                  pathology.acceptedSecondaryFoci?.includes(zone.id);

                let btnStyle =
                  'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                if (isRevealed) {
                  if (isTarget) {
                    btnStyle =
                      'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                  } else if (isSelected && !isTarget) {
                    btnStyle = 'bg-rose-50 border-rose-600 text-rose-950';
                  }
                } else if (isSelected) {
                  btnStyle =
                    'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                }

                return (
                  <button
                    key={zone.id}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => onSelectZone(zone.id)}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{zone.name}</div>
                      <div className="text-[10.5px] font-mono-tabular text-slate-500 truncate">
                        {zone.anatomicalPosition}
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
          </div>

          {/* 4b. Irradiation */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">
              4b. Irradiation sémiologique :
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {RADIATION_PATTERNS.map((rad) => {
                const isSelected = selectedRadiation === rad.id;
                const isTarget = pathology.radiationZone === rad.id;

                let btnStyle =
                  'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
                if (isRevealed) {
                  if (isTarget) {
                    btnStyle =
                      'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                  } else if (isSelected && !isTarget) {
                    btnStyle = 'bg-rose-50 border-rose-600 text-rose-950';
                  }
                } else if (isSelected) {
                  btnStyle =
                    'bg-sky-50 border-sky-600 text-sky-950 font-semibold ring-1 ring-sky-600';
                }

                return (
                  <button
                    key={rad.id}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => onSelectRadiation(rad.id)}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{rad.shortLabel}</div>
                      <div className="text-[10.5px] text-slate-500 truncate">
                        {rad.fullDescription}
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

            {isRevealed && (
              <div
                className={`mt-2 p-2.5 rounded-lg border text-xs flex flex-col gap-1 ${
                  isRadiationMatch
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50/70 border-rose-200 text-rose-950'
                }`}
              >
                <div className="font-semibold">
                  {isRadiationMatch
                    ? `● Irradiation exacte : ${expectedRadiationObj?.shortLabel}`
                    : `✖ Irradiation attendue : ${expectedRadiationObj?.shortLabel} (votre choix : ${
                        selectedRadiationObj?.shortLabel || 'Non renseigné'
                      })`}
                </div>
                <p className="text-slate-700">{pathology.radiationDescription}</p>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* STEP 5: PATHOLOGIE PROBABLE (SYNTHÈSE DIAGNOSTIQUE)          */}
        {/* ============================================================ */}
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-mono-tabular font-semibold flex items-center justify-center ${
                  step5Done
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {step5Done ? <Check className="w-3 h-3" /> : '5'}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                Pathologie probable (Conclusion diagnostique)
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-0.5 bg-slate-100 rounded-lg text-[11px]">
              {[
                'Tous',
                'Systolique',
                'Diastolique',
                'Continu & Péricarde',
                'Bruits & Galops',
                'Physiologique'
              ].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDiagFilter(tab)}
                  className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                    diagFilter === tab
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredPathologies.map((item) => {
              const isSelected = selectedPathologyId === item.id;
              const isTarget = item.id === pathology.id;

              let btnStyle =
                'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';
              if (isRevealed) {
                if (isTarget) {
                  btnStyle =
                    'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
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
                  onClick={() => onSelectPathologyId(item.id)}
                  className={`px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {isRevealed
                        ? `${item.category} · ${item.envelopeLabel}`
                        : item.soundDomain === 'galop'
                        ? 'Rythme de Galop'
                        : item.soundDomain === 'anomalie_b1_b2'
                        ? 'Anomalie B1 / B2'
                        : item.category}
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
        </div>

        {/* Submit / Next Action Bar */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          {!isRevealed ? (
            <>
              <span className="text-xs text-slate-500">
                {canValidate
                  ? 'Toutes les étapes du raisonnement sont complétées. Validez pour afficher la correction et le phonocardiogramme.'
                  : 'Complétez les 5 étapes (B1/B2, bruit surajouté, souffle, foyer/irradiation, pathologie) pour valider.'}
              </span>
              <button
                type="button"
                disabled={!canValidate}
                onClick={onValidate}
                className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  canValidate
                    ? 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Valider mon raisonnement & révéler le PCG
              </button>
            </>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                <span className={isPathologyMatch ? 'text-emerald-700' : 'text-rose-700'}>
                  {isPathologyMatch ? '● Pathologie : EXACTE' : '✖ Pathologie : INCORRECTE'}
                </span>
                <span className="text-slate-300">·</span>
                <span className={isB1Match && isB2Match ? 'text-emerald-700' : 'text-amber-700'}>
                  B1/B2 : {isB1Match && isB2Match ? 'EXACTS' : 'À REVOIR'}
                </span>
                <span className="text-slate-300">·</span>
                <span className={isTimingMatch && isTypeMatch ? 'text-emerald-700' : 'text-amber-700'}>
                  Souffle : {isTimingMatch && isTypeMatch ? 'EXACT' : 'À REVOIR'}
                </span>
                <span className="text-slate-300">·</span>
                <span className={isZoneMatch ? 'text-emerald-700' : 'text-rose-700'}>
                  Foyer : {isZoneMatch ? 'EXACT' : 'INCORRECT'}
                </span>
              </div>

              <button
                type="button"
                onClick={onNextCase}
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                Envoyer le son suivant
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Detailed EDN / ECNi Synthesis Card (Revealed after validation) */}
      {isRevealed && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600" />
              <h4 className="text-sm font-semibold text-slate-900">
                Fiche de Synthèse Sémiologique — {pathology.name}
              </h4>
            </div>
            <span className="text-xs font-mono-tabular text-slate-500">
              Référentiel Cardiologie EDN
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex flex-col gap-1">
              <span className="text-slate-500 font-medium">
                Foyer maximal & Repère anatomique
              </span>
              <span className="font-semibold text-slate-900">
                {pathology.anatomicalLocationText}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex flex-col gap-1">
              <span className="text-slate-500 font-medium">
                Irradiation ({expectedRadiationObj?.shortLabel})
              </span>
              <span className="font-semibold text-slate-900">
                {pathology.radiationDescription}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex flex-col gap-1">
              <span className="text-slate-500 font-medium">
                Bruits fondamentaux (B1, B2, Dédoublement)
              </span>
              <span className="font-semibold text-slate-900">
                {pathology.associatedSounds}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex flex-col gap-1">
              <span className="text-slate-500 font-medium">
                Timbre, Intensité & Morphologie
              </span>
              <span className="font-semibold text-slate-900">
                {pathology.timbre} · {pathology.intensityGrade}
              </span>
            </div>
          </div>

          <div className="pt-1">
            <div className="text-xs font-semibold text-slate-800 mb-1.5">
              Points clés sémiologiques EDN / ECOS :
            </div>
            <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
              {pathology.ednPearls.map((pearl, idx) => (
                <li key={idx}>{pearl}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
