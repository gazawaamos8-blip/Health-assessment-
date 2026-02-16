export type Language = 'fr' | 'en' | 'zh';

export enum AppState {
  IDLE = 'IDLE',
  MODE_SELECTION = 'MODE_SELECTION',
  BODY_PART_SELECTION = 'BODY_PART_SELECTION',
  SAMPLE_SELECTION = 'SAMPLE_SELECTION', // Nouveau état
  CAMERA = 'CAMERA',
  SCANNING = 'SCANNING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR',
  HISTORY = 'HISTORY'
}

export type ScanMode = 'general' | 'symptom' | 'lab'; // Ajout 'lab'

export type BodyPart = 'head' | 'eyes' | 'skin' | 'throat' | 'chest' | 'stomach' | 'arms' | 'legs' | 'full_body';

export type SampleType = 'blood' | 'urine' | 'stool' | 'saliva'; // Nouveaux types

export interface HealthMetrics {
  estimatedAge: number;
  gender: string;
  heightCm: number;
  weightKg: number;
  bmi: number;
  bodyType: string;
  healthScore: number;
  heartRateEstimate: string;
  stressLevel: string;
  skinHealth: string;
  vitality: string;
  posture: string;
  summary: string;
  timestamp?: number;
}

export interface Medication {
  name: string;
  type: string;
  dosage: string;
  frequency: string;
  duration: string;
  description: string;
  visualColor: string;
}

export interface TraditionalRemedy {
  name: string;
  ingredients: string[];
  preparation: string;
  usage: string;
}

export interface MedicalAnalysis {
  conditionName: string;
  severity: 'Low' | 'Moderate' | 'High';
  confidence: number;
  description: string;
  symptoms: string[];
  suggestedMedications: Medication[];
  traditionalRemedies: TraditionalRemedy[];
  extensiveAdvice: string[];
  similarConditions: string[];
  disclaimer: string;
  timestamp?: number;
}

export type AnalysisResult = {
  type: 'general';
  data: HealthMetrics;
} | {
  type: 'symptom';
  data: MedicalAnalysis;
};