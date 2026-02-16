'use server';
/**
 * @fileOverview An AI assistant that suggests concise task descriptions based on the task title.
 *
 * - aiTaskDescriptionAssistant - A function that handles generating task descriptions.
 * - AITaskDescriptionAssistantInput - The input type for the aiTaskDescriptionAssistant function.
 * - AITaskDescriptionAssistantOutput - The return type for the aiTaskDescriptionAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AITaskDescriptionAssistantInputSchema = z.object({
  title: z.string().describe('The title of the task.'),
});
export type AITaskDescriptionAssistantInput = z.infer<typeof AITaskDescriptionAssistantInputSchema>;

const AITaskDescriptionAssistantOutputSchema = z.object({
  description: z.string().describe('A concise and clear suggested description for the task.'),
});
export type AITaskDescriptionAssistantOutput = z.infer<typeof AITaskDescriptionAssistantOutputSchema>;

export async function aiTaskDescriptionAssistant(input: AITaskDescriptionAssistantInput): Promise<AITaskDescriptionAssistantOutput> {
  return aiTaskDescriptionAssistantFlow(input);
}

const aiTaskDescriptionAssistantPrompt = ai.definePrompt({
  name: 'aiTaskDescriptionAssistantPrompt',
  input: {schema: AITaskDescriptionAssistantInputSchema},
  output: {schema: AITaskDescriptionAssistantOutputSchema},
  prompt: `You are an AI assistant that helps users create concise and clear task descriptions. Given the task title, suggest a brief and informative description.

Task Title: {{{title}}}`,
});

const aiTaskDescriptionAssistantFlow = ai.defineFlow(
  {
    name: 'aiTaskDescriptionAssistantFlow',
    inputSchema: AITaskDescriptionAssistantInputSchema,
    outputSchema: AITaskDescriptionAssistantOutputSchema,
  },
  async input => {
    const {output} = await aiTaskDescriptionAssistantPrompt(input);
    return output!;
  }
);
