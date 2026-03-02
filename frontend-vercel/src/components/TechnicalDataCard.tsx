import React from 'react';

interface TechnicalDataCardProps {
  technicalData?: Record<string, unknown>;
}

const displayKeys: Record<string, string> = {
  dosis_sugerida: 'Dosis Sugerida',
  vida_media: 'Vida Media',
  ratio_anabolico: 'Ratio Anabólico',
  biodisponibilidad: 'Biodisponibilidad',
  semivida: 'Semivida',
  via_administracion: 'Vía de Administración',
  efectos_secundarios: 'Efectos Secundarios',
  contraindicaciones: 'Contraindicaciones',
  clasificacion: 'Clasificación',
  mecanismo_accion: 'Mecanismo de Acción',
};

const isMonoKey = (key: string) => key.startsWith('dosis') || key.includes('media') || key.includes('ratio') || key.includes('biodisponibilidad') || key.includes('semivida');

const TechnicalDataCard: React.FC<TechnicalDataCardProps> = ({ technicalData }) => {
  if (!technicalData || Object.keys(technicalData).length === 0) return null;

  const filteredEntries = Object.entries(technicalData).filter(
    ([key, value]) => value !== undefined && value !== null && value !== '' && Object.prototype.hasOwnProperty.call(displayKeys, key)
  );

  if (filteredEntries.length === 0) return null;

  return (
    <div className="mt-5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center bg-[#79f2ec]/10 border border-[#79f2ec]/15 flex-shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-3.5 w-3.5 text-[#79f2ec]"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400">Ficha Técnica</span>
      </div>

      {/* Data grid */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEntries.map(([key, value]) => (
          <div key={key} className="flex flex-col gap-0.5">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-600">
              {displayKeys[key]}
            </span>
            <span className={`text-sm font-semibold ${isMonoKey(key) ? 'font-mono text-[#79f2ec]' : 'text-zinc-100'}`}>
              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechnicalDataCard;
