
'use client';

import { useState, useTransition } from 'react';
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
import { Loader2, FileAudio, FileImage, FileText, FileVideo } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useTranslation } from "@/hooks/use-translation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { addNotificationAction } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

type NotificationType = 'text' | 'image' | 'video' | 'audio';

export function UploadNotificationForm({ onUploadSuccess }: { onUploadSuccess: () => void }) {
    const { user } = useAppStore();
    const { toast } = useToast();
    const { t } = useTranslation();
    const [isSubmitting, startSubmittingTransition] = useTransition();
    
    const [notificationType, setNotificationType] = useState<NotificationType>('text');

    const form = useForm({
        defaultValues: {
            textContent: '',
            description: '',
            file: null as File | null,
        }
    });

    const onSubmit = async (data: { textContent: string; description: string; file: File | null; }) => {
        if (!user) return;

        startSubmittingTransition(async () => {
            const formData = new FormData();
            formData.append('type', notificationType);
            
            if (notificationType === 'text') {
                if (!data.textContent) {
                    toast({ variant: 'destructive', title: 'Error', description: 'Please enter text content.' });
                    return;
                }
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
                form.reset();
                onUploadSuccess();
            }
        });
    }

    return (
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
                 <AccordionTrigger>
                    <div className="flex flex-col items-start text-left">
                        <span className="font-headline text-lg">{t('uploadNotification')}</span>
                        <span className="font-normal text-sm text-muted-foreground">Click to expand and post a new update.</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6">
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                    <RadioGroup
                                        onValueChange={(value: NotificationType) => setNotificationType(value)}
                                        defaultValue={notificationType}
                                        className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4"
                                    >
                                        {[
                                            { value: 'text', label: t('text'), icon: FileText },
                                            { value: 'image', label: t('image'), icon: FileImage },
                                            { value: 'video', label: t('video'), icon: FileVideo },
                                            { value: 'audio', label: t('audio'), icon: FileAudio },
                                        ].map(({ value, label, icon: Icon }) => (
                                            <FormItem key={value}>
                                                <RadioGroupItem value={value} id={`form-${value}`} className="sr-only" />
                                                <Label htmlFor={`form-${value}`} className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-colors ${notificationType === value ? 'border-primary bg-primary/10' : 'border-border'}`}>
                                                    <Icon className="h-6 w-6 sm:h-8 sm:w-8 mb-2" />
                                                    <span className="text-xs sm:text-sm">{label}</span>
                                                </Label>
                                            </FormItem>
                                        ))}
                                    </RadioGroup>

                                    {notificationType === 'text' ? (
                                        <FormField
                                            control={form.control}
                                            name="textContent"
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
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
