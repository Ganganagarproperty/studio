'use client';

import { useState, useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Lock, UploadCloud, FileAudio, FileImage, FileText, FileVideo } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/use-translation";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { addNotificationAction, checkUserStatus } from '@/lib/actions';
import { Label } from '@/components/ui/label';

type NotificationType = 'text' | 'image' | 'video' | 'audio';

export default function UploadNotificationPage() {
    const { user } = useAppStore();
    const { toast } = useToast();
    const router = useRouter();
    const { t } = useTranslation();
    const [isSubmitting, startSubmittingTransition] = useTransition();
    const [isCheckingStatus, setIsCheckingStatus] = useState(true);
    const [isPremium, setIsPremium] = useState(false);
    
    const [notificationType, setNotificationType] = useState<NotificationType>('text');

    const form = useForm({
        defaultValues: {
            textContent: '',
            description: '',
            file: null as File | null,
        }
    });

    useEffect(() => {
        if (!user) {
            setIsCheckingStatus(false);
            return;
        }

        const checkAccess = async () => {
            setIsCheckingStatus(true);
            const result = await checkUserStatus(user.uid);
            if (!result.error && result.isPremium) {
                setIsPremium(true);
            }
            setIsCheckingStatus(false);
        }
        checkAccess();
    }, [user]);

    const onSubmit = async (data: { textContent: string; description: string; file: File | null; }) => {
        if (!user) return;

        startSubmittingTransition(async () => {
            const formData = new FormData();
            formData.append('type', notificationType);
            
            if (notificationType === 'text') {
                formData.append('textContent', data.textContent);
            } else {
                if (data.file) {
                    formData.append('file', data.file);
                } else {
                    toast({ variant: 'destructive', title: 'Error', description: 'Please upload a file.' });
                    return;
                }
                 formData.append('description', data.description);
            }

            const result = await addNotificationAction(formData, user.uid);

            if (result.error) {
                toast({ variant: 'destructive', title: 'Upload Failed', description: result.error });
            } else {
                toast({ title: 'Success', description: result.success });
                router.push('/notifications');
            }
        });
    }

    if (isCheckingStatus) {
        return <div className="container py-24 text-center">Loading...</div>
    }

    if (!user || !isPremium) {
        return (
            <div className="container py-24 flex justify-center items-center">
                <div className="text-center py-20 px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
                    <div className="p-4 bg-primary/10 rounded-full mb-6">
                        <Lock className="w-12 h-12 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">{t('accessDenied')}</h1>
                    <p className="text-muted-foreground mb-8">{t('premiumFeature')}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="container py-12">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl md:text-4xl font-bold font-headline mb-8 text-center">{t('uploadNotification')}</h1>
                <Card>
                    <CardHeader>
                        <CardTitle>{t('notificationType')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <RadioGroup
                                    onValueChange={(value: NotificationType) => setNotificationType(value)}
                                    defaultValue={notificationType}
                                    className="grid grid-cols-2 md:grid-cols-4 gap-4"
                                >
                                    {[
                                        { value: 'text', label: t('text'), icon: FileText },
                                        { value: 'image', label: t('image'), icon: FileImage },
                                        { value: 'video', label: t('video'), icon: FileVideo },
                                        { value: 'audio', label: t('audio'), icon: FileAudio },
                                    ].map(({ value, label, icon: Icon }) => (
                                        <FormItem key={value}>
                                            <RadioGroupItem value={value} id={value} className="sr-only" />
                                            <Label htmlFor={value} className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-colors ${notificationType === value ? 'border-primary bg-primary/10' : 'border-border'}`}>
                                                <Icon className="h-8 w-8 mb-2" />
                                                <span>{label}</span>
                                            </Label>
                                        </FormItem>
                                    ))}
                                </RadioGroup>

                                {notificationType === 'text' ? (
                                    <FormField
                                        control={form.control}
                                        name="textContent"
                                        rules={{ required: 'Text content is required.' }}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t('textContent')}</FormLabel>
                                                <FormControl>
                                                    <Textarea placeholder={t('textContentPlaceholder')} {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                ) : (
                                    <>
                                        <FormField
                                            control={form.control}
                                            name="file"
                                            rules={{ required: 'A file is required.'}}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>{t('file')}</FormLabel>
                                                    <FormControl>
                                                        <Input type="file" accept={notificationType === 'image' ? 'image/*' : notificationType === 'video' ? 'video/*' : 'audio/*'} onChange={(e) => field.onChange(e.target.files?.[0] || null)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="description"
                                            rules={{ required: 'Description is required.'}}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>{t('description')}</FormLabel>
                                                    <FormControl>
                                                        <Textarea placeholder={t('descriptionPlaceholder')} {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </>
                                )}

                                <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
                                    {isSubmitting ? (
                                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t('posting')}</>
                                    ) : (
                                        t('postNotification')
                                    )}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
