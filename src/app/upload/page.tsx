'use client';

import { UploadForm } from "@/components/UploadForm";
import { useAppStore } from "@/hooks/use-app-store";
import { Button } from "@/components/ui/button";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import Link from "next/link";

const benefits = [
  "Apki property Sri Ganganagar ke asli kharidne/kiraye walo tak pahunchegi",
  "Website par photo, daam aur location ke saath listing — bilkul muft shuruaat",
  "Ganganagar Property (Black Brokers) ki team sahi daam aur sahi buyer me madad karegi",
  "WhatsApp par seedha enquiry — koi jhanjhat nahi",
];

export default function UploadPage() {
    const { user } = useAppStore();
    const { t } = useTranslation();

    if (!user) {
        const whatsappText = encodeURIComponent("Namaste, main apni property list karna chahta/chahti hu. Kripya madad karein.");
        return (
            <div className="container py-16 md:py-24">
                <div className="max-w-3xl mx-auto text-center">
                    <h1 className="text-3xl md:text-5xl font-bold font-headline mb-4">List your property here</h1>
                    <p className="text-muted-foreground text-base md:text-lg mb-10">
                        Sri Ganganagar me apna ghar, plot, dukaan ya flat bechna ya kiraye par dena hai?
                        Ganganagar Property (Black Brokers) par list karein — sahi daam, sahi jagah.
                    </p>
                    <ul className="text-left space-y-4 mb-10 max-w-xl mx-auto">
                        {benefits.map((benefit) => (
                            <li key={benefit} className="flex items-start gap-3">
                                <CheckCircle2 className="h-6 w-6 text-primary shrink-0" />
                                <span>{benefit}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button size="lg" asChild className="rounded-full font-bold">
                            <a href={`https://wa.me/919414876196?text=${whatsappText}`} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className="mr-2 h-5 w-5" /> WhatsApp par property bhejein
                            </a>
                        </Button>
                        <Button size="lg" variant="outline" asChild className="rounded-full font-bold">
                            <a href="tel:+919414876196">
                                <Phone className="mr-2 h-5 w-5" /> Deepak Aggarwal: +91 94148 76196
                            </a>
                        </Button>
                        <Button size="lg" variant="outline" asChild className="rounded-full font-bold">
                            <a href="tel:+919694855999">
                                <Phone className="mr-2 h-5 w-5" /> Rekha Saxena: +91 96948 55999
                            </a>
                        </Button>
                    </div>
                    <p className="text-muted-foreground mt-10">
                        Khud online list karna hai to{" "}
                        <Link href="/login" className="text-primary font-semibold underline underline-offset-4">
                            login karke listing form bharein
                        </Link>
                        .
                    </p>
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
