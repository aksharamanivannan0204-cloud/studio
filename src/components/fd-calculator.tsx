'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles } from 'lucide-react';
import { CalculationResult, SuggestionResult, calculateAndSuggest } from '@/app/actions';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Separator } from './ui/separator';
import { Skeleton } from './ui/skeleton';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  amount: z.coerce.number({invalid_type_error: "Please enter a valid amount."}).gt(0, 'Amount must be greater than 0.'),
  interestRate: z.coerce.number({invalid_type_error: "Please enter a valid rate."}).gt(0, 'Interest rate must be greater than 0.'),
  timePeriod: z.coerce.number({invalid_type_error: "Please enter a valid period."}).gt(0, 'Time period must be greater than 0.'),
  compoundingFrequency: z.string().min(1, 'Please select compounding frequency.'),
});

type FormValues = z.infer<typeof formSchema>;

const compoundingOptions = [
  { label: 'Annually', value: '1' },
  { label: 'Semi-Annually', value: '2' },
  { label: 'Quarterly', value: '4' },
  { label: 'Monthly', value: '12' },
];

export function FdCalculator() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<{ calc: CalculationResult; suggestion: SuggestionResult } | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 100000,
      interestRate: 6.5,
      timePeriod: 5,
      compoundingFrequency: '1',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setResults(null);
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    const response = await calculateAndSuggest(formData);

    if (response.error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
      setResults(null);
    } else if (response.calculation) {
      setResults({ calc: response.calculation, suggestion: response.suggestion! });
    }
    
    setIsLoading(false);
  }

  const chartData = results
    ? [
        { name: 'Principal Amount', value: results.calc.maturityAmount - results.calc.totalInterest, fill: 'var(--color-principal)' },
        { name: 'Total Interest', value: results.calc.totalInterest, fill: 'var(--color-interest)' },
      ]
    : [];

  const chartConfig = {
    principal: { label: 'Principal', color: 'hsl(var(--chart-1))' },
    interest: { label: 'Interest', color: 'hsl(var(--chart-2))' },
  } satisfies ChartConfig;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">FD Calculator</CardTitle>
          <CardDescription>
            Enter your deposit details to calculate maturity value and interest.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Principal Amount (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Interest Rate (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="e.g., 6.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timePeriod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time Period (Years)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="compoundingFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compounding Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select compounding frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {compoundingOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Calculate
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Results</CardTitle>
          <CardDescription>
            Your estimated maturity details and suggestions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-8 w-1/2" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-8 w-1/2" />
              </div>
              <Skeleton className="h-48 w-full" />
              <Separator />
               <div className="space-y-2">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ) : results ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">Total Interest</p>
                  <p className="text-2xl font-bold">
                    ₹{results.calc.totalInterest.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Maturity Amount</p>
                  <p className="text-2xl font-bold text-primary">
                    ₹{results.calc.maturityAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      strokeWidth={5}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>

              <Separator />

              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  AI-Powered Suggestions
                </h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {results.suggestion.aiSuggestion}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-16">
              <p>Your results will be displayed here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
