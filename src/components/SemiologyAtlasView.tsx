import React, { useState } from 'react';
import {
  AUSCULTATION_ZONES,
  CARDIAC_PATHOLOGIES,
  CardiacPathology,
  MurmurCategory
} from '../data/cardiacPathologies';
import { Volume2, ArrowLeftRight } from 'lucide-react';

interface SemiologyAtlasViewProps {
  activePathology: CardiacPathology;
  onSelectPathology: (pathology: CardiacPathology) => void;
  isPlaying: boolean;
  onPlayPathology: (pathology: CardiacPathology) => void;
}

const FILTER_TABS: ('Tous' | MurmurCategory)[] = [
  'Tous',
  'Bruits & Galops',
  'Systolique',
  'Diastolique',
  'Continu',
  'Péricardique',
  'Physiologique'
];

export const SemiologyAtlasView: React.FC<SemiologyAtlasViewProps> = ({
  activePathology,
  onSelectPathology,
  isPlaying,
  onPlayPathology
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'Tous' | MurmurCategory>('Tous');
  const [comparePathologyId, setComparePathologyId] = useState<string>('galop_b4');

  const filteredList =
    categoryFilter === 'Tous'
      ? CARDIAC_PATHOLOGIES
      : CARDIAC_PATHOLOGIES.filter((p) => p.category === categoryFilter);

  const comparePathology =
    CARDIAC_PATHOLOGIES.find((p) => p.id === comparePathologyId) ||
    CARDIAC_PATHOLOGIES.find((p) => p.id !== activePathology.id) ||
    CARDIAC_PATHOLOGIES[0];

  return (
    <div className="flex flex-col gap-5">
      {/* Category Filter Bar + Differential Comparison Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setCategoryFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                categoryFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Differential Auscultation Quick Switcher */}
        <div className="flex items-center gap-2 text-xs">
          <ArrowLeftRight className="w-4 h-4 text-sky-600 shrink-0" />
          <span className="text-slate-600 font-medium">Diagnostic différentiel avec :</span>
          <select
            value={comparePathologyId}
            onChange={(e) => setComparePathologyId(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:border-sky-600"
          >
            {CARDIAC_PATHOLOGIES.filter((p) => p.id !== activePathology.id).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onPlayPathology(comparePathology)}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            Basculer l’écoute ({comparePathology.shortName})
          </button>
        </div>
      </div>

      {/* Directory Grid of Pathologies */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredList.map((item) => {
          const isSelected = item.id === activePathology.id;
          const primaryZone = AUSCULTATION_ZONES.find((z) => z.id === item.primaryFocus);

          return (
            <div
              key={item.id}
              onClick={() => onSelectPathology(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectPathology(item);
                }
              }}
              className={`p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-sky-50/70 border-sky-600 ring-1 ring-sky-600'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-medium text-sky-700">
                    {item.soundDomain === 'galop'
                      ? 'Galop Cardiaque'
                      : item.soundDomain === 'anomalie_b1_b2'
                      ? 'Bruits B1/B2'
                      : item.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{primaryZone?.intercostalSpace}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">{item.name}</h3>
                <p className="text-xs text-slate-600 line-clamp-2">
                  {item.timing} — {item.timbre}
                </p>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono-tabular text-slate-500 truncate">
                  Foyer : {primaryZone?.shortLabel}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayPathology(item);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected && isPlaying
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {isSelected && isPlaying ? 'En écoute' : 'Écouter'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Side-by-Side Differential Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Tableau Comparatif Sémiologique : {activePathology.shortName} vs{' '}
            {comparePathology.shortName}
          </h3>
          <span className="text-xs text-slate-500">
            Écoutez et comparez les bruits B1/B2, les galops et les souffles en un clic
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/40 text-slate-500">
                <th className="py-2.5 px-4 font-medium w-1/4">Critère sémiologique</th>
                <th className="py-2.5 px-4 font-semibold text-sky-900 w-3/8">
                  <div className="flex items-center justify-between gap-2">
                    <span>{activePathology.name} [Sélectionné]</span>
                    <button
                      type="button"
                      onClick={() => onPlayPathology(activePathology)}
                      className="px-2 py-0.5 bg-sky-600 text-white rounded text-[11px] font-medium whitespace-nowrap cursor-pointer"
                    >
                      Écouter {activePathology.shortName}
                    </button>
                  </div>
                </th>
                <th className="py-2.5 px-4 font-semibold text-slate-800 w-3/8 border-l border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span>{comparePathology.name}</span>
                    <button
                      type="button"
                      onClick={() => onPlayPathology(comparePathology)}
                      className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded text-[11px] font-medium whitespace-nowrap cursor-pointer"
                    >
                      Écouter {comparePathology.shortName}
                    </button>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-500">Domaine & Catégorie</td>
                <td className="py-2.5 px-4 font-semibold text-slate-900">
                  {activePathology.soundDomain === 'galop'
                    ? 'Galop Cardiaque (B3 / B4)'
                    : activePathology.soundDomain === 'anomalie_b1_b2'
                    ? 'Anomalie de B1/B2'
                    : `Souffle ${activePathology.category}`}
                </td>
                <td className="py-2.5 px-4 text-slate-700 border-l border-slate-200">
                  {comparePathology.soundDomain === 'galop'
                    ? 'Galop Cardiaque (B3 / B4)'
                    : comparePathology.soundDomain === 'anomalie_b1_b2'
                    ? 'Anomalie de B1/B2'
                    : `Souffle ${comparePathology.category}`}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-500">Foyer maximal (EIC)</td>
                <td className="py-2.5 px-4 font-semibold text-slate-900">
                  {activePathology.anatomicalLocationText}
                </td>
                <td className="py-2.5 px-4 text-slate-700 border-l border-slate-200">
                  {comparePathology.anatomicalLocationText}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-500">
                  Bruits fondamentaux (B1, B2)
                </td>
                <td className="py-2.5 px-4 text-slate-900">
                  B1 : {activePathology.b1Character} · B2 : {activePathology.b2Character}
                </td>
                <td className="py-2.5 px-4 text-slate-700 border-l border-slate-200">
                  B1 : {comparePathology.b1Character} · B2 : {comparePathology.b2Character}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-500">
                  Galop & Bruits surajoutés
                </td>
                <td className="py-2.5 px-4 text-slate-900">
                  {activePathology.extraSoundType !== 'none'
                    ? activePathology.extraSoundType
                    : 'Aucun'}
                </td>
                <td className="py-2.5 px-4 text-slate-700 border-l border-slate-200">
                  {comparePathology.extraSoundType !== 'none'
                    ? comparePathology.extraSoundType
                    : 'Aucun'}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-500">Cadence & Timbre</td>
                <td className="py-2.5 px-4 text-slate-900">
                  {activePathology.cadenceDescription || activePathology.timing} —{' '}
                  {activePathology.timbre}
                </td>
                <td className="py-2.5 px-4 text-slate-700 border-l border-slate-200">
                  {comparePathology.cadenceDescription || comparePathology.timing} —{' '}
                  {comparePathology.timbre}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-500">Irradiation</td>
                <td className="py-2.5 px-4 text-slate-900">
                  {activePathology.radiationDescription}
                </td>
                <td className="py-2.5 px-4 text-slate-700 border-l border-slate-200">
                  {comparePathology.radiationDescription}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-500">Manœuvre dynamique</td>
                <td className="py-2.5 px-4 text-slate-900">
                  {activePathology.maneuverEffect.description}
                </td>
                <td className="py-2.5 px-4 text-slate-700 border-l border-slate-200">
                  {comparePathology.maneuverEffect.description}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
