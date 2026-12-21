import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Post Your Property Requirement in Sri Ganganagar',
  description: 'Sri Ganganagar me ghar, plot ya dukaan chahiye? Apni requirement bhejein, Ganganagar Property (Black Brokers) sahi option dhundh kar dega.',
  alternates: { canonical: '/requirements' },
};


import { RequirementForm } from '@/components/RequirementForm';
import { FileText } from 'lucide-react';

export default function RequirementsPage() {
  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col items-center text-center mb-8">
            <div className="p-4 bg-primary/10 rounded-full mb-4">
                <FileText className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline">Submit Your Requirement</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
                Tell us what you're looking for, and we'll help you find the perfect property. Fill out the form below, and your requirements will be sent directly to us.
            </p>
        </div>
        <RequirementForm />
      </div>
    </div>
  );
}
