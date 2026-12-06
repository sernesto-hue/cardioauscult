import React from 'react';
import {
  AUSCULTATION_ZONES,
  AuscultationZone,
  AuscultationZoneId,
  CardiacPathology,
  RADIATION_PATTERNS,
  RadiationPatternId
} from '../data/cardiacPathologies';
import { Check, X, Volume2, Navigation } from 'lucide-react';

interface ThoraxAuscultationMapProps {
  selectedZone: AuscultationZoneId | null;
  selectedRadiation?: RadiationPatternId | null;
  listeningZone: AuscultationZoneId;
  onSelectZone: (zoneId: AuscultationZoneId) => void;
  pathology: CardiacPathology;
  showAnatomicalLandmarks: boolean;
  onToggleLandmarks: () => void;
  showCardiacSilhouette: boolean;
  onToggleSilhouette: () => void;
  isRevealed: boolean;
  isPlaying: boolean;
  hideLabelsForExam?: boolean;
}

export const ThoraxAuscultationMap: React.FC<ThoraxAuscultationMapProps> = ({
  selectedZone,
  selectedRadiation,
  listeningZone,
  onSelectZone,
  pathology,
  showAnatomicalLandmarks,
  onToggleLandmarks,
  showCardiacSilhouette,
  onToggleSilhouette,
  isRevealed,
  isPlaying,
  hideLabelsForExam = false
}) => {
  const primaryZoneObj = AUSCULTATION_ZONES.find((z) => z.id === pathology.primaryFocus);
  const radiationTargetObj = pathology.radiationVectorTarget
    ? AUSCULTATION_ZONES.find((z) => z.id === pathology.radiationVectorTarget)
    : null;
  const expectedRadiationObj = RADIATION_PATTERNS.find(
    (r) => r.id === pathology.radiationZone
  );

  const isZoneCorrect = (zoneId: AuscultationZoneId) => {
    if (zoneId === pathology.primaryFocus) return true;
    if (pathology.acceptedSecondaryFoci?.includes(zoneId)) return true;
    return false;
  };

  const isRadiationCorrect = selectedRadiation === pathology.radiationZone;

  return (
    <div className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
      {/* Top Instrument Header */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Topographie Thoracique, Foyers & Irradiations
          </h2>
          <p className="text-xs text-slate-500">
            Vue antérieure anatomique (Droite du patient à gauche de l’écran)
          </p>
        </div>

        {/* Layer Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleLandmarks}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
              showAnatomicalLandmarks
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
            }`}
          >
            Repères EIC / Angle de Louis
          </button>
          <button
            type="button"
            onClick={onToggleSilhouette}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
              showCardiacSilhouette
                ? 'bg-sky-700 text-white border-sky-700'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
            }`}
          >
            Silhouette Cardiaque
          </button>
        </div>
      </div>

      {/* Main Interactive SVG Canvas */}
      <div className="relative flex-1 flex items-center justify-center bg-[#F8FAFC] p-3 min-h-[410px]">
        {/* Patient Orientation Markers */}
        <div className="absolute top-3 left-4 text-xs font-mono-tabular font-semibold text-slate-400 select-none">
          DROITE PATIENT [D]
        </div>
        <div className="absolute top-3 right-4 text-xs font-mono-tabular font-semibold text-slate-400 select-none">
          [G] GAUCHE PATIENT
        </div>

        <svg
          viewBox="0 0 500 540"
          className="w-full max-w-[450px] h-auto select-none"
          role="img"
          aria-label="Schéma anatomique du thorax avec les foyers d'auscultation cardiaque et vecteurs d'irradiation"
        >
          <defs>
            <pattern id="clinicalGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="0.6"
              />
            </pattern>
            <marker
              id="radiationArrow"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
            </marker>
          </defs>

          {/* Subtle Coordinate Grid Background */}
          <rect x="0" y="0" width="500" height="540" fill="url(#clinicalGrid)" rx="8" />

          {/* Torso & Neck Anatomical Outline */}
          <g stroke="#94A3B8" strokeWidth="1.8" fill="#FFFFFF">
            <path
              d="M 195 20
                 L 195 95
                 C 195 125, 140 138, 75 155
                 C 42 164, 32 195, 38 250
                 L 56 410
                 L 92 515
                 L 408 515
                 L 444 410
                 L 462 250
                 C 468 195, 458 164, 425 155
                 C 360 138, 305 125, 305 95
                 L 305 20 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="2"
            />
          </g>

          {/* Carotid Arteries in Neck */}
          <g opacity="0.55">
            <path
              d="M 228 165 C 222 130, 214 95, 212 40"
              fill="none"
              stroke="#EF4444"
              strokeWidth="3.5"
              strokeDasharray="4 2"
            />
            <path
              d="M 272 165 C 278 130, 286 95, 288 40"
              fill="none"
              stroke="#EF4444"
              strokeWidth="3.5"
              strokeDasharray="4 2"
            />
          </g>

          {/* Cardiac Silhouette Layer (Optional) */}
          {showCardiacSilhouette && (
            <g className="transition-opacity duration-200">
              <path
                d="M 225 180
                   C 215 198, 212 225, 218 245
                   C 195 268, 192 315, 208 352
                   C 225 372, 295 385, 355 368
                   C 372 362, 368 325, 342 280
                   C 325 250, 310 215, 290 190
                   C 272 172, 240 170, 225 180 Z"
                fill="#FFE4E6"
                fillOpacity="0.65"
                stroke="#E11D48"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <path
                d="M 250 245 C 232 210, 238 165, 265 158 C 285 154, 294 175, 290 210"
                fill="none"
                stroke="#DC2626"
                strokeWidth="2"
                strokeOpacity="0.5"
              />
              <text
                x="315"
                y="328"
                className="text-[10px] font-mono-tabular fill-rose-700 font-medium"
              >
                VG / Apex
              </text>
              <text
                x="228"
                y="322"
                className="text-[10px] font-mono-tabular fill-rose-700 font-medium"
              >
                VD
              </text>
            </g>
          )}

          {/* Ribcage (Gril Costal) & Sternum */}
          <g stroke="#CBD5E1" strokeWidth="1.5" fill="none">
            {/* Clavicules */}
            <path
              d="M 236 146 C 185 142, 130 128, 82 142"
              stroke="#94A3B8"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M 264 146 C 315 142, 370 128, 418 142"
              stroke="#94A3B8"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Sternum: Manubrium, Angle de Louis, Body, Xiphoid */}
            <polygon
              points="232,142 268,142 262,192 238,192"
              fill="#F1F5F9"
              stroke="#94A3B8"
              strokeWidth="1.8"
            />
            <line x1="234" y1="192" x2="266" y2="192" stroke="#475569" strokeWidth="2.5" />
            <polygon
              points="238,192 262,192 258,328 242,328"
              fill="#F1F5F9"
              stroke="#94A3B8"
              strokeWidth="1.8"
            />
            <polygon
              points="242,328 258,328 250,358"
              fill="#E2E8F0"
              stroke="#94A3B8"
              strokeWidth="1.6"
            />

            {/* Ribs 1 to 6 */}
            <path d="M 235 166 C 180 164, 135 172, 102 186" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" />
            <path d="M 265 166 C 320 164, 365 172, 398 186" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" />

            <path d="M 237 196 C 175 194, 125 204, 90 222" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M 263 196 C 325 194, 375 204, 410 222" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />

            <path d="M 238 244 C 172 244, 118 256, 84 276" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M 262 244 C 328 244, 382 256, 416 276" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />

            <path d="M 239 294 C 170 296, 115 312, 82 332" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M 261 294 C 330 296, 385 312, 418 332" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />

            <path d="M 241 324 C 172 336, 115 356, 84 378" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M 259 324 C 328 336, 385 356, 416 378" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />

            <path d="M 244 345 C 180 375, 122 398, 92 420" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" />
            <path d="M 256 345 C 320 375, 378 398, 408 420" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" />
          </g>

          {/* Anatomical Landmarks Overlay */}
          {showAnatomicalLandmarks && (
            <g className="transition-opacity duration-200">
              <line
                x1="348"
                y1="136"
                x2="348"
                y2="450"
                stroke="#0284C7"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <text
                x="352"
                y="444"
                className="text-[9.5px] font-mono-tabular fill-sky-700 font-medium"
              >
                Ligne médio-claviculaire G
              </text>

              <text
                x="250"
                y="186"
                textAnchor="middle"
                className="text-[9px] font-mono-tabular fill-slate-700 font-semibold"
              >
                Angle de Louis (2e côte)
              </text>

              <g className="text-[9.5px] font-mono-tabular fill-slate-500 font-medium">
                <text x="148" y="220" textAnchor="middle">2e EIC D</text>
                <text x="342" y="220" textAnchor="middle">2e EIC G</text>
                <text x="345" y="272" textAnchor="middle">3e EIC G</text>
                <text x="335" y="318" textAnchor="middle">4e EIC G</text>
                <text x="315" y="366" textAnchor="middle">5e EIC G</text>
              </g>
            </g>
          )}

          {/* Pathological Radiation Vectors (Displayed when Revealed) */}
          {isRevealed && primaryZoneObj && (
            <g>
              {radiationTargetObj && (
                <line
                  x1={primaryZoneObj.cx}
                  y1={primaryZoneObj.cy}
                  x2={radiationTargetObj.cx}
                  y2={radiationTargetObj.cy}
                  stroke="#D97706"
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                  markerEnd="url(#radiationArrow)"
                />
              )}
              {pathology.radiationZone === 'sous_claviculaire_dos' && (
                <g stroke="#D97706" strokeWidth="3" strokeDasharray="5 3" markerEnd="url(#radiationArrow)">
                  <line
                    x1={primaryZoneObj.cx}
                    y1={primaryZoneObj.cy}
                    x2={primaryZoneObj.cx + 52}
                    y2={primaryZoneObj.cy - 54}
                  />
                  <line
                    x1={primaryZoneObj.cx}
                    y1={primaryZoneObj.cy}
                    x2={primaryZoneObj.cx + 22}
                    y2={primaryZoneObj.cy - 62}
                  />
                </g>
              )}
              {pathology.radiationZone === 'rayon_roue' && (
                <g stroke="#D97706" strokeWidth="2.4" strokeDasharray="4 3" markerEnd="url(#radiationArrow)">
                  <line x1={primaryZoneObj.cx} y1={primaryZoneObj.cy} x2={primaryZoneObj.cx - 58} y2={primaryZoneObj.cy - 36} />
                  <line x1={primaryZoneObj.cx} y1={primaryZoneObj.cy} x2={primaryZoneObj.cx + 58} y2={primaryZoneObj.cy - 36} />
                  <line x1={primaryZoneObj.cx} y1={primaryZoneObj.cy} x2={primaryZoneObj.cx - 64} y2={primaryZoneObj.cy + 28} />
                  <line x1={primaryZoneObj.cx} y1={primaryZoneObj.cy} x2={primaryZoneObj.cx + 64} y2={primaryZoneObj.cy + 28} />
                  <line x1={primaryZoneObj.cx} y1={primaryZoneObj.cy} x2={primaryZoneObj.cx} y2={primaryZoneObj.cy - 62} />
                </g>
              )}
              {/* Visual Radiation Banner on Bottom of SVG when Revealed */}
              <g>
                <rect
                  x="48"
                  y="468"
                  width="404"
                  height="34"
                  rx="6"
                  fill="#FFFBEB"
                  stroke="#D97706"
                  strokeWidth="1.2"
                />
                <text
                  x="250"
                  y="489"
                  textAnchor="middle"
                  className="text-[11px] font-semibold fill-amber-900"
                >
                  ➔ Irradiation : {expectedRadiationObj?.shortLabel}
                </text>
              </g>
            </g>
          )}

          {/* Interactive Auscultation Foci Nodes */}
          {AUSCULTATION_ZONES.map((zone: AuscultationZone) => {
            const isSelected = selectedZone === zone.id;
            const isListeningHere = listeningZone === zone.id;
            const isExpectedPrimary = isZoneCorrect(zone.id);
            const isRadiationTargetNode =
              isRevealed && pathology.radiationVectorTarget === zone.id;

            let fillColor = '#FFFFFF';
            let strokeColor = zone.isPrimaryFoyer ? '#0284C7' : '#64748B';
            let textColor = '#0F172A';

            if (isRevealed) {
              if (isExpectedPrimary) {
                fillColor = '#059669';
                strokeColor = '#047857';
                textColor = '#FFFFFF';
              } else if (isSelected && !isExpectedPrimary) {
                fillColor = '#DC2626';
                strokeColor = '#B91C1C';
                textColor = '#FFFFFF';
              } else if (isRadiationTargetNode) {
                fillColor = '#FEF3C7';
                strokeColor = '#D97706';
                textColor = '#92400E';
              }
            } else if (isSelected) {
              fillColor = '#0284C7';
              strokeColor = '#0369A1';
              textColor = '#FFFFFF';
            }

            return (
              <g
                key={zone.id}
                onClick={() => onSelectZone(zone.id)}
                className="cursor-pointer group"
                role="button"
                tabIndex={0}
                aria-label={`${zone.name} (${zone.intercostalSpace})`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectZone(zone.id);
                  }
                }}
              >
                {isListeningHere && isPlaying && (
                  <circle
                    cx={zone.cx}
                    cy={zone.cy}
                    r="24"
                    fill="none"
                    stroke={isRevealed && isExpectedPrimary ? '#059669' : '#0284C7'}
                    strokeWidth="2.5"
                    className="animate-pulse-ring"
                    style={{ transformOrigin: `${zone.cx}px ${zone.cy}px` }}
                  />
                )}

                <circle
                  cx={zone.cx}
                  cy={zone.cy}
                  r="20"
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={
                    isSelected || (isRevealed && (isExpectedPrimary || isRadiationTargetNode))
                      ? '3'
                      : '2'
                  }
                  strokeDasharray={zone.isPrimaryFoyer ? undefined : '4 2'}
                  className="transition-transform duration-150 group-hover:scale-110"
                  style={{ transformOrigin: `${zone.cx}px ${zone.cy}px` }}
                />

                <circle
                  cx={zone.cx}
                  cy={zone.cy}
                  r="13"
                  fill="none"
                  stroke={
                    isSelected || (isRevealed && (isExpectedPrimary || isSelected))
                      ? 'rgba(255,255,255,0.4)'
                      : '#E2E8F0'
                  }
                  strokeWidth="1.2"
                />

                <text
                  x={zone.cx}
                  y={zone.cy + 4}
                  textAnchor="middle"
                  fill={textColor}
                  className="text-[11px] font-mono-tabular font-semibold pointer-events-none"
                >
                  {zone.id === 'aortique' && 'Ao'}
                  {zone.id === 'pulmonaire' && 'Pu'}
                  {zone.id === 'erb' && 'Erb'}
                  {zone.id === 'tricuspide' && 'Tr'}
                  {zone.id === 'mitral' && 'Mi'}
                  {zone.id === 'carotides' && 'Car'}
                  {zone.id === 'aisselle' && 'Ax'}
                </text>

                {!hideLabelsForExam && (
                  <g className="pointer-events-none">
                    <rect
                      x={zone.cx < 245 ? zone.cx - 126 : zone.cx + 24}
                      y={zone.cy - 11}
                      width="102"
                      height="22"
                      rx="4"
                      fill="#FFFFFF"
                      fillOpacity="0.92"
                      stroke={
                        isSelected
                          ? '#0284C7'
                          : isRadiationTargetNode
                          ? '#D97706'
                          : '#CBD5E1'
                      }
                      strokeWidth="1"
                    />
                    <text
                      x={zone.cx < 245 ? zone.cx - 75 : zone.cx + 75}
                      y={zone.cy + 3}
                      textAnchor="middle"
                      className="text-[10px] font-medium fill-slate-800"
                    >
                      {zone.id === 'aortique' && 'Aortique (2e D)'}
                      {zone.id === 'pulmonaire' && 'Pulmonaire (2e G)'}
                      {zone.id === 'erb' && 'Erb (3e EIC G)'}
                      {zone.id === 'tricuspide' && 'Tricuspide (Xiph)'}
                      {zone.id === 'mitral' && 'Mitral (5e EIC G)'}
                      {zone.id === 'carotides' && 'Carotides (Cou)'}
                      {zone.id === 'aisselle' && 'Aisselle Gauche'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Interactive Selection & Correction Status Bar */}
      <div className="px-4 py-3 border-t border-slate-200 bg-white flex flex-col gap-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="text-slate-500">Foyer sélectionné :</span>
            {selectedZone ? (
              <span className="font-semibold text-slate-900">
                {AUSCULTATION_ZONES.find((z) => z.id === selectedZone)?.name}{' '}
                <span className="font-mono-tabular text-slate-500 font-normal">
                  ({AUSCULTATION_ZONES.find((z) => z.id === selectedZone)?.intercostalSpace})
                </span>
              </span>
            ) : (
              <span className="text-amber-700 font-medium">
                ▲ Cliquez sur un foyer du thorax
              </span>
            )}
          </div>

          {isRevealed && selectedZone && (
            <div className="flex items-center gap-1.5 font-medium">
              {isZoneCorrect(selectedZone) ? (
                <span className="text-emerald-700 flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  ● FOYER EXACT ({primaryZoneObj?.intercostalSpace})
                </span>
              ) : (
                <span className="text-rose-700 flex items-center gap-1">
                  <X className="w-4 h-4" />
                  ✖ ATTENDU : {primaryZoneObj?.name}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Radiation Correction Row on Thorax Card */}
        {isRevealed && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Navigation className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="text-slate-500">Correction Irradiation :</span>
              <span className="font-semibold text-slate-900">
                {expectedRadiationObj?.shortLabel}
              </span>
            </div>

            {selectedRadiation && (
              <div className="font-medium">
                {isRadiationCorrect ? (
                  <span className="text-emerald-700 flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    ● IRRADIATION EXACTE
                  </span>
                ) : (
                  <span className="text-rose-700 flex items-center gap-1">
                    <X className="w-4 h-4" />
                    ✖ IRRADIATION INCORRECTE
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
