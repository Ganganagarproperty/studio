
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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
import { cn } from '@/lib/utils';

// Declare RecaptchaVerifier in a wider scope
let recaptchaVerifier: RecaptchaVerifier | null = null;

export function LoginDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [recaptchaLoading, setRecaptchaLoading] = useState(false);
  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();
  
  // Initialize reCAPTCHA immediately when dialog opens
  const initializeRecaptcha = useCallback(async () => {
    if (recaptchaVerifier || !recaptchaContainerRef.current) return;
    
    setRecaptchaLoading(true);
    try {
      recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        'size': 'invisible',
        'callback': () => {
          // reCAPTCHA solved
        },
        'expired-callback': () => {
          toast({
            variant: "destructive",
            title: "reCAPTCHA Expired",
            description: "Please try signing in again.",
          });
        }
      });
      
      // Wait for reCAPTCHA to be fully rendered
      await recaptchaVerifier.render();
    } catch (error) {
      console.error("Error initializing reCAPTCHA:", error);
      toast({
        variant: "destructive",
        title: "reCAPTCHA Error",
        description: "Failed to initialize security verification. Please try again.",
      });
    } finally {
      setRecaptchaLoading(false);
    }
  }, [toast]);

  // Clean up reCAPTCHA
  const cleanupRecaptcha = useCallback(() => {
    if (recaptchaVerifier) {
      try {
        recaptchaVerifier.clear();
        recaptchaVerifier = null;
      } catch (error) {
        console.error("Error cleaning up reCAPTCHA:", error);
      }
    }
  }, []);

  // Initialize reCAPTCHA when dialog opens
  useEffect(() => {
    if (open && !recaptchaVerifier) {
      // Use a small delay to ensure DOM is ready
      const timeoutId = setTimeout(() => {
        initializeRecaptcha();
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
    
    return () => {
      if (!open) {
        cleanupRecaptcha();
      }
    };
  }, [open, initializeRecaptcha, cleanupRecaptcha]);
  
  const handleSendOtp = async () => {
    if (!recaptchaVerifier) {
      toast({ 
        variant: "destructive", 
        title: "Security Check Required", 
        description: "Please wait for security verification to load." 
      });
      return;
    }

    // Basic phone number validation
    const phoneNumber = `+91${phone.trim()}`;
    if (!/^\+91\d{10}$/.test(phoneNumber)) {
      toast({ 
        variant: "destructive", 
        title: "Invalid Phone Number", 
        description: "Please enter a valid 10-digit Indian phone number." 
      });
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
      toast({ 
        variant: "destructive", 
        title: "Failed to Send OTP", 
        description: error.message 
      });
      
      // Recreate reCAPTCHA after error
      cleanupRecaptcha();
      setTimeout(() => {
        initializeRecaptcha();
      }, 100);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmationResult || otp.trim().length !== 6) {
      toast({ 
        variant: "destructive", 
        title: "Invalid OTP", 
        description: "Please enter the 6-digit code." 
      });
      return;
    }
    
    setLoading(true);
    try {
      await confirmationResult.confirm(otp.trim());
      toast({ 
        title: "Login Successful", 
        description: "Welcome! You are now logged in." 
      });
      setOpen(false);
    } catch (error: any) {
      console.error("Error verifying OTP:", error);
      toast({ 
        variant: "destructive", 
        title: "Verification Failed", 
        description: "The OTP is incorrect. Please try again." 
      });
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
      setRecaptchaLoading(false);
    }
  }, [open]);

  // Handle Enter key press
  const handleKeyDown = useCallback((e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' && !loading && !recaptchaLoading) {
      action();
    }
  }, [loading, recaptchaLoading]);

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
        
        <div className="relative"> {/* Added relative positioning to the content wrapper */}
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
                    onKeyDown={(e) => handleKeyDown(e, handleSendOtp)}
                    disabled={loading || recaptchaLoading}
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
                    onKeyDown={(e) => handleKeyDown(e, handleVerifyOtp)}
                    disabled={loading}
                />
                </div>
            </div>
            )}
            
            {/* Container for reCAPTCHA challenge */}
            <div 
                ref={recaptchaContainerRef} 
                className={cn(
                    "min-h-[80px] flex justify-center items-center z-[60]",
                    step !== 'phone' && 'hidden'
                )} 
            />
        </div>
        
        <DialogFooter className="pt-2">
          <Button 
            onClick={step === 'phone' ? handleSendOtp : handleVerifyOtp} 
            disabled={loading || recaptchaLoading}
            className="w-full"
          >
            {(loading || recaptchaLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {step === 'phone' ? t('sendOtp') : t('verifyLogin')}
          </Button>
        </DialogFooter>
        
      </DialogContent>
    </Dialog>
  );
}
