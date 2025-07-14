
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useState, useTransition } from "react";
import { addNewLaunchAction } from "@/lib/actions";
import { Trash2, UploadCloud, Loader2 } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

const newLaunchSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters."),
    developer: z.string().min(2, "Developer name is required."),
    projectType: z.enum(['Colony', 'Apartments', 'Commercial', 'Other']),
    status: z.enum(['Pre-launch', 'Under Construction', 'Ready to Move']),
    description: z.string().min(20, "Please provide a detailed description."),
    location: z.string().min(10, "Location address is required."),
    amenities: z.string().min(5, "Please list at least one amenity."),
    reraNumber: z.string().optional(),
    images: z
        .array(z.instanceof(File))
        .min(1, "Please upload at least one image.")
        .max(MAX_IMAGES, `You can upload a maximum of ${MAX_IMAGES} images.`)
        .refine(
          (files) => files.every((file) => file.size <= MAX_FILE_SIZE),
          `Each image size must be less than 15MB.`
        ),
    brochure: z.instanceof(File).optional()
        .refine((file) => !file || file.size <= MAX_FILE_SIZE, `Brochure size must be less than 15MB.`)
});

type NewLaunchFormValues = z.infer<typeof newLaunchSchema>;

export function NewLaunchForm() {
    const { toast } = useToast();
    const [isSubmitting, startSubmittingTransition] = useTransition();
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const { user } = useAppStore();
    const router = useRouter();

    const form = useForm<NewLaunchFormValues>({
        resolver: zodResolver(newLaunchSchema),
        defaultValues: {
            title: "",
            developer: "",
            projectType: "Colony",
            status: "Under Construction",
            description: "",
            location: "",
            amenities: "",
            reraNumber: "",
            images: [],
        },
        mode: "onChange",
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, fieldChange: (files: File[]) => void) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const currentFiles = form.getValues('images') || [];
        if (files.length + currentFiles.length > MAX_IMAGES) {
            toast({ variant: 'destructive', title: 'Too many images', description: `You can only upload up to ${MAX_IMAGES} images.` });
            return;
        }

        for (const file of files) {
            if (file.size > MAX_FILE_SIZE) {
                toast({ variant: 'destructive', title: 'Image too large', description: `"${file.name}" exceeds the 15MB size limit.` });
                return;
            }
        }

        const newFiles = [...currentFiles, ...files];
        fieldChange(newFiles);

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setImagePreviews(prev => [...prev, ...newPreviews]);
    };

    const removeImage = (index: number, fieldChange: (files: File[]) => void) => {
        const currentFiles = form.getValues('images') || [];
        const newFiles = currentFiles.filter((_, i) => i !== index);
        fieldChange(newFiles);

        setImagePreviews(prev => {
            const newPreviews = [...prev];
            URL.revokeObjectURL(newPreviews[index]);
            newPreviews.splice(index, 1);
            return newPreviews;
        });
    };

    async function onSubmit(data: NewLaunchFormValues) {
        if (!user) return;

        startSubmittingTransition(async () => {
            const formData = new FormData();
            Object.entries(data).forEach(([key, value]) => {
                if (key === 'images') {
                    (value as File[]).forEach((file, index) => formData.append(`image_${index}`, file));
                } else if (key === 'brochure' && value) {
                    formData.append('brochure', value as File);
                }
                else if (value !== undefined && value !== null && typeof value !== 'object') {
                    formData.append(key, String(value));
                }
            });

            const result = await addNewLaunchAction(formData, user.uid);

            if (result.error) {
                toast({ variant: "destructive", title: "Submission Failed", description: result.error });
            } else {
                toast({ title: "Success!", description: result.success });
                form.reset();
                setImagePreviews([]);
                router.push('/');
            }
        });
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-8">
                <FormField
                    control={form.control}
                    name="images"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-lg font-semibold">Project Images</FormLabel>
                            <FormControl>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {imagePreviews.map((src, index) => (
                                        <div key={index} className="relative group">
                                            <Image src={src} alt={`Preview ${index + 1}`} width={200} height={200} className="rounded-md object-cover aspect-video w-full" />
                                            <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(index, field.onChange)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                    {imagePreviews.length < MAX_IMAGES && (
                                        <label className="flex flex-col items-center justify-center w-full h-full aspect-video rounded-md border-2 border-dashed cursor-pointer hover:bg-muted transition-colors">
                                            <div className="flex flex-col items-center justify-center text-center p-4">
                                                <UploadCloud className="w-8 h-8 mb-2 text-muted-foreground" />
                                                <p className="text-sm text-muted-foreground">Upload Images</p>
                                                <p className="text-xs text-muted-foreground">({MAX_IMAGES - imagePreviews.length} remaining)</p>
                                            </div>
                                            <input type="file" className="hidden" multiple accept="image/png, image/jpeg, image/webp" onChange={(e) => handleImageChange(e, field.onChange as any)} />
                                        </label>
                                    )}
                                </div>
                            </FormControl>
                            <FormDescription>Upload up to {MAX_IMAGES} high-quality images of the project.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid md:grid-cols-2 gap-8">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Project Title</FormLabel>
                            <FormControl><Input placeholder="e.g. Royal Heights Apartments" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="developer" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Developer / Builder</FormLabel>
                            <FormControl><Input placeholder="e.g. Ridhi Sidhi Builders" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
                
                 <div className="grid md:grid-cols-2 gap-8">
                     <FormField control={form.control} name="projectType" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Project Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="Colony">Colony</SelectItem>
                                    <SelectItem value="Apartments">Apartments</SelectItem>
                                    <SelectItem value="Commercial">Commercial</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                     <FormField control={form.control} name="status" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Project Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="Pre-launch">Pre-launch</SelectItem>
                                    <SelectItem value="Under Construction">Under Construction</SelectItem>
                                    <SelectItem value="Ready to Move">Ready to Move</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>

                <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl><Input placeholder="e.g. Near Sukhadia Circle, Suratgarh Road" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl><Textarea placeholder="Detailed description of the project..." className="min-h-[150px]" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                
                <FormField control={form.control} name="amenities" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Amenities</FormLabel>
                        <FormControl><Textarea placeholder="e.g. Clubhouse, Swimming Pool, Gym, 24/7 Security" {...field} /></FormControl>
                        <FormDescription>Comma-separated list of amenities.</FormDescription>
                        <FormMessage />
                    </FormItem>
                )} />

                <div className="grid md:grid-cols-2 gap-8">
                     <FormField control={form.control} name="reraNumber" render={({ field }) => (
                        <FormItem>
                            <FormLabel>RERA Number (Optional)</FormLabel>
                            <FormControl><Input placeholder="e.g. RAJ/P/2024/1234" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                     <FormField control={form.control} name="brochure" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Project Brochure (PDF, Optional)</FormLabel>
                            <FormControl><Input type="file" accept=".pdf" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>

                <Button type="submit" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Submitting...</> : "Submit New Launch"}
                </Button>
            </form>
        </Form>
    );
}
