export interface PasswordGeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
}

export type StrengthLevel = 'weak' | 'fair' | 'good' | 'strong' | 'very-strong';

export interface PasswordStrengthReport {
  score: number;
  level: StrengthLevel;
  label: string;
  entropyBits: number;
  crackTimeLabel: string;
  feedback: string[];
}
