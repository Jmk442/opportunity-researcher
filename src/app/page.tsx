import { ResearchForm } from '@/components/forms/ResearchForm';
import { Header } from '@/components/layout/Header';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              AI Service Opportunity Researcher
            </h1>
            <p className="mt-2 text-muted-foreground">
              Enter a target industry to discover 5 high-potential AI-powered service business models
            </p>
          </div>
          <ResearchForm />
        </div>
      </main>
    </div>
  );
}
