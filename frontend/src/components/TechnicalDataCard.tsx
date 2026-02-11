import React from 'react';

interface TechnicalDataCardProps {
  technicalData?: Record<string, any>;
}

const TechnicalDataCard: React.FC<TechnicalDataCardProps> = ({ technicalData }) => {
  if (!technicalData || Object.keys(technicalData).length === 0) {
    return null;
  }

  // Define which keys to display and their human-readable labels
  const displayKeys: { [key: string]: string } = {
    dosis_sugerida: 'Dosis Sugerida',
    vida_media: 'Vida Media',
    ratio_anabolico: 'Ratio Anabólico',
    biodisponibilidad: 'Biodisponibilidad',
    semivida: 'Semivida',
    via_administracion: 'Vía de Administración',
    efectos_secundarios: 'Efectos Secundarios',
    contraindicaciones: 'Contraindicaciones',
    clasificacion: 'Clasificación',
    mecanismo_accion: 'Mecanismo de Acción'
  };

  // Filter to only show keys that have values and are in our display list
  const filteredEntries = Object.entries(technicalData).filter(([key, value]) => {
    return value !== undefined && value !== null && value !== '' && displayKeys.hasOwnProperty(key);
  });

  if (filteredEntries.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 p-5 bg-gradient-to-br from-slate-900 to-black border border-slate-800 rounded-xl shadow-lg">
      <h3 className="text-sm font-semibold text-emerald-400 mb-4 flex items-center">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-4 w-4 mr-2" 
          viewBox="0 0 20 20" 
          fill="currentColor"
        >
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        Ficha Técnica de Laboratorio
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEntries.map(([key, value]) => (
          <div key={key} className="flex flex-col">
            <span className="text-xs text-slate-400 uppercase tracking-wide">
              {displayKeys[key]}
            </span>
            <span className={`font-bold ${key.startsWith('dosis') || key.includes('media') ? 'font-mono text-emerald-300' : 'text-slate-100'}`}>
              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechnicalDataCard;