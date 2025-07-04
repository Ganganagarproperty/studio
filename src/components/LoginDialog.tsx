'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';

// Declare RecaptchaVerifier in a wider scope
let recaptchaVerifier: RecaptchaVerifier | null = null;

export function LoginDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();
  
  // Set up reCAPTCHA
  useEffect(() => {
    if (!open || recaptchaVerifier) return;
    
    // Use a timeout to ensure the dialog and the ref are fully rendered
    setTimeout(() => {
      if (recaptchaContainerRef.current) {
        recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
          'size': 'invisible',
          'callback': (response: any) => {
            // reCAPTCHA solved, allow signInWithPhoneNumber.
          },
          'expired-callback': () => {
            // Response expired. Ask user to solve reCAPTCHA again.
            toast({
              variant: "destructive",
              title: "reCAPTCHA Expired",
              description: "Please try signing in again.",
            });
          }
        });
      }
    }, 200);

    return () => {
        // Cleanup reCAPTCHA on dialog close
        if (recaptchaVerifier) {
            recaptchaVerifier.clear();
            recaptchaVerifier = null;
        }
    }
  }, [open, toast]);
  
  const handleSendOtp = async () => {
    if (!recaptchaVerifier) {
        toast({ variant: "destructive", title: "reCAPTCHA Error", description: "Verifier not initialized. Please try again." });
        return;
    }
    // Basic phone number validation, prepending country code for India
    const phoneNumber = `+91${phone.trim()}`;
    if (!/^\+91\d{10}$/.test(phoneNumber)) {
        toast({ variant: "destructive", title: "Invalid Phone Number", description: "Please enter a valid 10-digit Indian phone number." });
        return;
    }

    setLoading(true);
    try {
        const result = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
        setConfirmationResult(result);
        setStep('otp');
        toast({
            title: "OTP Sent",
            description: "Please check your phone for the verification code.",
        });
    } catch (error: any) {
        console.error("Error sending OTP:", error);
        toast({ variant: "destructive", title: "Failed to Send OTP", description: error.message });
        // Reset reCAPTCHA if something went wrong
        recaptchaVerifier.render().then((widgetId) => {
          if (auth.currentUser == null) {
            // @ts-ignore
            grecaptcha.reset(widgetId);
          }
        });
    } finally {
        setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
      if (!confirmationResult || otp.trim().length !== 6) {
          toast({ variant: "destructive", title: "Invalid OTP", description: "Please enter the 6-digit code." });
          return;
      }
      setLoading(true);
      try {
          await confirmationResult.confirm(otp.trim());
          toast({ title: "Login Successful", description: "Welcome! You are now logged in." });
          setOpen(false); // Close dialog on success
      } catch (error: any) {
          console.error("Error verifying OTP:", error);
          toast({ variant: "destructive", title: "Verification Failed", description: "The OTP is incorrect. Please try again." });
      } finally {
          setLoading(false);
      }
  };
  
  // Reset state when dialog is closed
  useEffect(() => {
    if (!open) {
      setPhone('');
      setOtp('');
      setStep('phone');
      setConfirmationResult(null);
      setLoading(false);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('loginDialogTitle')}</DialogTitle>
          <DialogDescription>
            {step === 'phone' ? t('loginDialogPhoneDesc') : t('loginDialogOtpDesc')}
          </DialogDescription>
        </DialogHeader>
        
        {step === 'phone' ? (
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phone" className="text-right">{t('phone')}</Label>
                    <div className="col-span-3 flex items-center gap-2">
                        <span className="text-sm border h-10 px-3 py-2 rounded-md bg-muted text-muted-foreground">+91</span>
                        <Input
                            id="phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="9414876196"
                            className="flex-1"
                            type="tel"
                            onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
                        />
                    </div>
                </div>
            </div>
        ) : (
             <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="otp" className="text-right">{t('otp')}</Label>
                    <Input
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="e.g. 123456"
                    className="col-span-3"
                    type="text"
                    maxLength={6}
                    onKeyDown={(e) => e.key === 'Enter' && handleVerifyOtp()}
                    />
                </div>
            </div>
        )}

        <DialogFooter>
          <Button onClick={step === 'phone' ? handleSendOtp : handleVerifyOtp} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {step === 'phone' ? t('sendOtp') : t('verifyLogin')}
          </Button>
        </DialogFooter>
        <div ref={recaptchaContainerRef}></div>
      </DialogContent>
    </Dialog>
  );
}
