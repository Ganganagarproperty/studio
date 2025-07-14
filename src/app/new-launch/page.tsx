
'use client';

import { NewLaunchForm } from "@/components/NewLaunchForm";
import { useAppStore } from "@/hooks/use-app-store";
import { Button } from "@/components/ui/button";
import { Rocket, ShieldX } from "lucide-react";
import Link from "next/link";

export default function NewLaunchPage() {
    const { user, isPremium } = useAppStore();

    if (!user || !isPremium) {
        return (
            <div className="container py-24 flex justify-center items-center">
                <div className="text-center py-20 px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
                    <div className="p-4 bg-destructive/10 rounded-full mb-6">
                        <ShieldX className="w-12 h-12 text-destructive" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">Access Denied</h1>
                    <p className="text-muted-foreground mb-8">This feature is available for premium users only.</p>
                    <Button size="lg" asChild className="rounded-full font-bold">
                        <Link href="/">Go to Homepage</Link>
                    </Button>
                </div>
            </div>
        )
    }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-2">
            <Rocket className="w-10 h-10 text-primary" />
            <div>
                <h1 className="text-3xl md:text-4xl font-bold font-headline">Add New Launch</h1>
                <p className="text-muted-foreground">Fill in the details for the new project, colony, or building.</p>
            </div>
        </div>
        <NewLaunchForm />
      </div>
    </div>
  );
}
