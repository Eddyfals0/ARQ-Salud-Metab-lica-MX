export type RiskLevel = 'Bajo' | 'Medio' | 'Alto';

export type ZoneData = {
  id: string;
  name: string;
  state: string;
  municipality: string;
  latitude: number;
  longitude: number;
  populationDensity: number;
  greenAccessIndex: number;
  sportsEquipmentIndex: number;
  marginalizationIndex: number;
  walkabilityIndex: number;
  riskyFoodEnvironmentIndex: number;
  updatedAt: string;
  sources: string[];
};

export type TerritorialProfile = {
  sedentarismRisk: number;
  lowGreenRisk: number;
  highDensityRisk: number;
  lowEquipmentRisk: number;
  iarmScore: number;
  riskLevel: RiskLevel;
};

export type Recommendation = {
  id: string;
  title: string;
  objective: string;
  steps: string[];
  effort: 'Bajo' | 'Medio' | 'Alto';
  expectedImpact: string;
  safety: string;
};

export type CourseQuiz = {
  question: string;
  options: string[];
  correctIndex: number;
  feedback: string;
};

export type Course = {
  id: string;
  title: string;
  durationMin: number;
  summary: string;
  keyPoints: string[];
  quiz: CourseQuiz;
};

export type WeeklyChallenge = {
  id: string;
  title: string;
  description: string;
  points: number;
};
