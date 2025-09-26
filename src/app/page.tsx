import { FdCalculator } from '@/components/fd-calculator';
import { Landmark } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 border-b">
        <div className="container mx-auto flex items-center gap-4">
          <Landmark className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-primary">
            Quick FD Calculator
          </h1>
        </div>
      </header>
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <FdCalculator />
      </main>
      <footer className="p-4 border-t text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Quick FD Calculator. All rights reserved.</p>
      </footer>
    </div>
  );
}
