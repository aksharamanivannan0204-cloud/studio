'use server';

import { suggestFixedDepositOptions } from '@/ai/flows/fixed-deposit-suggestions';
import { z } from 'zod';

const CalculationSchema = z.object({
  amount: z.coerce.number().positive('Principal amount must be positive.'),
  interestRate: z.coerce.number().positive('Interest rate must be positive.'),
  timePeriod: z.coerce.number().positive('Time period must be positive.'),
  compoundingFrequency: z.coerce.number(),
});

export type CalculationResult = {
  maturityAmount: number;
  totalInterest: number;
};

export type SuggestionResult = {
  aiSuggestion: string;
};

export async function calculateAndSuggest(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const parseResult = CalculationSchema.safeParse(rawData);

  if (!parseResult.success) {
    return { error: 'Invalid input.', details: parseResult.error.flatten() };
  }

  const { amount, interestRate, timePeriod, compoundingFrequency } = parseResult.data;

  // 1. Calculate Maturity
  const rateDecimal = interestRate / 100;
  const maturityAmount = amount * Math.pow(1 + rateDecimal / compoundingFrequency, compoundingFrequency * timePeriod);
  const totalInterest = maturityAmount - amount;

  const calculation: CalculationResult = {
    maturityAmount: parseFloat(maturityAmount.toFixed(2)),
    totalInterest: parseFloat(totalInterest.toFixed(2)),
  };

  // 2. Get AI Suggestion
  try {
    const suggestionOutput = await suggestFixedDepositOptions({
      amount,
      interestRate,
      timePeriod,
    });
    const suggestion: SuggestionResult = {
      aiSuggestion: suggestionOutput.suggestions,
    };
    return { calculation, suggestion };
  } catch (e) {
    console.error(e);
    // Return calculation even if AI fails
    return { calculation, suggestion: { aiSuggestion: 'Could not fetch AI suggestions at this time.' } };
  }
}
