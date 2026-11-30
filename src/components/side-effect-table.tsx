import { SideEffectFreq } from '@prisma/client';
import { sideEffectFreqLabel } from '@/lib/utils';

interface SideEffect {
  name: string;
  description: string;
  frequency: SideEffectFreq;
  severity?: string | null;
  management?: string | null;
  sortOrder: number;
}

interface SideEffectTableProps {
  sideEffects: SideEffect[];
}

const freqOrder: Record<SideEffectFreq, number> = {
  VERY_COMMON: 0,
  COMMON: 1,
  UNCOMMON: 2,
  RARE: 3,
  VARIABLE: 4,
};

export default function SideEffectTable({ sideEffects }: SideEffectTableProps) {
  const sorted = [...sideEffects].sort(
    (a, b) => freqOrder[a.frequency] - freqOrder[b.frequency]
  );

  return (
    <div className="my-4">
      {/* Fargen viser alvorlighet, ikke hvor vanlig bivirkningen er.
          Rødt brukes bare der teksten sier at den kan være alvorlig. */}
      <p className="text-xs text-gray-500 mb-3">
        Hvor vanlig: svært vanlig = flere enn 1 av 10 · vanlig = 1 til 10 av 100 ·
        mindre vanlig = 1 til 10 av 1000 · sjelden = færre enn 1 av 1000
      </p>

      <div className="space-y-3">
        {sorted.map((se, i) => {
          const serious = /alvorlig/i.test(se.severity ?? '');
          return (
            <div
              key={i}
              className={`print-keep border rounded-lg p-3 bg-white ${serious ? 'border-red-300 border-l-4 border-l-red-600' : 'border-gray-200'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-base text-gray-900">{se.name}</span>
                    {se.severity && (
                      <span className={`text-xs px-1.5 py-0.5 rounded border ${serious ? 'border-red-300 text-red-800 bg-red-50' : 'border-gray-300 text-gray-700'}`}>
                        {se.severity}
                      </span>
                    )}
                  </div>
                  <p className="text-sm mt-1 text-gray-800">{se.description}</p>
                  {se.management && (
                    <p className="text-sm mt-1.5 text-gray-800">
                      <span className="font-medium">Håndtering: </span>{se.management}
                    </p>
                  )}
                </div>
                <span className="text-xs whitespace-nowrap text-gray-600 border border-gray-300 rounded-full px-2 py-0.5 shrink-0">
                  {sideEffectFreqLabel(se.frequency).split(' (')[0]}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
