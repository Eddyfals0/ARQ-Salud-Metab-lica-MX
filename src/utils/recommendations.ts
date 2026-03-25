import { Recommendation, RiskLevel } from '../types';

const baseRecommendations: Recommendation[] = [
  {
    id: 'walk-route',
    title: 'Ruta peatonal diaria',
    objective: 'Aumentar movimiento cotidiano en zona cercana y segura.',
    steps: [
      'Define un circuito de 12-20 minutos cerca de casa.',
      'Realiza la ruta al menos 5 dias por semana.',
      'Registra tiempo o pasos para medir consistencia.',
    ],
    effort: 'Bajo',
    expectedImpact: 'Mejora progresiva de actividad fisica diaria.',
    safety: 'Usa horarios con luz diurna y cruces seguros.',
  },
  {
    id: 'light-ventilation',
    title: 'Ventilacion y luz natural',
    objective: 'Mejorar calidad del descanso y confort termico.',
    steps: [
      'Ventila la vivienda 10-15 minutos por la manana.',
      'Aprovecha luz natural en espacio de trabajo/estudio.',
      'Reduce luz intensa artificial en la noche.',
    ],
    effort: 'Bajo',
    expectedImpact: 'Rutina mas estable de energia y sueno.',
    safety: 'Evita corrientes fuertes si hay alergias respiratorias.',
  },
  {
    id: 'active-space',
    title: 'Espacio activo en casa',
    objective: 'Disminuir tiempo sedentario durante trabajo o estudio.',
    steps: [
      'Reorganiza muebles para facilitar pausas de movimiento.',
      'Haz pausas activas de 3 minutos cada hora.',
      'Ubica escaleras o pasillos como recordatorio visual.',
    ],
    effort: 'Medio',
    expectedImpact: 'Reduccion del tiempo sentado acumulado.',
    safety: 'Realiza movimientos sin dolor y segun condicion personal.',
  },
  {
    id: 'microgarden',
    title: 'Microhuerto urbano',
    objective: 'Promover contacto con verde y alimentacion consciente.',
    steps: [
      'Inicia con hierbas de bajo mantenimiento.',
      'Ubica macetas en zona con luz natural suficiente.',
      'Integra cuidado del huerto 3 veces por semana.',
    ],
    effort: 'Medio',
    expectedImpact: 'Mayor vinculacion con entorno saludable y habitos.',
    safety: 'Usa sustratos limpios y riego moderado para evitar hongos.',
  },
];

export function recommendationsByRisk(level: RiskLevel): Recommendation[] {
  if (level === 'Alto') {
    return baseRecommendations;
  }

  if (level === 'Medio') {
    return baseRecommendations.slice(0, 3);
  }

  return baseRecommendations.slice(0, 2);
}
