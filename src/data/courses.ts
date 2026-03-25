import { Course } from '../types';

export const courses: Course[] = [
  {
    id: 'ri-basics',
    title: 'Que es la resistencia a la insulina',
    durationMin: 4,
    summary: 'Entiende por que la RI puede aparecer antes de la diabetes tipo 2 y como identificar senales tempranas.',
    keyPoints: [
      'La RI ocurre cuando las celulas responden peor a la insulina.',
      'Puede mejorar con actividad fisica, descanso y alimentacion adecuada.',
      'No es un diagnostico medico por si sola, requiere valoracion profesional.',
    ],
    quiz: {
      question: 'Cual afirmacion es correcta sobre RI?',
      options: [
        'La RI solo se relaciona con genetica y no con habitos.',
        'La RI puede mejorar con cambios de estilo de vida.',
        'La RI equivale automaticamente a diabetes tipo 2.',
      ],
      correctIndex: 1,
      feedback: 'La evidencia muestra que actividad, sueno y nutricion mejoran sensibilidad a la insulina.',
    },
  },
  {
    id: 'built-env',
    title: 'Entorno construido y metabolismo',
    durationMin: 3,
    summary: 'Explora como la caminabilidad, acceso a verde y equipamiento activo influyen en la salud metabolica.',
    keyPoints: [
      'Menos espacios caminables favorecen sedentarismo.',
      'Verde urbano y luz natural apoyan bienestar y descanso.',
      'Entorno alimentario cercano impacta decisiones cotidianas.',
    ],
    quiz: {
      question: 'Que factor urbano puede reducir sedentarismo?',
      options: [
        'Mayor acceso a rutas caminables seguras.',
        'Eliminar espacios publicos de actividad.',
        'Reducir iluminacion natural en casa.',
      ],
      correctIndex: 0,
      feedback: 'Rutas caminables y seguras aumentan movimiento diario.',
    },
  },
  {
    id: 'habits-10min',
    title: 'Habitos base en 10 minutos',
    durationMin: 3,
    summary: 'Un plan corto para iniciar: movimiento diario, pausas activas, sueno y decisiones alimentarias simples.',
    keyPoints: [
      'Meta inicial: acumular pasos diarios realistas.',
      'Pausas activas cada 60 minutos de estudio/trabajo.',
      'Rutina de sueno y ventilacion nocturna estable.',
    ],
    quiz: {
      question: 'Cual es una accion inicial realista?',
      options: [
        'Caminar un poco mas cada dia y sostenerlo.',
        'Solo entrenar intenso una vez al mes.',
        'Dormir menos para tener mas tiempo.',
      ],
      correctIndex: 0,
      feedback: 'La consistencia diaria tiene mayor impacto que acciones extremas esporadicas.',
    },
  },
];
