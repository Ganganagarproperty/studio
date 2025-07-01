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
            <div className="container py-24 text-center">
                 <div className="flex justify-center mb-6">
                    <Lock className="w-16 h-16 text-muted-foreground" />
                 </div>
                <h1 className="text-3xl font-bold font-headline mb-4">Access Denied</h1>
                <p className="text-muted-foreground mb-6">You must be logged in to list a property.</p>
                <LoginDialog>
                    <Button size="lg">Login to Continue</Button>
                </LoginDialog>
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
