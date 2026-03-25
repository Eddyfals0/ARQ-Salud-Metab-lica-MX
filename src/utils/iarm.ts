import { TerritorialProfile, ZoneData, RiskLevel } from '../types';

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

const normalizeDensityRisk = (density: number): number => {
  const minDensity = 7000;
  const maxDensity = 18000;
  return clamp01((density - minDensity) / (maxDensity - minDensity));
};

export function calculateIARM(zone: ZoneData): TerritorialProfile {
  const sedentarismRisk = clamp01(1 - zone.walkabilityIndex);
  const lowGreenRisk = clamp01(1 - zone.greenAccessIndex);
  const highDensityRisk = normalizeDensityRisk(zone.populationDensity);
  const lowEquipmentRisk = clamp01(1 - zone.sportsEquipmentIndex);

  const iarmScore = (sedentarismRisk + lowGreenRisk + highDensityRisk + lowEquipmentRisk) / 4;

  let riskLevel: RiskLevel = 'Bajo';
  if (iarmScore >= 0.67) {
    riskLevel = 'Alto';
  } else if (iarmScore >= 0.34) {
    riskLevel = 'Medio';
  }

  return {
    sedentarismRisk,
    lowGreenRisk,
    highDensityRisk,
    lowEquipmentRisk,
    iarmScore,
    riskLevel,
  };
}

export function iarmExplanation(profile: TerritorialProfile): string {
  return `IARM = (Sedentarismo territorial + Baja area verde + Alta densidad + Bajo equipamiento activo) / 4. Resultado actual: ${Math.round(profile.iarmScore * 100)} puntos de 100.`;
}
