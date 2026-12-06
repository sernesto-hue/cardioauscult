export type AuscultationZoneId =
  | 'aortique'
  | 'pulmonaire'
  | 'erb'
  | 'tricuspide'
  | 'mitral'
  | 'carotides'
  | 'aisselle';

export type RadiationPatternId =
  | 'carotides'
  | 'aisselle'
  | 'bord_sternal_gauche'
  | 'rayon_roue'
  | 'sous_claviculaire_dos'
  | 'aucune';

export interface RadiationPatternOption {
  id: RadiationPatternId;
  shortLabel: string;
  fullDescription: string;
}

export const RADIATION_PATTERNS: RadiationPatternOption[] = [
  {
    id: 'carotides',
    shortLabel: 'Carotides (Cou bilatéral)',
    fullDescription: 'Irradiation ascendante vers les artères carotides et les clavicules (typique du RA).'
  },
  {
    id: 'aisselle',
    shortLabel: 'Aisselle gauche (Ligne axillaire)',
    fullDescription: 'Irradiation latérale vers le creux axillaire gauche (typique de l’IM et du PVM).'
  },
  {
    id: 'bord_sternal_gauche',
    shortLabel: 'Bord sternal G → Pointe (Endapex)',
    fullDescription: 'Irradiation descendante le long du bord gauche du sternum vers l’apex (typique de l’IA).'
  },
  {
    id: 'rayon_roue',
    shortLabel: 'En rayons de roue (Mésocarde)',
    fullDescription: 'Irradiation circulaire dans toutes les directions autour du foyer mésocardiaque (typique de la CIV).'
  },
  {
    id: 'sous_claviculaire_dos',
    shortLabel: 'Sous-claviculaire G & Dos',
    fullDescription: 'Irradiation vers la région sous-claviculaire gauche et l’espace inter-scapulo-vertébral (RP, PCA).'
  },
  {
    id: 'aucune',
    shortLabel: 'Non irradiant (« Sur place »)',
    fullDescription: 'Aucune irradiation notable : le bruit naît et meurt à son foyer maximal (Bruits B1/B2, Galops B3/B4, RM, IT, Frottement).'
  }
];

export interface AuscultationZone {
  id: AuscultationZoneId;
  name: string;
  shortLabel: string;
  anatomicalPosition: string;
  intercostalSpace: string;
  isPrimaryFoyer: boolean;
  cx: number;
  cy: number;
  description: string;
}

export const AUSCULTATION_ZONES: AuscultationZone[] = [
  {
    id: 'aortique',
    name: 'Foyer Aortique',
    shortLabel: 'Aortique (2e EIC D)',
    anatomicalPosition: '2e espace intercostal droit, bord parasternal',
    intercostalSpace: '2e EIC droit',
    isPrimaryFoyer: true,
    cx: 202,
    cy: 218,
    description: 'Zone d’écoute élective de la valve aortique (B2 aortique, rétrécissement aortique, insuffisance aortique).'
  },
  {
    id: 'pulmonaire',
    name: 'Foyer Pulmonaire',
    shortLabel: 'Pulmonaire (2e EIC G)',
    anatomicalPosition: '2e espace intercostal gauche, bord parasternal',
    intercostalSpace: '2e EIC gauche',
    isPrimaryFoyer: true,
    cx: 292,
    cy: 218,
    description: 'Zone d’écoute élective de la valve pulmonaire (P2 de B2, dédoublements de B2, éclat de P2, CIA, RP).'
  },
  {
    id: 'erb',
    name: "Foyer d'Erb (Mésocardiaque)",
    shortLabel: "Erb / Mésocarde (3e EIC G)",
    anatomicalPosition: '3e espace intercostal gauche, bord parasternal',
    intercostalSpace: '3e EIC gauche',
    isPrimaryFoyer: true,
    cx: 296,
    cy: 272,
    description: "Point de confluence mésocardiaque : électif pour la régurgitation aortique (IA), la CIV, le frottement et le dédoublement de B2."
  },
  {
    id: 'tricuspide',
    name: 'Foyer Tricuspide (Xiphoïdien)',
    shortLabel: 'Tricuspide (4e-5e EIC G)',
    anatomicalPosition: '4e-5e espace intercostal gauche parasternal / appendice xiphoïde',
    intercostalSpace: '4e-5e EIC gauche / Xiphoïde',
    isPrimaryFoyer: true,
    cx: 274,
    cy: 342,
    description: 'Zone d’écoute du cœur droit (valve tricuspide, galop B3/B4 droit). Les bruits y augmentent en inspiration (signe de Carvallo).'
  },
  {
    id: 'mitral',
    name: 'Foyer Mitral (Apex / Pointe)',
    shortLabel: 'Mitral / Apex (5e EIC G)',
    anatomicalPosition: '5e espace intercostal gauche, ligne médio-claviculaire',
    intercostalSpace: '5e EIC gauche (médio-claviculaire)',
    isPrimaryFoyer: true,
    cx: 348,
    cy: 356,
    description: 'Pointe du cœur (choc de pointe). B1 maximal, électif pour les galops B3 et B4, l’insuffisance mitrale et le rétrécissement mitral.'
  },
  {
    id: 'carotides',
    name: 'Axes Carotidiens (Cou)',
    shortLabel: 'Carotides (Irradiation)',
    anatomicalPosition: 'Région cervicale antéro-latérale (artères carotides)',
    intercostalSpace: 'Région cervicale',
    isPrimaryFoyer: false,
    cx: 214,
    cy: 96,
    description: 'Site classique d’irradiation ascendante du souffle éjectionnel de rétrécissement aortique (RA).'
  },
  {
    id: 'aisselle',
    name: 'Creux Axillaire Gauche',
    shortLabel: 'Aisselle G (Irradiation)',
    anatomicalPosition: 'Ligne axillaire antérieure et moyenne gauche (5e EIC)',
    intercostalSpace: 'Ligne axillaire gauche',
    isPrimaryFoyer: false,
    cx: 416,
    cy: 346,
    description: 'Site classique d’irradiation latérale du souffle holosystolique d’insuffisance mitrale (IM).'
  }
];

export type SoundDomainType =
  | 'souffle'
  | 'galop'
  | 'anomalie_b1_b2'
  | 'pericardique'
  | 'physiologique';

export type MurmurCategory =
  | 'Systolique'
  | 'Diastolique'
  | 'Continu'
  | 'Bruits & Galops'
  | 'Péricardique'
  | 'Physiologique';

export type B1CharacterType = 'normal' | 'eclat' | 'assourdi';

export type B2CharacterType =
  | 'normal'
  | 'dedoublement_physiologique'
  | 'dedoublement_large_fixe'
  | 'dedoublement_paradoxal'
  | 'eclat_p2'
  | 'aboli';

export type ExtraSoundType =
  | 'none'
  | 'b3_galop'
  | 'b4_galop'
  | 'galop_sommation'
  | 'com'
  | 'clic_mesosystolique';

export type EnvelopeShape =
  | 'losangique'
  | 'rectangulaire'
  | 'decrescendo'
  | 'roulement_presystolique'
  | 'clic_telesystolique'
  | 'continu_gibson'
  | 'va_et_vient'
  | 'galop_b3_protodiastole'
  | 'galop_b4_presystole'
  | 'galop_sommation'
  | 'dedoublement_fixe_cia'
  | 'dedoublement_paradoxal_bbg'
  | 'eclat_p2_htap'
  | 'normal';

export interface ClinicalVignette {
  patientProfile: string;
  chiefComplaint: string;
  vitalsAndSigns: string;
}

export interface SpatialGainProfile {
  b1: number;
  b2: number;
  murmur: number;
}

export interface AcousticParameters {
  b1Amplitude: number;
  b2Amplitude: number;
  b2SplitMs: number;
  isSplitFixed?: boolean; // For CIA: does not change with respiration
  isSplitReversed?: boolean; // For BBG: P2 before A2, widens on expiration, closes on inspiration
  isP2Loud?: boolean; // For HTAP: P2 sharp and loud
  extraSound: ExtraSoundType;
  b3Amplitude?: number;
  b4Amplitude?: number;
  murmurType:
    | 'none'
    | 'systolic_diamond'
    | 'systolic_plateau'
    | 'systolic_late'
    | 'diastolic_decrescendo'
    | 'diastolic_rumble'
    | 'continuous_machinery'
    | 'pericardial_rub';
  centerFreqHz: number;
  qFactor: number;
  roughnessModHz: number;
  baseMurmurGain: number;
  spatialMap: Record<AuscultationZoneId, SpatialGainProfile>;
}

export interface CardiacPathology {
  id: string;
  name: string;
  shortName: string;
  soundDomain: SoundDomainType;
  category: MurmurCategory;
  primaryFocus: AuscultationZoneId;
  acceptedSecondaryFoci?: AuscultationZoneId[];
  radiationZone: RadiationPatternId;
  radiationVectorTarget?: AuscultationZoneId;
  radiationDescription: string;
  anatomicalLocationText: string;
  timing: string;
  b1Character: B1CharacterType;
  b2Character: B2CharacterType;
  extraSoundType: ExtraSoundType;
  cadenceDescription?: string; // e.g., "Cadence Ken-tuck-y", "Cadence Ten-nes-see"
  envelopeShape: EnvelopeShape;
  envelopeLabel: string;
  timbre: string;
  intensityGrade: string;
  bestStethoscopeMode: 'membrane' | 'cloche';
  maneuverEffect: {
    inspirationMultiplier: number;
    expirationForwardMultiplier: number;
    description: string;
  };
  associatedSounds: string;
  clinicalVignettes: ClinicalVignette[];
  ednPearls: string[];
  acousticParams: AcousticParameters;
}

export const CARDIAC_PATHOLOGIES: CardiacPathology[] = [
  // ==========================================
  // 1. LES GALOPS ET ANOMALIES DES BRUITS B1/B2
  // ==========================================
  {
    id: 'galop_b3',
    name: 'Galop Ventriculaire B3 (Galop Protodiastolique)',
    shortName: 'Galop B3',
    soundDomain: 'galop',
    category: 'Bruits & Galops',
    primaryFocus: 'mitral',
    acceptedSecondaryFoci: ['tricuspide'],
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant (« naît et meurt à la pointe »). Très localisé à l’apex.',
    anatomicalLocationText: '5e espace intercostal gauche, ligne médio-claviculaire (Apex / Foyer Mitral)',
    timing: 'Protodiastolique (~140 ms après B2, cadence « Ken-tuck-y » B1-B2-B3)',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'b3_galop',
    cadenceDescription: 'Cadence à 3 temps « Ken-tuck-y » (Toum - Ta - Ta)',
    envelopeShape: 'galop_b3_protodiastole',
    envelopeLabel: 'B1 + B2 + B3 Protodiastolique (Remplissage rapide)',
    timbre: 'Bruit sourd, très grave (40-60 Hz), doux, lointain, claquant peu mais palpable',
    intensityGrade: 'Bruit sourd, souvent discret (mieux perçu à la cloche)',
    bestStethoscopeMode: 'cloche',
    maneuverEffect: {
      inspirationMultiplier: 0.95,
      expirationForwardMultiplier: 1.25,
      description: 'Mieux perçu en décubitus latéral gauche avec la CLOCHE du stéthoscope très peu appuyée.'
    },
    associatedSounds: 'B1 et B2 présents, suivis du B3 en début de grand silence.',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 68 ans, antécédent d’infarctus antérieur étendu, FEVG à 28%',
        chiefComplaint: 'Orthopnée à 3 oreillers et dyspnée paroxystique nocturne.',
        vitalsAndSigns: 'PA 105/65 mmHg · FC 88 bpm · Râles crépitants aux deux tiers inférieurs des poumons.'
      },
      {
        patientProfile: 'Femme de 74 ans, cardiomyopathie dilatée décompensée',
        chiefComplaint: 'Prise de poids de 4 kg en une semaine et essoufflement au moindre effort.',
        vitalsAndSigns: 'PA 112/70 mmHg · FC 82 bpm · Choc de pointe dévié et étalé.'
      }
    ],
    ednPearls: [
      'Le bruit B3 correspond à la décélération brutale du flux sanguin dans un ventricule dilaté et compliant en fin de remplissage rapide.',
      'Signe sémiologique MAJEUR d’insuffisance cardiaque congestive gauche à fraction d’éjection altérée.',
      'Physiologique uniquement chez l’enfant et le jeune adulte de moins de 30 ans ou la femme enceinte.'
    ],
    acousticParams: {
      b1Amplitude: 1.0,
      b2Amplitude: 0.9,
      b2SplitMs: 20,
      extraSound: 'b3_galop',
      b3Amplitude: 0.85,
      murmurType: 'none',
      centerFreqHz: 50,
      qFactor: 1.0,
      roughnessModHz: 0,
      baseMurmurGain: 0.0,
      spatialMap: {
        mitral: { b1: 1.0, b2: 0.8, murmur: 0.0 },
        tricuspide: { b1: 0.85, b2: 0.75, murmur: 0.0 },
        erb: { b1: 0.75, b2: 0.85, murmur: 0.0 },
        aortique: { b1: 0.6, b2: 0.95, murmur: 0.0 },
        pulmonaire: { b1: 0.6, b2: 0.95, murmur: 0.0 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.0 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.0 }
      }
    }
  },
  {
    id: 'galop_b4',
    name: 'Galop Auriculaire B4 (Galop Télédiastolique / Présystolique)',
    shortName: 'Galop B4',
    soundDomain: 'galop',
    category: 'Bruits & Galops',
    primaryFocus: 'mitral',
    acceptedSecondaryFoci: ['erb'],
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant (« naît et meurt à la pointe »). Très localisé à l’endapex.',
    anatomicalLocationText: '5e EIC gauche ou 4e EIC gauche (Endapex / Foyer Mitral)',
    timing: 'Télédiastolique présystolique (~90 ms avant B1, cadence « Ten-nes-see » B4-B1-B2)',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'b4_galop',
    cadenceDescription: 'Cadence à 3 temps « Ten-nes-see » (Ta - Toum - Ta)',
    envelopeShape: 'galop_b4_presystole',
    envelopeLabel: 'B4 Présystolique + B1 + B2 (Contraction atriale sur VG rigide)',
    timbre: 'Bruit sourd, grave (40-50 Hz), juste avant B1, comme un dédoublement sourd de B1',
    intensityGrade: 'Bruit sourd de basse fréquence (mieux perçu à la cloche)',
    bestStethoscopeMode: 'cloche',
    maneuverEffect: {
      inspirationMultiplier: 0.95,
      expirationForwardMultiplier: 1.2,
      description: 'Mieux entendu en décubitus latéral gauche avec la cloche. Disparaît en Fibrillation Atriale !'
    },
    associatedSounds: 'B4 sourd précédant immédiatement B1, B2 normal ou accentué.',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 62 ans, hypertendu chronique non observant',
        chiefComplaint: 'Dyspnée d’effort modérée, céphalées occipitales matinales.',
        vitalsAndSigns: 'PA 178/102 mmHg · FC 72 bpm en rythme sinusal · Signe du choc de pointe soutenu.'
      },
      {
        patientProfile: 'Femme de 70 ans, cardiopathie hypertrophique concentrique',
        chiefComplaint: 'Bilan d’HTA résistante et intolérance progressive à l’effort.',
        vitalsAndSigns: 'PA 165/95 mmHg · FC 68 bpm · ECG montrant des indices de Sokolow à 42 mm (HVG).'
      }
    ],
    ednPearls: [
      'Le bruit B4 traduit la mise en tension brutale du myocarde ventriculaire rigide lors de la contraction atriale télédiastolique.',
      'Signe clé de perte de compliance ventriculaire (HVG de l’HTA, cardiomyopathie hypertrophique, ischémie, RA).',
      'TOUJOURS PATHOLOGIQUE chez l’adulte (contrairement au B3 qui peut être physiologique chez le sujet jeune).',
      'DISPARAÎT obligatoirement en cas d’arythmie par fibrillation atriale (absence de systole atriale).'
    ],
    acousticParams: {
      b1Amplitude: 1.0,
      b2Amplitude: 0.9,
      b2SplitMs: 20,
      extraSound: 'b4_galop',
      b4Amplitude: 0.82,
      murmurType: 'none',
      centerFreqHz: 45,
      qFactor: 1.0,
      roughnessModHz: 0,
      baseMurmurGain: 0.0,
      spatialMap: {
        mitral: { b1: 1.0, b2: 0.8, murmur: 0.0 },
        erb: { b1: 0.85, b2: 0.85, murmur: 0.0 },
        tricuspide: { b1: 0.8, b2: 0.75, murmur: 0.0 },
        aortique: { b1: 0.65, b2: 0.95, murmur: 0.0 },
        pulmonaire: { b1: 0.65, b2: 0.95, murmur: 0.0 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.0 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.0 }
      }
    }
  },
  {
    id: 'galop_sommation',
    name: 'Galop de Sommation (Fusion B3 + B4 en Tachycardie)',
    shortName: 'Galop Sommation',
    soundDomain: 'galop',
    category: 'Bruits & Galops',
    primaryFocus: 'mitral',
    acceptedSecondaryFoci: ['erb'],
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant. Percu à l’apex et au mésocarde.',
    anatomicalLocationText: '5e EIC gauche (Apex) en tachycardie',
    timing: 'Mésodiastolique rapide (fusion de B3 et B4 par raccourcissement de la diastole)',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'galop_sommation',
    cadenceDescription: 'Cadence de galop rapide effréné (« bruit de train » ou « cheval au galop »)',
    envelopeShape: 'galop_sommation',
    envelopeLabel: 'Galop de Sommation B3 + B4 fusionnés en mésodiastole',
    timbre: 'Bruit mésodiastolique volumineux, sonore, rythmé, très frappant en tachycardie',
    intensityGrade: 'Très audible (3/6)',
    bestStethoscopeMode: 'cloche',
    maneuverEffect: {
      inspirationMultiplier: 0.95,
      expirationForwardMultiplier: 1.15,
      description: 'Si la fréquence cardiaque ralentit (massage sinocarotidien), le galop de sommation se dédouble en B3 et B4 distincts.'
    },
    associatedSounds: 'Rythme à 3 temps très rapide (tachycardie > 100 bpm).',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 59 ans, poussée aiguë d’insuffisance cardiaque avec tachycardie sinusale à 110 bpm',
        chiefComplaint: 'Détresse respiratoire aiguë fébrile avec galop majeur à l’auscultation.',
        vitalsAndSigns: 'PA 98/60 mmHg · FC 112 bpm · SaO2 88% en air ambiant.'
      }
    ],
    ednPearls: [
      'En tachycardie, le temps de diastole se raccourcit drastiquement : le remplissage passif rapide (B3) et la systole atriale (B4) surviennent au même instant.',
      'La sommation acoustique crée un galop plus fort que le B1 ou le B2 lui-même.',
      'Signe d’alerte d’insuffisance cardiaque aiguë décompensée à débit critique.'
    ],
    acousticParams: {
      b1Amplitude: 0.95,
      b2Amplitude: 0.9,
      b2SplitMs: 20,
      extraSound: 'galop_sommation',
      b3Amplitude: 0.95,
      b4Amplitude: 0.95,
      murmurType: 'none',
      centerFreqHz: 55,
      qFactor: 1.2,
      roughnessModHz: 0,
      baseMurmurGain: 0.0,
      spatialMap: {
        mitral: { b1: 1.0, b2: 0.8, murmur: 0.0 },
        erb: { b1: 0.85, b2: 0.85, murmur: 0.0 },
        tricuspide: { b1: 0.8, b2: 0.75, murmur: 0.0 },
        aortique: { b1: 0.65, b2: 0.95, murmur: 0.0 },
        pulmonaire: { b1: 0.65, b2: 0.95, murmur: 0.0 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.0 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.0 }
      }
    }
  },
  {
    id: 'cia_dedoublement_fixe',
    name: 'Dédoublement Large et Fixe de B2 (Communication Inter-Auriculaire - CIA)',
    shortName: 'Dédoublement Fixe B2 (CIA)',
    soundDomain: 'anomalie_b1_b2',
    category: 'Bruits & Galops',
    primaryFocus: 'pulmonaire',
    acceptedSecondaryFoci: ['erb'],
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant. Percu au 2e EIC gauche parasternal.',
    anatomicalLocationText: '2e espace intercostal gauche parasternal (Foyer Pulmonaire)',
    timing: 'B2 dédoublé fixe (> 60 ms entre A2 et P2) SANS variation respiratoire',
    b1Character: 'normal',
    b2Character: 'dedoublement_large_fixe',
    extraSoundType: 'none',
    cadenceDescription: 'Second bruit dédoublé en deux claquements nets « Ta-Ta » constants en inspiration et expiration',
    envelopeShape: 'dedoublement_fixe_cia',
    envelopeLabel: 'Dédoublement Large et FIXE de B2 (A2 - P2 espacés de 65 ms fixes)',
    timbre: 'B2 nettement séparé en deux composantes audibles A2 puis P2, avec petit souffle mésosystolique d’éjection',
    intensityGrade: 'B2 nettement audible, souffle d’hyperdébit 2/6',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.0,
      expirationForwardMultiplier: 1.0,
      description: 'Critère diagnostique cardinal : le dédoublement de B2 NE VARIE PAS à l’inspiration et à l’expiration (Fixité respiratoire) !'
    },
    associatedSounds: 'Souffle systolique éjectionnel d’hyperdébit pulmonaire associé (2/6 à 3/6) au 2e EIC gauche.',
    clinicalVignettes: [
      {
        patientProfile: 'Femme de 28 ans, découverte d’anomalie auscultatoire lors d’une visite médicale',
        chiefComplaint: 'Légère intolérance à l’effort lors des footings prolongés.',
        vitalsAndSigns: 'PA 118/72 mmHg · FC 70 bpm · Auscultation : B2 dédoublé large et fixe au foyer pulmonaire.'
      }
    ],
    ednPearls: [
      'Signe pathognomonique de la Communication Inter-Auriculaire (CIA type ostium secundum) : DÉDOUBLEMENT LARGE ET FIXE DU B2.',
      'Physiopathologie : le shunt gauche-droite atrial maintient un hyperdébit constant dans le ventricule droit tout au long du cycle respiratoire, retardant en permanence la fermeture de la valve pulmonaire (P2).',
      'Le souffle entendu au foyer pulmonaire n’est PAS le shunt atrial lui-même (qui est silencieux), mais un souffle d’hyperdébit pulmonaire à travers un orifice sain !'
    ],
    acousticParams: {
      b1Amplitude: 1.0,
      b2Amplitude: 1.1,
      b2SplitMs: 68,
      isSplitFixed: true,
      extraSound: 'none',
      murmurType: 'systolic_diamond',
      centerFreqHz: 260,
      qFactor: 2.1,
      roughnessModHz: 0,
      baseMurmurGain: 0.45,
      spatialMap: {
        pulmonaire: { b1: 0.8, b2: 1.15, murmur: 1.0 },
        erb: { b1: 0.85, b2: 0.95, murmur: 0.65 },
        aortique: { b1: 0.75, b2: 0.9, murmur: 0.4 },
        tricuspide: { b1: 0.9, b2: 0.8, murmur: 0.3 },
        mitral: { b1: 1.0, b2: 0.7, murmur: 0.2 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.1 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.05 }
      }
    }
  },
  {
    id: 'bbg_dedoublement_paradoxal',
    name: 'Dédoublement Paradoxal de B2 (Bloc de Branche Gauche - BBG)',
    shortName: 'Dédoublement Paradoxal B2',
    soundDomain: 'anomalie_b1_b2',
    category: 'Bruits & Galops',
    primaryFocus: 'pulmonaire',
    acceptedSecondaryFoci: ['erb', 'aortique'],
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant. Percu au 2e et 3e EIC gauche parasternal.',
    anatomicalLocationText: '2e EIC gauche parasternal (Foyer Pulmonaire) et Foyer d’Erb',
    timing: 'P2 précède A2 : s’élargit en expiration, se resserre en inspiration',
    b1Character: 'normal',
    b2Character: 'dedoublement_paradoxal',
    extraSoundType: 'none',
    cadenceDescription: 'Dédoublement inversé : dédoublé en expiration, devient unique en inspiration !',
    envelopeShape: 'dedoublement_paradoxal_bbg',
    envelopeLabel: 'Dédoublement Paradoxal de B2 (P2 avant A2 : élargi en expiration !)',
    timbre: 'B2 claquant nettement dédoublé en fin d’expiration, fusionnant en un seul bruit en inspiration',
    intensityGrade: 'B2 bien perçu',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 0.8,
      expirationForwardMultiplier: 1.4,
      description: 'Comportement paradoxal : le dédoublement de B2 s’élargit en expiration et disparaît (devient unique) en inspiration profonde !'
    },
    associatedSounds: 'ECG confirmant un BBG complet (QRS > 120 ms).',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 65 ans, cardiopathie ischémique avec bloc de branche gauche complet',
        chiefComplaint: 'Bilan systématique après pose de stent coronarien.',
        vitalsAndSigns: 'PA 125/78 mmHg · FC 66 bpm · Auscultation : B2 dédoublé en expiration, unique en inspiration.'
      }
    ],
    ednPearls: [
      'Normalement, A2 précède P2 et l’inspiration retarde P2 (élargissant le dédoublement physiologique).',
      'Dans le BBG ou le RA très serré, l’éjection VG est tellement retardée que A2 survient APRÈS P2 !',
      'En inspiration, P2 retarde physiologiquement et rejoint A2 : le B2 devient donc UNIQUE en inspiration et DÉDOUBLÉ en expiration (d’où le terme « paradoxal »).'
    ],
    acousticParams: {
      b1Amplitude: 0.95,
      b2Amplitude: 1.0,
      b2SplitMs: 55,
      isSplitReversed: true,
      extraSound: 'none',
      murmurType: 'none',
      centerFreqHz: 200,
      qFactor: 1.0,
      roughnessModHz: 0,
      baseMurmurGain: 0.0,
      spatialMap: {
        pulmonaire: { b1: 0.8, b2: 1.1, murmur: 0.0 },
        erb: { b1: 0.85, b2: 1.0, murmur: 0.0 },
        aortique: { b1: 0.75, b2: 0.95, murmur: 0.0 },
        tricuspide: { b1: 0.9, b2: 0.8, murmur: 0.0 },
        mitral: { b1: 1.0, b2: 0.75, murmur: 0.0 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.0 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.0 }
      }
    }
  },
  {
    id: 'htap_eclat_p2',
    name: 'Éclat du Second Bruit P2 (Hypertension Artérielle Pulmonaire - HTAP)',
    shortName: 'Éclat de P2 (HTAP)',
    soundDomain: 'anomalie_b1_b2',
    category: 'Bruits & Galops',
    primaryFocus: 'pulmonaire',
    acceptedSecondaryFoci: ['erb'],
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant. Percu avec une intensité extrême au 2e EIC gauche parasternal.',
    anatomicalLocationText: '2e espace intercostal gauche parasternal (Foyer Pulmonaire)',
    timing: 'B2 hyper-intense métallique, souvent palpable au 2e EIC gauche',
    b1Character: 'normal',
    b2Character: 'eclat_p2',
    extraSoundType: 'none',
    cadenceDescription: 'Second bruit claquant et assourdissant au foyer pulmonaire (« bruit de cliquetis métallique »)',
    envelopeShape: 'eclat_p2_htap',
    envelopeLabel: 'Éclat claquant métallique de P2 au 2e EIC gauche',
    timbre: 'Très sec, aigu, métallique, claquant, dominant nettement l’ensemble de l’auscultation',
    intensityGrade: 'B2 hyper-sonore (4/6)',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.25,
      expirationForwardMultiplier: 1.0,
      description: 'L’inspiration renforce le choc de fermeture pulmonaire. Parfois clic protosystolique d’éjection pulmonaire associé.'
    },
    associatedSounds: 'Parfois souffle d’insuffisance tricuspidienne (IT) xiphoïdien associé (Carvallo +).',
    clinicalVignettes: [
      {
        patientProfile: 'Femme de 38 ans, sclérodermie systémique cutanée limitée',
        chiefComplaint: 'Dyspnée d’effort classe NYHA III d’aggravation progressive, lipothymies.',
        vitalsAndSigns: 'PA 115/75 mmHg · FC 78 bpm · Éclat de P2 palpable au 2e EIC gauche (choc de fermeture).'
      }
    ],
    ednPearls: [
      'L’éclat de P2 au 2e EIC gauche est le signe auscultatoire le plus précoce et fidèle de l’Hypertension Pulmonaire (PAPm > 20 mmHg).',
      'Peut être palpable sous les doigts au 2e EIC gauche (choc de fermeture sigmoïdienne pulmonaire).',
      'Signes droits associés : Galop B3/B4 droit xiphoïdien, souffle d’IT, turgescence jugulaire.'
    ],
    acousticParams: {
      b1Amplitude: 0.95,
      b2Amplitude: 1.65,
      b2SplitMs: 25,
      isP2Loud: true,
      extraSound: 'none',
      murmurType: 'none',
      centerFreqHz: 250,
      qFactor: 1.5,
      roughnessModHz: 0,
      baseMurmurGain: 0.0,
      spatialMap: {
        pulmonaire: { b1: 0.75, b2: 1.65, murmur: 0.0 },
        erb: { b1: 0.8, b2: 1.25, murmur: 0.0 },
        aortique: { b1: 0.75, b2: 0.95, murmur: 0.0 },
        tricuspide: { b1: 0.9, b2: 0.9, murmur: 0.0 },
        mitral: { b1: 1.0, b2: 0.75, murmur: 0.0 },
        carotides: { b1: 0.3, b2: 0.4, murmur: 0.0 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.0 }
      }
    }
  },
  {
    id: 'assourdissement_tamponnade',
    name: 'Assourdissement Diffus des Bruits (Épanchement Péricardique / Tamponnade)',
    shortName: 'Bruits Assourdis (Péricarde)',
    soundDomain: 'anomalie_b1_b2',
    category: 'Bruits & Galops',
    primaryFocus: 'erb',
    acceptedSecondaryFoci: ['mitral', 'tricuspide', 'aortique'],
    radiationZone: 'aucune',
    radiationDescription: 'Aucune. Bruits étouffés sur l’ensemble du précordium.',
    anatomicalLocationText: 'Tous les foyers (Bruits lointains, étouffés, sous-marins)',
    timing: 'B1 et B2 diffusément assourdis',
    b1Character: 'assourdi',
    b2Character: 'normal',
    extraSoundType: 'none',
    cadenceDescription: 'Bruits cardiaques très lointains (« bruits de cœur sous l’eau »)',
    envelopeShape: 'normal',
    envelopeLabel: 'B1 et B2 étouffés, très amortis par l’épanchement liquidien',
    timbre: 'Très lointain, sourd, étouffé, perçu difficilement',
    intensityGrade: 'Bruits très faibles (1/6)',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.0,
      expirationForwardMultiplier: 1.1,
      description: 'Pouls paradoxal de Kussmaul (baisse de la PAS > 10 mmHg en inspiration).'
    },
    associatedSounds: 'Triade de Beck : 1) Bruits du cœur assourdis, 2) Hypotension, 3) Turgescence jugulaire.',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 49 ans, néoplasie bronchique avec altération de l’état général',
        chiefComplaint: 'Dyspnée majeure avec polypnée à 28/min, sueurs et angoisse.',
        vitalsAndSigns: 'PA 88/60 mmHg avec pouls paradoxal net · FC 115 bpm · Bruits du cœur quasi inaudibles.'
      }
    ],
    ednPearls: [
      'L’assourdissement des bruits du cœur fait partie de la célèbre Triade de Beck de la tamponnade péricardique compressive.',
      'L’épanchement liquidien interposé entre le myocarde et la paroi dissipe l’énergie vibratoire acoustique.',
      'Urgence diagnostique et thérapeutique vitale : échocardiographie transthoracique immédiate.'
    ],
    acousticParams: {
      b1Amplitude: 0.32,
      b2Amplitude: 0.32,
      b2SplitMs: 18,
      extraSound: 'none',
      murmurType: 'none',
      centerFreqHz: 120,
      qFactor: 0.8,
      roughnessModHz: 0,
      baseMurmurGain: 0.0,
      spatialMap: {
        erb: { b1: 0.35, b2: 0.35, murmur: 0.0 },
        mitral: { b1: 0.35, b2: 0.3, murmur: 0.0 },
        tricuspide: { b1: 0.32, b2: 0.3, murmur: 0.0 },
        aortique: { b1: 0.28, b2: 0.32, murmur: 0.0 },
        pulmonaire: { b1: 0.28, b2: 0.32, murmur: 0.0 },
        aisselle: { b1: 0.18, b2: 0.18, murmur: 0.0 },
        carotides: { b1: 0.15, b2: 0.15, murmur: 0.0 }
      }
    }
  },

  // ==========================================
  // 2. LES SOUFFLES CARDIAQUES (VALVULOPATHIES)
  // ==========================================
  {
    id: 'ra',
    name: 'Rétrécissement Aortique (RA)',
    shortName: 'RA',
    soundDomain: 'souffle',
    category: 'Systolique',
    primaryFocus: 'aortique',
    radiationZone: 'carotides',
    radiationVectorTarget: 'carotides',
    radiationDescription: 'Irradiation ascendante vers les deux artères carotides (cou) et les clavicules.',
    anatomicalLocationText: '2e espace intercostal (EIC) droit, bord parasternal (Foyer Aortique)',
    timing: 'Mésosystolique éjectionnel (Crescendo-Decrescendo)',
    b1Character: 'normal',
    b2Character: 'aboli',
    extraSoundType: 'b4_galop',
    cadenceDescription: 'Souffle éjectionnel losangique rude masquant ou abolissant le second bruit B2',
    envelopeShape: 'losangique',
    envelopeLabel: 'Losangique (Crescendo-Decrescendo) + B2 Aboli/Diminué',
    timbre: 'Rude, râpeux, grave, maximal au milieu de la systole',
    intensityGrade: '3/6 à 5/6 (souvent frémissant)',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 0.92,
      expirationForwardMultiplier: 1.15,
      description: 'Renforcé après une diastole longue (post-extrasystole) ou en position assise penchée en avant.'
    },
    associatedSounds: 'Diminution ou abolition du B2 (signe de gravité : RA serré calcifié), parfois B4 présystolique associé.',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 76 ans, hypertendu',
        chiefComplaint: 'Dyspnée d’effort progressive et lipothymie lors de la montée des escaliers.',
        vitalsAndSigns: 'PA 115/80 mmHg · FC 68 bpm · Pouls radial tardus et parvus (faible amplitude).'
      },
      {
        patientProfile: 'Femme de 69 ans, antécédent de bicuspidie aortique',
        chiefComplaint: 'Angor d’effort typique sans sténose coronarienne connue.',
        vitalsAndSigns: 'PA 122/78 mmHg · FC 64 bpm · Frémissement cataire palpable au 2e EIC droit.'
      }
    ],
    ednPearls: [
      'Triade fonctionnelle d’effort du RA serré : Angor d’effort, Syncope d’effort, Dyspnée d’effort.',
      'Critère auscultatoire majeur de sévérité : Abolition du second bruit (B2) par calcification des sigmoïdes aortiques.',
      'Étiologies : Dégénérative calcifiée (Maladie de Mönckeberg > 70 ans), Bicuspidie aortique (< 65 ans), RAA.'
    ],
    acousticParams: {
      b1Amplitude: 1.0,
      b2Amplitude: 0.28,
      b2SplitMs: 15,
      extraSound: 'b4_galop',
      b4Amplitude: 0.6,
      murmurType: 'systolic_diamond',
      centerFreqHz: 210,
      qFactor: 2.2,
      roughnessModHz: 32,
      baseMurmurGain: 0.95,
      spatialMap: {
        aortique: { b1: 0.7, b2: 0.3, murmur: 1.0 },
        carotides: { b1: 0.3, b2: 0.2, murmur: 0.82 },
        erb: { b1: 0.8, b2: 0.35, murmur: 0.65 },
        pulmonaire: { b1: 0.7, b2: 0.6, murmur: 0.5 },
        mitral: { b1: 1.0, b2: 0.35, murmur: 0.42 },
        tricuspide: { b1: 0.85, b2: 0.35, murmur: 0.35 },
        aisselle: { b1: 0.45, b2: 0.2, murmur: 0.18 }
      }
    }
  },
  {
    id: 'im',
    name: 'Insuffisance Mitrale (IM)',
    shortName: 'IM',
    soundDomain: 'souffle',
    category: 'Systolique',
    primaryFocus: 'mitral',
    radiationZone: 'aisselle',
    radiationVectorTarget: 'aisselle',
    radiationDescription: 'Irradiation latérale vers le creux axillaire gauche (ligne axillaire).',
    anatomicalLocationText: '5e espace intercostal (EIC) gauche, ligne médio-claviculaire (Foyer Mitral / Apex)',
    timing: 'Holosystolique de régurgitation (En plateau B1 → B2)',
    b1Character: 'assourdi',
    b2Character: 'normal',
    extraSoundType: 'b3_galop',
    cadenceDescription: 'Souffle en plateau doux couvrant B1 (assourdi) et s’étendant jusqu’à B2 avec galop B3 fréquent',
    envelopeShape: 'rectangulaire',
    envelopeLabel: 'Rectangulaire (En plateau B1 → B2) + Assourdissement de B1',
    timbre: 'Doux, en « jet de vapeur », parfois piaulant, couvrant B1 et allant jusqu’à B2',
    intensityGrade: '3/6 à 4/6',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 0.9,
      expirationForwardMultiplier: 1.1,
      description: 'Mieux perçu en décubitus latéral gauche ; augmente à l’effort isométrique (handgrip).'
    },
    associatedSounds: 'Assourdissement de B1 à la pointe, présence fréquente d’un galop protodiastolique B3 si IM sévère.',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 64 ans, suivi pour cardiopathie dilatée',
        chiefComplaint: 'Dyspnée de stade NYHA II-III et orthopnée récente.',
        vitalsAndSigns: 'PA 125/75 mmHg · FC 76 bpm · Choc de pointe étalé et dévié en bas et à gauche.'
      },
      {
        patientProfile: 'Femme de 58 ans, rupture de cordage sur dégénérescence myxoïde',
        chiefComplaint: 'Essoufflement brutal apparu il y a 48 heures après un effort.',
        vitalsAndSigns: 'PA 118/72 mmHg · FC 84 bpm · Râles crépitants aux deux bases pulmonaires.'
      }
    ],
    ednPearls: [
      'Souffle holosystolique commençant dès B1 (absence d’intervalle libre) et se prolongeant jusqu’à B2.',
      'Signes auscultatoires de sévérité d’une IM : Galop B3 protodiastolique + assourdissement de B1 + roulement d’hyperdébit.',
      'Mécanismes de Carpentier : Type I (annulaire/perforation), Type II (prolapsus/rupture de cordage), Type III (restrictif).'
    ],
    acousticParams: {
      b1Amplitude: 0.55,
      b2Amplitude: 0.95,
      b2SplitMs: 25,
      extraSound: 'b3_galop',
      b3Amplitude: 0.75,
      murmurType: 'systolic_plateau',
      centerFreqHz: 440,
      qFactor: 1.6,
      roughnessModHz: 0,
      baseMurmurGain: 0.88,
      spatialMap: {
        mitral: { b1: 0.55, b2: 0.85, murmur: 1.0 },
        aisselle: { b1: 0.35, b2: 0.5, murmur: 0.78 },
        tricuspide: { b1: 0.75, b2: 0.75, murmur: 0.48 },
        erb: { b1: 0.7, b2: 0.85, murmur: 0.42 },
        aortique: { b1: 0.6, b2: 0.95, murmur: 0.22 },
        pulmonaire: { b1: 0.6, b2: 0.95, murmur: 0.22 },
        carotides: { b1: 0.25, b2: 0.35, murmur: 0.08 }
      }
    }
  },
  {
    id: 'ia',
    name: 'Insuffisance Aortique (IA)',
    shortName: 'IA',
    soundDomain: 'souffle',
    category: 'Diastolique',
    primaryFocus: 'erb',
    acceptedSecondaryFoci: ['aortique'],
    radiationZone: 'bord_sternal_gauche',
    radiationVectorTarget: 'mitral',
    radiationDescription: 'Irradiation descendante le long du bord gauche du sternum (foyer d’Erb) vers l’endapex (pointe).',
    anatomicalLocationText: '3e EIC gauche parasternal (Foyer d’Erb) et 2e EIC droit (Foyer Aortique)',
    timing: 'Protodiastolique (et mésodiastolique decrescendo)',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'none',
    envelopeShape: 'decrescendo',
    envelopeLabel: 'Decrescendo (Décroissant immédiatement après B2)',
    timbre: 'Doux, humé, aspiratif, lointain, de haute tonalité',
    intensityGrade: '1/6 à 3/6 (souvent discret, nécessite des conditions d’écoute optimales)',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 0.85,
      expirationForwardMultiplier: 1.45,
      description: 'Nettement majoré chez le patient assis, penché en avant, en expiration forcée.'
    },
    associatedSounds: 'Diminution de B2, parfois roulement télédiastolique d’Austin-Flint à l’apex.',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 52 ans, ectasie aortique annulo-ectasiante',
        chiefComplaint: 'Palpitations en décubitus et sensation de battements cervicaux amples.',
        vitalsAndSigns: 'PA 155/50 mmHg (élargissement de la différentielle) · FC 66 bpm · Pouls bondissant de Corrigan.'
      }
    ],
    ednPearls: [
      'Élargissement de la pression artérielle différentielle (PAS élevée, PAD < 50 mmHg) avec pouls ample et bondissant de Corrigan.',
      'Condition d’auscultation indispensable : Patient assis penché en avant, en apnée post-expiratoire, avec la membrane appuyée.',
      'Signe de gravité auscultatoire : Roulement d’Austin-Flint à la pointe (sténose mitrale fonctionnelle par le jet d’IA).'
    ],
    acousticParams: {
      b1Amplitude: 0.95,
      b2Amplitude: 0.75,
      b2SplitMs: 18,
      extraSound: 'none',
      murmurType: 'diastolic_decrescendo',
      centerFreqHz: 620,
      qFactor: 1.9,
      roughnessModHz: 0,
      baseMurmurGain: 0.82,
      spatialMap: {
        erb: { b1: 0.85, b2: 0.8, murmur: 1.0 },
        aortique: { b1: 0.75, b2: 0.85, murmur: 0.88 },
        tricuspide: { b1: 0.9, b2: 0.7, murmur: 0.68 },
        mitral: { b1: 1.0, b2: 0.65, murmur: 0.52 },
        pulmonaire: { b1: 0.75, b2: 0.85, murmur: 0.45 },
        carotides: { b1: 0.35, b2: 0.35, murmur: 0.2 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.15 }
      }
    }
  },
  {
    id: 'rm',
    name: 'Rétrécissement Mitral (RM)',
    shortName: 'RM',
    soundDomain: 'souffle',
    category: 'Diastolique',
    primaryFocus: 'mitral',
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant (« naît et meurt à la pointe »), très localisé à l’apex.',
    anatomicalLocationText: '5e espace intercostal (EIC) gauche, ligne médio-claviculaire (Foyer Mitral / Apex)',
    timing: 'Diastolique (Triade de Duroziez : Éclat de B1 + COM + Roulement holodiastolique)',
    b1Character: 'eclat',
    b2Character: 'normal',
    extraSoundType: 'com',
    cadenceDescription: 'Triade de Duroziez : Éclat claquant de B1 + Claquement d’ouverture mitral (COM) + Roulement',
    envelopeShape: 'roulement_presystolique',
    envelopeLabel: 'Éclat B1 + COM + Roulement Diastolique à renforcement présystolique',
    timbre: 'Grave, sourd, grondant (roulement diastolique), précédé d’un claquement sec (COM)',
    intensityGrade: '2/6 à 3/6 (mieux perçu à la cloche)',
    bestStethoscopeMode: 'cloche',
    maneuverEffect: {
      inspirationMultiplier: 0.9,
      expirationForwardMultiplier: 1.25,
      description: 'Optimisé en décubitus latéral gauche avec la cloche du stéthoscope posée sans appuyer.'
    },
    associatedSounds: 'Triade d’auscultation de Duroziez : 1) Éclat sec de B1, 2) Claquement d’Ouverture Mitral (COM), 3) Roulement diastolique.',
    clinicalVignettes: [
      {
        patientProfile: 'Femme de 44 ans, antécédent de rhumatisme articulaire aigu (RAA) dans l’enfance',
        chiefComplaint: 'Dyspnée d’effort progressive et hémoptysies de faible abondance à l’effort.',
        vitalsAndSigns: 'PA 110/70 mmHg · FC 66 bpm en rythme sinusal · Faciès mitral (érythrose des pommettes).'
      }
    ],
    ednPearls: [
      'Triade de Duroziez pathognomonique : Éclat de B1 + Claquement d’ouverture mitral (COM) + Roulement diastolique.',
      'Plus l’intervalle B2-COM est court, plus le rétrécissement mitral est serré (pression OG élevée).',
      'Le renforcement présystolique du roulement disparaît en cas de passage en Fibrillation Atriale (FA).'
    ],
    acousticParams: {
      b1Amplitude: 1.55,
      b2Amplitude: 1.0,
      b2SplitMs: 20,
      extraSound: 'com',
      murmurType: 'diastolic_rumble',
      centerFreqHz: 115,
      qFactor: 2.6,
      roughnessModHz: 22,
      baseMurmurGain: 0.95,
      spatialMap: {
        mitral: { b1: 1.55, b2: 0.85, murmur: 1.0 },
        aisselle: { b1: 0.75, b2: 0.45, murmur: 0.35 },
        tricuspide: { b1: 0.95, b2: 0.8, murmur: 0.32 },
        erb: { b1: 0.85, b2: 0.9, murmur: 0.22 },
        aortique: { b1: 0.7, b2: 1.0, murmur: 0.1 },
        pulmonaire: { b1: 0.7, b2: 1.15, murmur: 0.12 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.05 }
      }
    }
  },
  {
    id: 'it',
    name: 'Insuffisance Tricuspidienne (IT)',
    shortName: 'IT',
    soundDomain: 'souffle',
    category: 'Systolique',
    primaryFocus: 'tricuspide',
    radiationZone: 'aucune',
    radiationDescription: 'Non irradiant à distance : localisé à la région xiphoïdienne et au bord inférieur du sternum.',
    anatomicalLocationText: '4e-5e espace intercostal (EIC) gauche parasternal / Appendice xiphoïde (Foyer Tricuspide)',
    timing: 'Holosystolique de régurgitation (Signe de Carvallo +)',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'none',
    envelopeShape: 'rectangulaire',
    envelopeLabel: 'Rectangulaire (Renforcé à l’inspiration profonde - Carvallo +)',
    timbre: 'Doux, holosystolique en plateau, augmentant nettement en inspiration profonde',
    intensityGrade: '2/6 à 4/6',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.65,
      expirationForwardMultiplier: 0.9,
      description: 'Signe de Carvallo positif : l’inspiration profonde augmente le retour veineux droit et renforce nettement le souffle.'
    },
    associatedSounds: 'Parfois éclat de B2 au foyer pulmonaire si HTAP associée, ou galop B3 droit xiphoïdien.',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 61 ans, BPCO sévère avec cœur pulmonaire chronique',
        chiefComplaint: 'Œdèmes des membres inférieurs bilatéraux et hépatalgie d’effort.',
        vitalsAndSigns: 'PA 116/74 mmHg · FC 72 bpm · Turgescence jugulaire, reflux hépato-jugulaire et foie systolique.'
      }
    ],
    ednPearls: [
      'Signe de Carvallo : critère sémiologique fondamental distinguant l’IT (majorée à l’inspiration profonde) de l’IM.',
      'Signes périphériques droits : Turgescence jugulaire, reflux hépato-jugulaire, hépatomégalie pulsatile (expansion systolique).'
    ],
    acousticParams: {
      b1Amplitude: 0.85,
      b2Amplitude: 1.05,
      b2SplitMs: 28,
      extraSound: 'none',
      murmurType: 'systolic_plateau',
      centerFreqHz: 360,
      qFactor: 1.7,
      roughnessModHz: 0,
      baseMurmurGain: 0.82,
      spatialMap: {
        tricuspide: { b1: 0.9, b2: 0.85, murmur: 1.0 },
        erb: { b1: 0.85, b2: 0.9, murmur: 0.65 },
        mitral: { b1: 1.0, b2: 0.75, murmur: 0.35 },
        pulmonaire: { b1: 0.75, b2: 1.15, murmur: 0.28 },
        aortique: { b1: 0.7, b2: 0.95, murmur: 0.22 },
        aisselle: { b1: 0.4, b2: 0.35, murmur: 0.1 },
        carotides: { b1: 0.25, b2: 0.3, murmur: 0.05 }
      }
    }
  },
  {
    id: 'rp',
    name: 'Rétrécissement Pulmonaire (RP)',
    shortName: 'RP',
    soundDomain: 'souffle',
    category: 'Systolique',
    primaryFocus: 'pulmonaire',
    radiationZone: 'sous_claviculaire_dos',
    radiationDescription: 'Irradiation vers la fosse sous-claviculaire gauche et l’espace inter-scapulo-vertébral gauche (dos).',
    anatomicalLocationText: '2e espace intercostal (EIC) gauche, bord parasternal (Foyer Pulmonaire)',
    timing: 'Mésosystolique éjectionnel + Dédoublement large respiratoire de B2',
    b1Character: 'normal',
    b2Character: 'dedoublement_physiologique',
    extraSoundType: 'none',
    envelopeShape: 'losangique',
    envelopeLabel: 'Losangique éjectionnel + Retard de fermeture de P2',
    timbre: 'Rude, râpeux, losangique, majoré à l’inspiration',
    intensityGrade: '3/6 à 4/6',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.45,
      expirationForwardMultiplier: 0.95,
      description: 'Majoré en inspiration profonde par augmentation du flux d’éjection ventriculaire droit.'
    },
    associatedSounds: 'Dédoublement large de B2 (retard d’éjection VD allongeant le délai A2-P2) avec P2 diminué.',
    clinicalVignettes: [
      {
        patientProfile: 'Adolescent de 19 ans, sténose valvulaire pulmonaire congénitale',
        chiefComplaint: 'Essoufflement lors des matchs de football.',
        vitalsAndSigns: 'PA 118/72 mmHg · FC 66 bpm · Signe de Harzer perçu sous l’appendice xiphoïde.'
      }
    ],
    ednPearls: [
      'Souffle éjectionnel losangique au 2e EIC gauche : penser au Rétrécissement Pulmonaire ou à l’hyperdébit d’une CIA.',
      'Dédoublement élargi de B2 par allongement du temps d’éjection du ventricule droit.'
    ],
    acousticParams: {
      b1Amplitude: 1.0,
      b2Amplitude: 0.85,
      b2SplitMs: 58,
      extraSound: 'none',
      murmurType: 'systolic_diamond',
      centerFreqHz: 240,
      qFactor: 2.0,
      roughnessModHz: 26,
      baseMurmurGain: 0.88,
      spatialMap: {
        pulmonaire: { b1: 0.75, b2: 0.95, murmur: 1.0 },
        erb: { b1: 0.85, b2: 0.85, murmur: 0.68 },
        aortique: { b1: 0.75, b2: 0.9, murmur: 0.45 },
        tricuspide: { b1: 0.9, b2: 0.75, murmur: 0.35 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.3 },
        mitral: { b1: 1.0, b2: 0.7, murmur: 0.22 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.12 }
      }
    }
  },
  {
    id: 'pvm',
    name: 'Prolapsus Valvulaire Mitral (Maladie de Barlow)',
    shortName: 'PVM',
    soundDomain: 'souffle',
    category: 'Systolique',
    primaryFocus: 'mitral',
    radiationZone: 'aisselle',
    radiationVectorTarget: 'aisselle',
    radiationDescription: 'Irradiation latérale vers le creux axillaire gauche.',
    anatomicalLocationText: '5e espace intercostal (EIC) gauche, ligne médio-claviculaire (Foyer Mitral / Apex)',
    timing: 'Clic mésosystolique suivi d’un souffle télésystolique',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'clic_mesosystolique',
    cadenceDescription: 'B1 normal -> Silence protosystolique -> Clic mésosystolique -> Souffle télésystolique crescendo',
    envelopeShape: 'clic_telesystolique',
    envelopeLabel: 'Clic Mésosystolique + Souffle Télésystolique Crescendo',
    timbre: 'Clic sec de haute fréquence au milieu de la systole suivi d’un souffle crescendo jusqu’à B2',
    intensityGrade: '2/6 à 3/6',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.05,
      expirationForwardMultiplier: 1.15,
      description: 'L’orthostatisme ou la manœuvre de Valsalva rapproche le clic de B1 et allonge le souffle.'
    },
    associatedSounds: 'B1 normal (non assourdi car début de systole étanche), Clic mésosystolique caractéristique.',
    clinicalVignettes: [
      {
        patientProfile: 'Jeune femme de 27 ans, longiligne',
        chiefComplaint: 'Palpitations bénignes et gêne thoracique atypique au repos.',
        vitalsAndSigns: 'PA 110/68 mmHg · FC 68 bpm · Examen clinique périphérique strictement normal.'
      }
    ],
    ednPearls: [
      'Séquence acoustique typique : B1 normal → silence protosystolique → Clic mésosystolique → Souffle télésystolique → B2.',
      'Toute manœuvre réduisant le volume télédiastolique du VG (debout, Valsalva) avance le clic vers B1.'
    ],
    acousticParams: {
      b1Amplitude: 1.05,
      b2Amplitude: 0.95,
      b2SplitMs: 20,
      extraSound: 'clic_mesosystolique',
      murmurType: 'systolic_late',
      centerFreqHz: 480,
      qFactor: 1.8,
      roughnessModHz: 0,
      baseMurmurGain: 0.85,
      spatialMap: {
        mitral: { b1: 1.05, b2: 0.85, murmur: 1.0 },
        aisselle: { b1: 0.5, b2: 0.45, murmur: 0.68 },
        tricuspide: { b1: 0.85, b2: 0.75, murmur: 0.45 },
        erb: { b1: 0.8, b2: 0.85, murmur: 0.4 },
        aortique: { b1: 0.7, b2: 0.95, murmur: 0.18 },
        pulmonaire: { b1: 0.7, b2: 0.95, murmur: 0.18 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.06 }
      }
    }
  },
  {
    id: 'civ',
    name: 'Communication Interventriculaire (CIV)',
    shortName: 'CIV',
    soundDomain: 'souffle',
    category: 'Systolique',
    primaryFocus: 'erb',
    acceptedSecondaryFoci: ['tricuspide'],
    radiationZone: 'rayon_roue',
    radiationDescription: 'Irradiation « en rayons de roue » dans toutes les directions autour du foyer mésocardiaque.',
    anatomicalLocationText: '3e-4e espace intercostal (EIC) gauche, bord parasternal (Mésocarde / Foyer d’Erb)',
    timing: 'Holosystolique intense couvrant toute la systole',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'none',
    envelopeShape: 'rectangulaire',
    envelopeLabel: 'Holosystolique rectangulaire intense',
    timbre: 'Intense, rude, en jet de vapeur sous pression, couvrant toute la systole',
    intensityGrade: '4/6 à 5/6 (frémissant)',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.0,
      expirationForwardMultiplier: 1.1,
      description: 'Le souffle est inversement proportionnel à la taille d’une petite CIV restrictive (Maladie de Roger).'
    },
    associatedSounds: 'Souffle holosystolique très sonore masquant partiellement B1 et B2 au mésocarde.',
    clinicalVignettes: [
      {
        patientProfile: 'Jeune adulte de 22 ans, asymptomatique (Maladie de Roger)',
        chiefComplaint: 'Découverte fortuite d’un souffle intense lors d’une visite de médecine du sport.',
        vitalsAndSigns: 'PA 120/75 mmHg · FC 68 bpm · Frémissement systolique net au 4e EIC parasternal gauche.'
      }
    ],
    ednPearls: [
      'Localisation mésocardiaque (3e-4e EIC gauche) + irradiation « en rayons de roue » = Communication Interventriculaire (CIV).'
    ],
    acousticParams: {
      b1Amplitude: 0.85,
      b2Amplitude: 0.85,
      b2SplitMs: 25,
      extraSound: 'none',
      murmurType: 'systolic_plateau',
      centerFreqHz: 390,
      qFactor: 1.5,
      roughnessModHz: 24,
      baseMurmurGain: 0.98,
      spatialMap: {
        erb: { b1: 0.85, b2: 0.85, murmur: 1.0 },
        tricuspide: { b1: 0.85, b2: 0.8, murmur: 0.88 },
        mitral: { b1: 1.0, b2: 0.75, murmur: 0.68 },
        pulmonaire: { b1: 0.75, b2: 0.9, murmur: 0.68 },
        aortique: { b1: 0.75, b2: 0.9, murmur: 0.65 },
        aisselle: { b1: 0.45, b2: 0.4, murmur: 0.42 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.25 }
      }
    }
  },
  {
    id: 'pca',
    name: 'Persistance du Canal Artériel (PCA)',
    shortName: 'PCA',
    soundDomain: 'souffle',
    category: 'Continu',
    primaryFocus: 'pulmonaire',
    radiationZone: 'sous_claviculaire_dos',
    radiationDescription: 'Irradiation sous-claviculaire gauche et inter-scapulo-vertébrale gauche (dos).',
    anatomicalLocationText: '2e espace intercostal (EIC) gauche et région sous-claviculaire gauche (Foyer Pulmonaire)',
    timing: 'Continu systolo-diastolique (Souffle de Gibson)',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'none',
    envelopeShape: 'continu_gibson',
    envelopeLabel: 'Continu Systolo-Diastolique (Renforcement autour de B2)',
    timbre: 'Continu, « tunnellaire » ou « en bruit de machine à vapeur », maximal en fin de systole / début de diastole',
    intensityGrade: '3/6 à 5/6',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.0,
      expirationForwardMultiplier: 1.1,
      description: 'Le souffle ne s’interrompt jamais entre la systole et la diastole car la pression aortique dépasse toujours la pression pulmonaire.'
    },
    associatedSounds: 'Le souffle continu enveloppe et masque partiellement B2.',
    clinicalVignettes: [
      {
        patientProfile: 'Jeune patiente de 18 ans',
        chiefComplaint: 'Bilan de souffle cardiaque continu perçu sous la clavicule gauche.',
        vitalsAndSigns: 'PA 135/55 mmHg (hyperpulsatilité artérielle) · FC 70 bpm.'
      }
    ],
    ednPearls: [
      'Souffle continu systolo-diastolique dit « tunnellaire » ou « de Gibson » au 2e EIC gauche sous-claviculaire.'
    ],
    acousticParams: {
      b1Amplitude: 0.9,
      b2Amplitude: 0.75,
      b2SplitMs: 20,
      extraSound: 'none',
      murmurType: 'continuous_machinery',
      centerFreqHz: 330,
      qFactor: 1.6,
      roughnessModHz: 20,
      baseMurmurGain: 0.92,
      spatialMap: {
        pulmonaire: { b1: 0.75, b2: 0.8, murmur: 1.0 },
        erb: { b1: 0.85, b2: 0.85, murmur: 0.68 },
        aortique: { b1: 0.75, b2: 0.9, murmur: 0.52 },
        carotides: { b1: 0.35, b2: 0.35, murmur: 0.38 },
        tricuspide: { b1: 0.85, b2: 0.75, murmur: 0.32 },
        mitral: { b1: 1.0, b2: 0.7, murmur: 0.25 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.18 }
      }
    }
  },
  {
    id: 'pericardite',
    name: 'Frottement Péricardique (Péricardite Aiguë)',
    shortName: 'Frottement',
    soundDomain: 'pericardique',
    category: 'Péricardique',
    primaryFocus: 'erb',
    acceptedSecondaryFoci: ['tricuspide'],
    radiationZone: 'aucune',
    radiationDescription: 'Aucune irradiation : « naît et meurt sur place » au bord gauche du sternum.',
    anatomicalLocationText: '3e-4e espace intercostal (EIC) gauche parasternal (Mésocarde / Foyer d’Erb)',
    timing: 'Systolo-diastolique superficiel (bruit de va-et-vient à 3 composantes)',
    b1Character: 'normal',
    b2Character: 'normal',
    extraSoundType: 'none',
    envelopeShape: 'va_et_vient',
    envelopeLabel: 'Superficiel triphasique (Systole + Protodiastole + Télédiastole)',
    timbre: 'Superficiel, râpeux, « crissement de cuir neuf » ou « pas dans la neige fraîche »',
    intensityGrade: 'Variable et fugace dans le temps',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.05,
      expirationForwardMultiplier: 1.35,
      description: 'Persiste en apnée (contrairement au frottement pleural) ! Majoré en position assise penchée en avant.'
    },
    associatedSounds: 'Respecte B1 et B2 (se superpose aux bruits du cœur comme un bruit de locomotive).',
    clinicalVignettes: [
      {
        patientProfile: 'Homme de 31 ans, syndrome pseudo-grippal il y a 10 jours',
        chiefComplaint: 'Douleur thoracique rétrosternale aiguë calmée par l’antéflexion.',
        vitalsAndSigns: 'PA 124/76 mmHg · FC 78 bpm · Sus-décalage diffus concave du segment ST.'
      }
    ],
    ednPearls: [
      'Signe pathognomonique de péricardite aiguë : persiste en APNÉE (différence clé avec le frottement pleural).'
    ],
    acousticParams: {
      b1Amplitude: 1.0,
      b2Amplitude: 1.0,
      b2SplitMs: 20,
      extraSound: 'none',
      murmurType: 'pericardial_rub',
      centerFreqHz: 520,
      qFactor: 1.4,
      roughnessModHz: 38,
      baseMurmurGain: 0.88,
      spatialMap: {
        erb: { b1: 0.9, b2: 0.9, murmur: 1.0 },
        tricuspide: { b1: 0.9, b2: 0.85, murmur: 0.78 },
        mitral: { b1: 1.0, b2: 0.75, murmur: 0.32 },
        pulmonaire: { b1: 0.75, b2: 0.95, murmur: 0.28 },
        aortique: { b1: 0.75, b2: 0.95, murmur: 0.22 },
        aisselle: { b1: 0.45, b2: 0.35, murmur: 0.08 },
        carotides: { b1: 0.3, b2: 0.35, murmur: 0.04 }
      }
    }
  },
  {
    id: 'normal',
    name: 'Auscultation Cardiaque Normale (Physiologique)',
    shortName: 'Normal (B1-B2)',
    soundDomain: 'physiologique',
    category: 'Physiologique',
    primaryFocus: 'mitral',
    acceptedSecondaryFoci: ['aortique', 'pulmonaire', 'erb', 'tricuspide'],
    radiationZone: 'aucune',
    radiationDescription: 'Aucun souffle ni bruit surajouté (aucune irradiation).',
    anatomicalLocationText: 'Tous les foyers (B1 maximal au foyer mitral, B2 maximal aux foyers de la base)',
    timing: 'B1 (« Toum ») et B2 (« Ta ») réguliers, systole et diastole silencieuses',
    b1Character: 'normal',
    b2Character: 'dedoublement_physiologique',
    extraSoundType: 'none',
    cadenceDescription: 'Cadence normale régulière en deux temps (B1 Toum - B2 Ta)',
    envelopeShape: 'normal',
    envelopeLabel: 'B1 et B2 physiologiques sans souffle ni galop',
    timbre: 'B1 sourd et prolongé (fermeture AV), B2 plus sec et aigu (fermeture sigmoïdes)',
    intensityGrade: 'Absence de souffle ou de galop',
    bestStethoscopeMode: 'membrane',
    maneuverEffect: {
      inspirationMultiplier: 1.0,
      expirationForwardMultiplier: 1.0,
      description: 'Léger dédoublement physiologique de B2 (A2-P2) audible au foyer pulmonaire lors de l’inspiration.'
    },
    associatedSounds: 'Systole (petit silence) et diastole (grand silence) strictement libres.',
    clinicalVignettes: [
      {
        patientProfile: 'Étudiant de 23 ans, sportif',
        chiefComplaint: 'Certificat de non-contre-indication à la pratique de la course à pied.',
        vitalsAndSigns: 'PA 118/72 mmHg · FC 64 bpm · Auscultation normale.'
      }
    ],
    ednPearls: [
      'B1 correspond à la fermeture des valves atrio-ventriculaires (mitrale M1 et tricuspide T1) : maximal à l’apex.',
      'B2 correspond à la fermeture des valves sigmoïdes (aortique A2 puis pulmonaire P2) : maximal à la base.',
      'Dédoublement physiologique de B2 : l’inspiration retarde la fermeture de P2 par augmentation du retour veineux droit.'
    ],
    acousticParams: {
      b1Amplitude: 1.0,
      b2Amplitude: 1.0,
      b2SplitMs: 22,
      extraSound: 'none',
      murmurType: 'none',
      centerFreqHz: 200,
      qFactor: 1.0,
      roughnessModHz: 0,
      baseMurmurGain: 0.0,
      spatialMap: {
        mitral: { b1: 1.15, b2: 0.75, murmur: 0 },
        tricuspide: { b1: 1.05, b2: 0.8, murmur: 0 },
        erb: { b1: 0.9, b2: 0.95, murmur: 0 },
        aortique: { b1: 0.7, b2: 1.15, murmur: 0 },
        pulmonaire: { b1: 0.7, b2: 1.15, murmur: 0 },
        aisselle: { b1: 0.5, b2: 0.35, murmur: 0 },
        carotides: { b1: 0.3, b2: 0.4, murmur: 0 }
      }
    }
  }
];

export type MurmurTimingChoice =
  | 'aucun'
  | 'systolique'
  | 'diastolique'
  | 'continu'
  | 'frottement';

export type MurmurTypeChoice =
  | 'aucun'
  | 'ejectionnel'
  | 'regurgitation_holosystolique'
  | 'telesystolique'
  | 'decrescendo_diastolique'
  | 'roulement_diastolique'
  | 'continu_tunnellaire'
  | 'frottement_va_et_vient';

export type MurmurIntensityChoice =
  | 'aucun'
  | 'faible'
  | 'moderee'
  | 'intense';

export type MurmurToneChoice =
  | 'aucun'
  | 'rude_rapeux'
  | 'doux_vapeur'
  | 'doux_aspiratif_aigu'
  | 'grave_roulement'
  | 'tunnellaire'
  | 'superficiel_cuir';

export interface SemiologyExpectedProfile {
  b1: B1CharacterType;
  b2: B2CharacterType;
  acceptedB2: B2CharacterType[];
  extraSound: ExtraSoundType;
  murmurTiming: MurmurTimingChoice;
  murmurType: MurmurTypeChoice;
  primaryIntensity: MurmurIntensityChoice;
  acceptedIntensities: MurmurIntensityChoice[];
  murmurTone: MurmurToneChoice;
  acceptedTones: MurmurToneChoice[];
}

export function getSemiologyExpectedProfile(
  pathology: CardiacPathology
): SemiologyExpectedProfile {
  const b1: B1CharacterType = pathology.b1Character;
  const normalizedB2: B2CharacterType =
    pathology.b2Character === 'dedoublement_physiologique'
      ? 'normal'
      : pathology.b2Character;
  const acceptedB2: B2CharacterType[] =
    pathology.id === 'assourdissement_tamponnade'
      ? ['aboli', 'normal']
      : [normalizedB2];

  const extraSound: ExtraSoundType = pathology.extraSoundType;

  const rawMurmur = pathology.acousticParams.murmurType;

  let murmurTiming: MurmurTimingChoice = 'aucun';
  let murmurType: MurmurTypeChoice = 'aucun';

  switch (rawMurmur) {
    case 'none':
      murmurTiming = 'aucun';
      murmurType = 'aucun';
      break;
    case 'systolic_diamond':
      murmurTiming = 'systolique';
      murmurType = 'ejectionnel';
      break;
    case 'systolic_plateau':
      murmurTiming = 'systolique';
      murmurType = 'regurgitation_holosystolique';
      break;
    case 'systolic_late':
      murmurTiming = 'systolique';
      murmurType = 'telesystolique';
      break;
    case 'diastolic_decrescendo':
      murmurTiming = 'diastolique';
      murmurType = 'decrescendo_diastolique';
      break;
    case 'diastolic_rumble':
      murmurTiming = 'diastolique';
      murmurType = 'roulement_diastolique';
      break;
    case 'continuous_machinery':
      murmurTiming = 'continu';
      murmurType = 'continu_tunnellaire';
      break;
    case 'pericardial_rub':
      murmurTiming = 'frottement';
      murmurType = 'frottement_va_et_vient';
      break;
  }

  let primaryIntensity: MurmurIntensityChoice = 'aucun';
  let acceptedIntensities: MurmurIntensityChoice[] = ['aucun'];

  if (rawMurmur !== 'none') {
    switch (pathology.id) {
      case 'cia_dedoublement_fixe':
        primaryIntensity = 'faible';
        acceptedIntensities = ['faible', 'moderee'];
        break;
      case 'ra':
        primaryIntensity = 'intense';
        acceptedIntensities = ['moderee', 'intense'];
        break;
      case 'im':
        primaryIntensity = 'moderee';
        acceptedIntensities = ['moderee', 'intense'];
        break;
      case 'ia':
        primaryIntensity = 'faible';
        acceptedIntensities = ['faible', 'moderee'];
        break;
      case 'rm':
        primaryIntensity = 'faible';
        acceptedIntensities = ['faible', 'moderee'];
        break;
      case 'it':
        primaryIntensity = 'moderee';
        acceptedIntensities = ['faible', 'moderee', 'intense'];
        break;
      case 'rp':
        primaryIntensity = 'moderee';
        acceptedIntensities = ['moderee', 'intense'];
        break;
      case 'pvm':
        primaryIntensity = 'faible';
        acceptedIntensities = ['faible', 'moderee'];
        break;
      case 'civ':
        primaryIntensity = 'intense';
        acceptedIntensities = ['intense'];
        break;
      case 'pca':
        primaryIntensity = 'intense';
        acceptedIntensities = ['moderee', 'intense'];
        break;
      case 'pericardite':
        primaryIntensity = 'moderee';
        acceptedIntensities = ['faible', 'moderee'];
        break;
      default:
        primaryIntensity = 'moderee';
        acceptedIntensities = ['faible', 'moderee', 'intense'];
    }
  }

  let murmurTone: MurmurToneChoice = 'aucun';
  let acceptedTones: MurmurToneChoice[] = ['aucun'];

  if (rawMurmur !== 'none') {
    switch (pathology.id) {
      case 'ra':
      case 'rp':
        murmurTone = 'rude_rapeux';
        acceptedTones = ['rude_rapeux'];
        break;
      case 'civ':
        murmurTone = 'rude_rapeux';
        acceptedTones = ['rude_rapeux', 'doux_vapeur'];
        break;
      case 'cia_dedoublement_fixe':
        murmurTone = 'doux_vapeur';
        acceptedTones = ['doux_vapeur', 'rude_rapeux'];
        break;
      case 'im':
      case 'it':
      case 'pvm':
        murmurTone = 'doux_vapeur';
        acceptedTones = ['doux_vapeur'];
        break;
      case 'ia':
        murmurTone = 'doux_aspiratif_aigu';
        acceptedTones = ['doux_aspiratif_aigu', 'doux_vapeur'];
        break;
      case 'rm':
        murmurTone = 'grave_roulement';
        acceptedTones = ['grave_roulement'];
        break;
      case 'pca':
        murmurTone = 'tunnellaire';
        acceptedTones = ['tunnellaire'];
        break;
      case 'pericardite':
        murmurTone = 'superficiel_cuir';
        acceptedTones = ['superficiel_cuir', 'rude_rapeux'];
        break;
      default:
        murmurTone = 'doux_vapeur';
        acceptedTones = ['doux_vapeur'];
    }
  }

  return {
    b1,
    b2: normalizedB2,
    acceptedB2,
    extraSound,
    murmurTiming,
    murmurType,
    primaryIntensity,
    acceptedIntensities,
    murmurTone,
    acceptedTones
  };
}

