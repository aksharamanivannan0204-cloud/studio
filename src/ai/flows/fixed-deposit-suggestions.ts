'use server';

/**
 * @fileOverview A fixed deposit suggestion AI agent.
 *
 * - suggestFixedDepositOptions - A function that handles the fixed deposit options suggestion process.
 * - SuggestFixedDepositOptionsInput - The input type for the suggestFixedDepositOptions function.
 * - SuggestFixedDepositOptionsOutput - The return type for the suggestFixedDepositOptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFixedDepositOptionsInputSchema = z.object({
  amount: z.number().describe('The principal amount for the fixed deposit.'),
  interestRate: z
    .number()
    .describe('The annual interest rate for the fixed deposit.'),
  timePeriod: z.number().describe('The deposit term in years.'),
});
export type SuggestFixedDepositOptionsInput = z.infer<
  typeof SuggestFixedDepositOptionsInputSchema
>;

const SuggestFixedDepositOptionsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe('Personalized fixed deposit options for the user.'),
});
export type SuggestFixedDepositOptionsOutput = z.infer<
  typeof SuggestFixedDepositOptionsOutputSchema
>;

export async function suggestFixedDepositOptions(
  input: SuggestFixedDepositOptionsInput
): Promise<SuggestFixedDepositOptionsOutput> {
  return suggestFixedDepositOptionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestFixedDepositOptionsPrompt',
  input: {schema: SuggestFixedDepositOptionsInputSchema},
  output: {schema: SuggestFixedDepositOptionsOutputSchema},
  prompt: `You are a financial advisor specializing in fixed deposit accounts. Based on the user's input, provide personalized fixed deposit options.

Amount: {{{amount}}}
Interest Rate: {{{interestRate}}}
Time Period: {{{timePeriod}}}

Suggest fixed deposit options:`, 
});

const suggestFixedDepositOptionsFlow = ai.defineFlow(
  {
    name: 'suggestFixedDepositOptionsFlow',
    inputSchema: SuggestFixedDepositOptionsInputSchema,
    outputSchema: SuggestFixedDepositOptionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
