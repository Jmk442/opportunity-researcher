import { notFound } from 'next/navigation';

interface ReportPageProps {
  params: { id: string };
}

export default async function ReportPage({ params }: ReportPageProps) {
  // In production: fetch report from Supabase by ID
  // For MVP: placeholder showing this route is wired
  const { id } = params;

  if (!id) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Report {id}</h1>
      <p className="text-muted-foreground">
        Shareable report view. In production, this fetches and renders a saved report from the database.
      </p>
    </div>
  );
}
