import { Map } from 'lucide-react';

export default function MapPage() {
  return (
    <div className="container py-12 flex items-center justify-center min-h-[60vh]">
      <div className="text-center py-20 px-4 sm:px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
          <div className="p-4 bg-primary/10 rounded-full mb-6">
              <Map className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">Map View Coming Soon</h1>
          <p className="text-muted-foreground mb-8">We're working hard to bring you an interactive map experience to explore properties. Stay tuned!</p>
      </div>
    </div>
  );
}
