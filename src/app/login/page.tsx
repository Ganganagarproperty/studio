
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/hooks/use-app-store';

let recaptchaVerifier: RecaptchaVerifier | null = null;

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [recaptchaLoading, setRecaptchaLoading] = useState(true); // Start as true
  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useAppStore();

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);
  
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

  const initializeRecaptcha = useCallback(() => {
    if (recaptchaVerifier || !recaptchaContainerRef.current) return;
    
    setRecaptchaLoading(true);
    try {
      recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        'size': 'invisible',
        'callback': () => {},
        'expired-callback': () => {
          toast({
            variant: "destructive",
            title: "reCAPTCHA Expired",
            description: "Please try signing in again.",
          });
          cleanupRecaptcha();
          initializeRecaptcha();
        }
      });
      
      recaptchaVerifier.render().then(() => {
        setRecaptchaLoading(false);
      }).catch(err => {
        console.error("reCAPTCHA render error:", err);
        toast({
          variant: "destructive",
          title: "reCAPTCHA Error",
          description: "Failed to render security verification. Please refresh.",
        });
        setRecaptchaLoading(false);
      })

    } catch (error) {
      console.error("Error initializing reCAPTCHA:", error);
      toast({
        variant: "destructive",
        title: "reCAPTCHA Error",
        description: "Failed to initialize security verification. Please refresh the page.",
      });
      setRecaptchaLoading(false);
    }
  }, [toast, cleanupRecaptcha]);

  useEffect(() => {
    if (step === 'phone') {
      initializeRecaptcha();
    }
    
    return () => {
      cleanupRecaptcha();
    };
  }, [initializeRecaptcha, cleanupRecaptcha, step]);
  
  const handleSendOtp = async () => {
    if (!recaptchaVerifier) {
      toast({ 
        variant: "destructive", 
        title: "Security Check Required", 
        description: "Please wait for security verification to load." 
      });
      return;
    }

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
      router.push('/'); // Redirect to home on success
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
  
  const handleKeyDown = useCallback((e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' && !loading && !recaptchaLoading) {
      action();
    }
  }, [loading, recaptchaLoading]);

  return (
    <div className="container py-12 flex items-center justify-center min-h-[calc(100vh-10rem)]">
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <CardTitle className="text-2xl">{t('loginDialogTitle')}</CardTitle>
                <CardDescription>
                    {step === 'phone' ? t('loginDialogPhoneDesc') : t('loginDialogOtpDesc')}
                </CardDescription>
            </CardHeader>
            <CardContent className="relative">
                {step === 'phone' ? (
                <div className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="phone">{t('phone')}</Label>
                        <div className="flex items-center gap-2">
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
                <div className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="otp">{t('otp')}</Label>
                        <Input
                            id="otp"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="e.g. 123456"
                            type="text"
                            maxLength={6}
                            onKeyDown={(e) => handleKeyDown(e, handleVerifyOtp)}
                            disabled={loading}
                        />
                    </div>
                </div>
                )}
                
                <div 
                    ref={recaptchaContainerRef} 
                    className={cn(
                        "min-h-[80px] flex justify-center items-center",
                        step !== 'phone' && 'hidden'
                    )}
                />
            </CardContent>
            <CardFooter>
                <Button 
                    onClick={step === 'phone' ? handleSendOtp : handleVerifyOtp} 
                    disabled={loading || recaptchaLoading}
                    className="w-full"
                >
                    {(loading || recaptchaLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {step === 'phone' ? t('sendOtp') : t('verifyLogin')}
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}
