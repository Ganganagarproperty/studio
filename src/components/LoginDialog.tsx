'use client';

import { useState } from 'react';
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
import { useAppStore } from '@/hooks/use-app-store';
import { useToast } from '@/hooks/use-toast';

export function LoginDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const { login } = useAppStore();
  const { toast } = useToast();

  const handleLogin = () => {
    // Basic phone number validation
    if (phone.trim().length > 8 && /^\d+$/.test(phone.trim())) {
      login(phone);
      toast({
        title: "Login Successful",
        description: `Welcome! You are now logged in.`,
      });
      setOpen(false);
      setPhone('');
    } else {
      toast({
        variant: "destructive",
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Login or Sign Up</DialogTitle>
          <DialogDescription>
            Enter your phone number to continue. This is a demo, so no real authentication will occur.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="phone" className="text-right">
              Phone
            </Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9414876196"
              className="col-span-3"
              type="tel"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleLogin}>Login</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
