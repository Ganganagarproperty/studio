'use client';

import { UploadForm } from "@/components/UploadForm";
import { useAppStore } from "@/hooks/use-app-store";
import { Button } from "@/components/ui/button";
import { LoginDialog } from "@/components/LoginDialog";
import { Lock } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

export default function UploadPage() {
    const { user } = useAppStore();
    const { t } = useTranslation();

    if (!user) {
        return (
            <div className="container py-24 flex justify-center items-center">
                <div className="text-center py-20 px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
                    <div className="p-4 bg-primary/10 rounded-full mb-6">
                        <Lock className="w-12 h-12 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">{t('accessDenied')}</h1>
                    <p className="text-muted-foreground mb-8">{t('loginToUpload')}</p>
                    <LoginDialog>
                        <Button size="lg" className="rounded-full font-bold">{t('loginToContinue')}</Button>
                    </LoginDialog>
                </div>
            </div>
        )
    }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">{t('listYourProperty')}</h1>
        <p className="text-muted-foreground mb-8">{t('listYourPropertyDesc')}</p>
        <UploadForm />
      </div>
    </div>
  );
}
