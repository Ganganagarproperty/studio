'use client';

import { UploadForm } from "@/components/UploadForm";
import { useAppStore } from "@/hooks/use-app-store";
import { Button } from "@/components/ui/button";
import { LoginDialog } from "@/components/LoginDialog";
import { Lock } from "lucide-react";

export default function UploadPage() {
    const { user } = useAppStore();

    if (!user) {
        return (
            <div className="container py-24 flex justify-center items-center">
                <div className="text-center py-20 px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
                    <div className="p-4 bg-primary/10 rounded-full mb-6">
                        <Lock className="w-12 h-12 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">Access Denied</h1>
                    <p className="text-muted-foreground mb-8">You must be logged in to list a new property on the platform.</p>
                    <LoginDialog>
                        <Button size="lg" className="rounded-full font-bold">Login to Continue</Button>
                    </LoginDialog>
                </div>
            </div>
        )
    }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">List Your Property</h1>
        <p className="text-muted-foreground mb-8">Fill in the details below to put your property on the market.</p>
        <UploadForm />
      </div>
    </div>
  );
}
