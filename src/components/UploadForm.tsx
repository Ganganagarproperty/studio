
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useState, useTransition } from "react";
import { generateCaptionAction } from "@/lib/actions";
import { Sparkles, Trash2, UploadCloud } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRouter } from "next/navigation";
import { Switch } from "./ui/switch";
import { db, storage } from "@/lib/firebase";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const MAX_IMAGES = 3;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const uploadFormSchema = z.object({
  type: z.enum(["sale", "rent"], {
    required_error: "You need to select a listing type.",
  }),
  propertyType: z.string().min(1, { message: "Please select a property type." }),
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }).max(1000, "Description is too long."),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  address: z.string().min(5, { message: "Address is required." }),
  bedrooms: z.coerce.number().min(0).max(10),
  bathrooms: z.coerce.number().min(0).max(10),
  area: z.coerce.number().min(1, "Area must be a positive number."),
  keyFeatures: z.string().min(5, { message: "Please list at least one key feature." }),
  images: z
    .array(z.instanceof(File))
    .min(1, "Please upload at least one image.")
    .max(MAX_IMAGES, `You can upload a maximum of ${MAX_IMAGES} images.`)
    .refine(
      (files) => files.every((file) => file.size <= MAX_FILE_SIZE),
      `Each image size must be less than 10MB.`
    ),
  isHotDeal: z.boolean().default(false),
});

type UploadFormValues = z.infer<typeof uploadFormSchema>;

const propertyTypes = [
  'Apartment', 
  'House', 
  'Villa', 
  'Land', 
  'Plot',
  'Office Space', 
  'Shop/Retail', 
  'Warehouse', 
  'Farm House', 
  'PG/Hostel For Girls', 
  'PG/Hostel For Boys'
];


export function UploadForm() {
  const { toast } = useToast();
  const [isGenerating, startGeneratingTransition] = useTransition();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const { user } = useAppStore();
  const router = useRouter();

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      type: "sale",
      propertyType: "",
      title: "",
      description: "",
      price: 0,
      address: "",
      bedrooms: 0,
      bathrooms: 0,
      area: 0,
      keyFeatures: "",
      images: [],
      isHotDeal: false,
    },
    mode: "onChange",
  });

  const propertyType = form.watch("propertyType");
  const showResidentialFields = [
    'Apartment', 
    'House', 
    'Villa', 
    'Farm House', 
    'PG/Hostel For Girls', 
    'PG/Hostel For Boys'
  ].includes(propertyType);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, fieldChange: (files: File[]) => void) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const currentFiles = form.getValues('images') || [];

    if (files.length + currentFiles.length > MAX_IMAGES) {
      toast({
        variant: 'destructive',
        title: 'Too many images',
        description: `You can only upload up to ${MAX_IMAGES} images.`,
      });
      return;
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        toast({
          variant: 'destructive',
          title: 'Image too large',
          description: `"${file.name}" exceeds the 10MB size limit.`,
        });
        return;
      }
    }

    const newFiles = [...currentFiles, ...files];
    fieldChange(newFiles);

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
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

  const handleGenerateDescription = () => {
    const propertyType = form.getValues("propertyType");
    const keyFeatures = form.getValues("keyFeatures");
    const imageFile = form.getValues("images")?.[0];

    if (!propertyType || !keyFeatures || !imageFile) {
        toast({
            variant: "destructive",
            title: "Missing Information",
            description: "Please provide a property type, key features, and at least one image to generate a description.",
        });
        return;
    }

    startGeneratingTransition(async () => {
        const formData = new FormData();
        formData.append('propertyType', propertyType);
        formData.append('keyFeatures', keyFeatures);
        formData.append('image', imageFile);

        const result = await generateCaptionAction(formData);

        if (result.error) {
            toast({
                variant: "destructive",
                title: "Generation Failed",
                description: result.error,
            });
        } else if (result.caption) {
            form.setValue("description", result.caption, { shouldValidate: true });
            toast({
                title: "Description Generated!",
                description: "The AI has crafted a new description for your property.",
            });
        }
    });
  };

  async function onSubmit(data: UploadFormValues) {
    if (!user) {
        toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to submit a property." });
        return;
    }

    setIsSubmitting(true);
    
    try {
        const imageUrls = await Promise.all(
            data.images.map(async (image) => {
                const storageRef = ref(storage, `properties/${user.uid}/${Date.now()}-${image.name}`);
                await uploadBytes(storageRef, image);
                return getDownloadURL(storageRef);
            })
        );
        
        const featuresArray = data.keyFeatures.split(',').map(f => f.trim());

        const { images, keyFeatures, ...propertyData } = data;
        
        const docData = {
            ...propertyData,
            userId: user.uid,
            images: imageUrls,
            features: featuresArray,
            createdAt: Timestamp.now(),
        };

        await addDoc(collection(db, "properties"), docData);

        toast({
            title: "Property Submitted!",
            description: "Your property has been listed successfully.",
        });
        form.reset();
        setImagePreviews([]);
        router.push('/');

    } catch (error: any) {
        console.error("Submission error:", error);
        toast({
            variant: "destructive",
            title: "An Unexpected Error Occurred",
            description: error.message || "Please check the console and try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="images"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Images</FormLabel>
              <FormControl>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {imagePreviews.map((src, index) => (
                    <div key={index} className="relative group">
                      <Image src={src} alt={`Preview ${index + 1}`} width={200} height={200} className="rounded-md object-cover aspect-square w-full" />
                      <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(index, field.onChange)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Remove image</span>
                      </Button>
                    </div>
                  ))}
                  {imagePreviews.length < MAX_IMAGES && (
                    <label className="flex flex-col items-center justify-center w-full h-full aspect-square rounded-md border-2 border-dashed border-muted-foreground/50 cursor-pointer hover:bg-muted/50 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, WebP (Max 10MB)</p>
                      </div>
                      <input type="file" className="hidden" multiple accept="image/png, image/jpeg, image/webp" onChange={(e) => handleImageChange(e, field.onChange)} />
                    </label>
                  )}
                </div>
              </FormControl>
              <FormDescription>Upload 1 to {MAX_IMAGES} images. The first image will be the main one.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-8">
                <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Property Title</FormLabel>
                    <FormControl><Input placeholder="e.g. Modern Villa with Pool" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl><Input placeholder="e.g. Sadhbhawna Nagar, Ganganagar" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem className="space-y-3">
                    <FormLabel>Listing Type</FormLabel>
                    <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                            <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="sale" /></FormControl>
                                <FormLabel className="font-normal">For Sale</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="rent" /></FormControl>
                                <FormLabel className="font-normal">For Rent</FormLabel>
                            </FormItem>
                        </RadioGroup>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Price (in INR)</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g. 4500000" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )} />
            </div>
            <div className="space-y-8">
                 <FormField
                    control={form.control}
                    name="propertyType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Property Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a property type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {propertyTypes.map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                 <div className={cn(
                    "grid gap-4",
                    showResidentialFields ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1"
                  )}>
                    {showResidentialFields && (
                      <FormField control={form.control} name="bedrooms" render={({ field }) => (
                          <FormItem>
                          <FormLabel>Bedrooms</FormLabel>
                          <FormControl><Input type="number" placeholder="e.g. 3" {...field} /></FormControl>
                          <FormMessage />
                          </FormItem>
                      )} />
                    )}
                    {showResidentialFields && (
                      <FormField control={form.control} name="bathrooms" render={({ field }) => (
                          <FormItem>
                          <FormLabel>Bathrooms</FormLabel>
                          <FormControl><Input type="number" placeholder="e.g. 2" {...field} /></FormControl>
                          <FormMessage />
                          </FormItem>
                      )} />
                    )}
                    <FormField control={form.control} name="area" render={({ field }) => (
                        <FormItem className={cn(showResidentialFields && "col-span-1 sm:col-span-3")}>
                        <FormLabel>Area (sqft)</FormLabel>
                        <FormControl><Input type="number" placeholder="e.g. 1500" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )} />
                 </div>
                <FormField control={form.control} name="keyFeatures" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Key Features</FormLabel>
                    <FormControl><Textarea placeholder="e.g. Swimming Pool, Garden, Modern Kitchen, 2-Car Garage" {...field} /></FormControl>
                    <FormDescription>Comma-separated list of features. Used for AI generation.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )} />
            </div>
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Description</FormLabel>
                <Button type="button" variant="outline" size="sm" onClick={handleGenerateDescription} disabled={isGenerating}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  {isGenerating ? 'Generating...' : 'Generate with AI'}
                </Button>
              </div>
              <FormControl><Textarea placeholder="Describe your property..." className="min-h-[120px]" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
            control={form.control}
            name="isHotDeal"
            render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 bg-card">
                <div className="space-y-0.5">
                <FormLabel>
                    Mark as Hot Deal
                </FormLabel>
                <FormDescription>
                    Hot deals are featured prominently on the homepage.
                </FormDescription>
                </div>
                <FormControl>
                <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                />
                </FormControl>
            </FormItem>
            )}
        />

        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Property'}
        </Button>
      </form>
    </Form>
  );
}
