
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useState, useTransition, useEffect } from "react";
import { addPropertyAction, checkUserStatus, updatePropertyAction } from "@/lib/actions";
import { Sparkles, Trash2, UploadCloud, AlertCircle, Loader2 } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRouter } from "next/navigation";
import { Switch } from "./ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/use-translation";
import { Skeleton } from "./ui/skeleton";
import { Card, CardContent } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import type { Property } from "@/lib/types";
import { Label } from "./ui/label";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

const MAX_IMAGES = 3;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// This schema is for form validation, the action will receive a different type.
const getUploadFormSchema = (isEditMode: boolean, isPremium: boolean) => z.object({
  type: z.enum(["sale", "rent"], {
    required_error: "You need to select a listing type.",
  }),
  propertyType: z.string().min(1, { message: "Please select a property type." }),
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }).max(1000, "Description is too long."),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  pricePerSqft: z.coerce.number().optional(),
  priceInputMode: z.enum(["total", "perSqft"]).default('total'),
  priceOnRequest: z.boolean().default(false),
  isNegotiable: z.boolean().default(false),
  address: z.string().min(5, { message: "Address is required." }),
  bedrooms: z.coerce.number().min(0).max(10),
  bathrooms: z.coerce.number().min(0).max(10),
  area: z.coerce.number().min(1, { message: "Area must be a positive number." }),
  length: z.coerce.number().optional(),
  width: z.coerce.number().optional(),
  areaInputMode: z.enum(["sqft", "dimensions"]).default('sqft'),
  keyFeatures: z.string().min(5, { message: "Please list at least one key feature." }),
  images: (isEditMode && isPremium)
    ? z.array(z.instanceof(File))
        .max(MAX_IMAGES, `You can upload a maximum of ${MAX_IMAGES} images.`)
        .refine(
          (files) => files.every((file) => file.size <= MAX_FILE_SIZE),
          `Each image size must be less than 10MB.`
        )
        .optional()
    : z
        .array(z.instanceof(File))
        .min(1, "Please upload at least one image.")
        .max(MAX_IMAGES, `You can upload a maximum of ${MAX_IMAGES} images.`)
        .refine(
          (files) => files.every((file) => file.size <= MAX_FILE_SIZE),
          `Each image size must be less than 10MB.`
        ),
  isHotDeal: z.boolean().default(false),
  videoUrl: z.string().trim().max(500).optional().default('').refine(
    (v) => !v || /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|instagram\.com)\//i.test(v),
    { message: 'Video link sirf YouTube ya Instagram Reel ka hona chahiye.' }
  ),
}).superRefine((data, ctx) => {
  if (!data.priceOnRequest && !(data.price > 0)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['price'], message: 'Price daliye, ya "Ask for Price" wala option ON kijiye.' });
  }
});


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

export function UploadForm({ propertyToEdit }: { propertyToEdit?: Property }) {
  const { toast } = useToast();
  const [isGenerating, startGeneratingTransition] = useTransition();
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const [imagePreviews, setImagePreviews] = useState<string[]>(propertyToEdit?.images || []);
  const { user } = useAppStore();
  const router = useRouter();
  const { t } = useTranslation();

  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [limitReached, setLimitReached] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);


  const isEditMode = !!propertyToEdit;
  const uploadFormSchema = getUploadFormSchema(isEditMode, isPremium);
  type UploadFormValues = z.infer<typeof uploadFormSchema>;

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      type: propertyToEdit?.type || "sale",
      propertyType: propertyToEdit?.propertyType || "",
      title: propertyToEdit?.title || "",
      description: propertyToEdit?.description || "",
      price: propertyToEdit?.price || 0,
      pricePerSqft: propertyToEdit?.pricePerSqft || undefined,
      priceInputMode: propertyToEdit?.priceInputMode || 'total',
      priceOnRequest: propertyToEdit?.priceOnRequest || false,
      isNegotiable: propertyToEdit?.isNegotiable || false,
      address: propertyToEdit?.address || "",
      bedrooms: propertyToEdit?.bedrooms || 0,
      bathrooms: propertyToEdit?.bathrooms || 0,
      area: propertyToEdit?.area || 0,
      length: propertyToEdit?.length || undefined,
      width: propertyToEdit?.width || undefined,
      areaInputMode: propertyToEdit?.areaInputMode || 'sqft',
      keyFeatures: propertyToEdit?.features?.join(', ') || "",
      images: [],
      isHotDeal: propertyToEdit?.isHotDeal || false,
      videoUrl: propertyToEdit?.videoUrl || "",
    },
    mode: "onChange",
  });

  const { watch, setValue } = form;
  const listingType = watch("type");
  const length = watch("length");
  const width = watch("width");
  const area = watch("area");
  const pricePerSqft = watch("pricePerSqft");
  const currentPriceInputMode = watch("priceInputMode");
  const priceOnRequest = watch("priceOnRequest");
  const currentAreaInputMode = watch("areaInputMode");

  useEffect(() => {
    if (isEditMode) {
      if (propertyToEdit.areaInputMode) setValue('areaInputMode', propertyToEdit.areaInputMode);
      if (propertyToEdit.priceInputMode) setValue('priceInputMode', propertyToEdit.priceInputMode);
    }
  }, [isEditMode, propertyToEdit, setValue]);


  useEffect(() => {
    if (currentAreaInputMode === 'dimensions' && length && width && length > 0 && width > 0) {
      setValue('area', length * width, { shouldValidate: true });
    }
  }, [length, width, currentAreaInputMode, setValue]);

  useEffect(() => {
    if (!priceOnRequest && listingType === 'sale' && currentPriceInputMode === 'perSqft' && pricePerSqft && area && pricePerSqft > 0 && area > 0) {
      setValue('price', pricePerSqft * area, { shouldValidate: true });
    }
  }, [pricePerSqft, area, listingType, currentPriceInputMode, priceOnRequest, setValue]);

  const propertyType = form.watch("propertyType");
  const showResidentialFields = [
    'Apartment', 
    'House', 
    'Villa', 
    'Farm House', 
    'PG/Hostel For Girls', 
    'PG/Hostel For Boys'
  ].includes(propertyType);


  useEffect(() => {
    const checkStatus = async () => {
        if (!user) {
            setIsCheckingStatus(false);
            return;
        }
        setIsCheckingStatus(true);
        const result = await checkUserStatus(user.uid);
        if (result.error) {
            toast({ variant: 'destructive', title: 'Error', description: result.error });
        } else {
            setLimitReached(result.hasReachedLimit ?? false);
            setIsPremium(result.isPremium ?? false);
        }
        setIsCheckingStatus(false);
    }
    checkStatus();
  }, [user, toast]);


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, fieldChange: (files: File[]) => void) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const currentFiles = form.getValues('images') || [];
    const existingPreviews = imagePreviews.length - currentFiles.length; // Handle existing images in edit mode

    if (files.length + currentFiles.length + existingPreviews > MAX_IMAGES) {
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
    console.log("Generate Description Clicked");
    toast({
        title: "AI Generation Placeholder",
        description: "This feature will be powered by an AI model in a future update."
    });
  };

  async function onSubmit(data: UploadFormValues) {
    if (!user) {
        toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to submit a property." });
        return;
    }

    startSubmittingTransition(async () => {
        try {
            const formData = new FormData();
            Object.entries(data).forEach(([key, value]) => {
                if (key === 'images' && Array.isArray(value)) {
                    (value as File[]).forEach((file, index) => {
                        formData.append(`image_${index}`, file);
                    });
                } else if (value !== undefined && value !== null) {
                    formData.append(key, String(value));
                }
            });

            if (isEditMode) {
                const result = await updatePropertyAction(propertyToEdit.id, formData, user.uid);
                if (result.error) {
                    toast({ variant: "destructive", title: "Update Failed", description: result.error });
                } else {
                    toast({ title: "Property Updated!", description: "Your property has been submitted for re-approval." });
                    router.push(`/my-properties`);
                }
            } else {
                const result = await addPropertyAction(formData, user.uid);

                if (result.error) {
                    toast({ variant: "destructive", title: "Submission Failed", description: result.error });
                } else {
                    toast({ title: result.success });
                    form.reset();
                    setImagePreviews([]);
                    if (!result.isPremium) {
                        setShowSuccessMessage(true);
                    } else {
                         router.push('/my-properties');
                    }
                }
            }
        } catch (error: any) {
            console.error("Client-side submission error:", error);
            toast({
                variant: "destructive",
                title: "An Unexpected Error Occurred",
                description: error.message || "Failed to prepare data for submission.",
            });
        }
    });
  }

  if (isCheckingStatus) {
      return (
        <Card className="p-8">
            <div className="flex items-center space-x-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </div>
        </Card>
      )
  }

  if (limitReached && !isEditMode) {
      return (
          <Card>
            <CardContent className="p-10 text-center">
                 <AlertCircle className="mx-auto h-16 w-16 text-destructive mb-4" />
                <h3 className="text-2xl font-headline font-bold text-destructive mb-2">{t('listingLimitReached')}</h3>
                <p className="text-muted-foreground">{t('listingLimitDesc')}</p>
            </CardContent>
          </Card>
      )
  }

  if (showSuccessMessage) {
    return (
        <Card>
            <CardContent className="p-10 text-center">
                <AlertCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
                <h3 className="text-2xl font-headline font-bold mb-2">Submission Received!</h3>
                <Alert>
                    <AlertTitle>What Happens Next?</AlertTitle>
                    <AlertDescription>
                        Your property is now pending review. It will be listed on our page within 12-24 hours after approval. If we find anything suspicious, we may decline the request. You can check the status on your 'My Properties' page.
                    </AlertDescription>
                </Alert>
                <Button onClick={() => router.push('/my-properties')} className="mt-6">View My Properties</Button>
            </CardContent>
        </Card>
    )
  }

  return (
    <>
      <Dialog open={isSubmitting}>
        <DialogContent
          className="sm:max-w-md"
          onInteractOutside={(e) => e.preventDefault()}
          hideCloseButton={true}
        >
          <DialogHeader>
            <DialogTitle>Uploading Property</DialogTitle>
            <DialogDescription>
              Your property details and images are being uploaded. Please do not close this window or navigate away.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
          </div>
        </DialogContent>
      </Dialog>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
           <FormField
              control={form.control}
              name="images"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t('propertyImages')}</FormLabel>
                   <FormControl>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {imagePreviews.map((src, index) => (
                                <div key={index} className="relative group">
                                    <Image src={src} alt={`Preview ${index + 1}`} width={200} height={200} className="rounded-md object-cover aspect-square w-full" />
                                    {isEditMode && isPremium && (
                                        <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(index, field.onChange as any)}>
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Remove image</span>
                                        </Button>
                                    )}
                                </div>
                            ))}
                            {imagePreviews.length < MAX_IMAGES && (!isEditMode || isPremium) && (
                                <label className="flex flex-col items-center justify-center w-full h-full aspect-square rounded-md border-2 border-dashed border-muted-foreground/50 cursor-pointer hover:bg-muted/50 transition-colors">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">{t('clickToUpload')}</span> or drag and drop</p>
                                        <p className="text-xs text-muted-foreground">{t('uploadDesc')}</p>
                                    </div>
                                    <input type="file" className="hidden" multiple accept="image/png, image/jpeg, image/webp" onChange={(e) => handleImageChange(e, field.onChange as any)} />
                                </label>
                            )}
                        </div>
                   </FormControl>
                  <FormDescription>{isEditMode && !isPremium ? "Image editing is a premium feature." : t('uploadImagesDesc').replace('{maxImages}', MAX_IMAGES.toString())}</FormDescription>
                  <FormMessage />
                  </FormItem>
              )}
            />
        
          
          <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-8">
                  <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem>
                      <FormLabel>{t('propertyTitle')}</FormLabel>
                      <FormControl><Input placeholder={t('titlePlaceholder')} {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={form.control} name="address" render={({ field }) => (
                      <FormItem>
                      <FormLabel>{t('address')}</FormLabel>
                      <FormControl><Input placeholder={t('addressPlaceholder')} {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={form.control} name="type" render={({ field }) => (
                      <FormItem className="space-y-3">
                      <FormLabel>{t('listingType')}</FormLabel>
                      <FormControl>
                          <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl><RadioGroupItem value="sale" /></FormControl>
                                  <FormLabel className="font-normal">{t('forSale')}</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl><RadioGroupItem value="rent" /></FormControl>
                                  <FormLabel className="font-normal">{t('forRent')}</FormLabel>
                              </FormItem>
                          </RadioGroup>
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )} />
                  
                  <FormField
                        control={form.control}
                        name="priceOnRequest"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={(checked) => {
                                            field.onChange(checked);
                                            if (checked) {
                                                setValue('price', 0, { shouldValidate: true });
                                                setValue('pricePerSqft', undefined);
                                            }
                                        }}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                        Ask for Price (rate nahi dikhana)
                                    </FormLabel>
                                    <FormDescription>
                                        ON karne par site par price ki jagah sirf "Ask" dikhega. Price bharna zaroori nahi rahega.
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />

                  {listingType === 'sale' ? (
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('priceInr')}</FormLabel>
                          <Tabs defaultValue={currentPriceInputMode} className="w-full" onValueChange={(value) => {
                            const mode = value as 'total' | 'perSqft';
                            setValue('priceInputMode', mode);
                          }}>
                            <TabsList className="grid w-full grid-cols-2">
                              <TabsTrigger value="total">{t('totalPrice')}</TabsTrigger>
                              <TabsTrigger value="perSqft">{t('perSqft')}</TabsTrigger>
                            </TabsList>
                            <TabsContent value="total" className="pt-4">
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="e.g. 4500000"
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                  disabled={priceOnRequest || currentPriceInputMode === 'perSqft'}
                                />
                              </FormControl>
                            </TabsContent>
                            <TabsContent value="perSqft" className="pt-4">
                              <FormField
                                control={form.control}
                                name="pricePerSqft"
                                render={({ field: perSqftField }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        placeholder={t('pricePerSqftPlaceholder')}
                                        {...perSqftField}
                                        value={perSqftField.value || ''}
                                        onChange={(e) => perSqftField.onChange(parseFloat(e.target.value) || undefined)}
                                        disabled={priceOnRequest}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TabsContent>
                          </Tabs>
                          {!priceOnRequest && currentPriceInputMode === 'perSqft' && field.value > 0 && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              {t('calculatedPrice')}: <span className="font-bold text-primary">₹{field.value.toLocaleString('en-IN')}</span>
                            </p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <FormField control={form.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('priceInr')}</FormLabel>
                        <FormControl><Input type="number" placeholder="e.g. 15000" {...field} value={field.value || ''} onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)} disabled={priceOnRequest} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  )}

                    <FormField
                        control={form.control}
                        name="isNegotiable"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                        Price is Negotiable
                                    </FormLabel>
                                    <FormDescription>
                                        Check this if you are open to negotiating the price.
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />
              </div>
              <div className="space-y-8">
                   <FormField
                      control={form.control}
                      name="propertyType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('propertyType')}</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder={t('selectPropertyType')} />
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
                            <FormLabel>{t('bedrooms')}</FormLabel>
                            <FormControl><Input type="number" placeholder="e.g. 3" {...field} value={field.value || ''} onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)} /></FormControl>
                            <FormMessage />
                            </FormItem>
                        )} />
                      )}
                      {showResidentialFields && (
                        <FormField control={form.control} name="bathrooms" render={({ field }) => (
                            <FormItem>
                            <FormLabel>{t('baths')}</FormLabel>
                            <FormControl><Input type="number" placeholder="e.g. 2" {...field} value={field.value || ''} onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)} /></FormControl>
                            <FormMessage />
                            </FormItem>
                        )} />
                      )}
                      <FormField
                        control={form.control}
                        name="area"
                        render={({ field }) => (
                            <FormItem className={cn(showResidentialFields && "sm:col-span-3")}>
                                <FormLabel>{t('area')}</FormLabel>
                                <Tabs defaultValue={currentAreaInputMode} className="w-full" onValueChange={(value) => {
                                  const mode = value as 'sqft' | 'dimensions';
                                  setValue('areaInputMode', mode);
                                }}>
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="sqft">{t('sqft')}</TabsTrigger>
                                        <TabsTrigger value="dimensions">{t('dimensions')}</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="sqft" className="pt-4">
                                        <FormControl>
                                            <Input 
                                                type="number" 
                                                placeholder="e.g. 1500" 
                                                {...field}
                                                value={field.value || ''}
                                                onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                                disabled={currentAreaInputMode === 'dimensions'}
                                            />
                                        </FormControl>
                                    </TabsContent>
                                    <TabsContent value="dimensions" className="pt-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="length"
                                                render={({ field: lengthField }) => (
                                                    <FormItem>
                                                        <FormLabel>{t('lengthFt')}</FormLabel>
                                                        <FormControl><Input type="number" placeholder="e.g. 50" {...lengthField} value={lengthField.value || ''} onChange={(e) => lengthField.onChange(parseFloat(e.target.value) || undefined)}/></FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="width"
                                                render={({ field: widthField }) => (
                                                    <FormItem>
                                                        <FormLabel>{t('widthFt')}</FormLabel>
                                                        <FormControl><Input type="number" placeholder="e.g. 30" {...widthField} value={widthField.value || ''} onChange={(e) => widthField.onChange(parseFloat(e.target.value) || undefined)}/></FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        {currentAreaInputMode === 'dimensions' && field.value > 0 && (
                                            <p className="mt-2 text-sm text-muted-foreground">
                                                {t('calculatedArea')}: <span className="font-bold text-primary">{field.value} {t('sqft')}</span>
                                            </p>
                                        )}
                                    </TabsContent>
                                </Tabs>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                   </div>
                  <FormField control={form.control} name="keyFeatures" render={({ field }) => (
                      <FormItem>
                      <FormLabel>{t('keyFeatures')}</FormLabel>
                      <FormControl><Textarea placeholder={t('featuresPlaceholder')} {...field} /></FormControl>
                      <FormDescription>{t('featuresDesc')}</FormDescription>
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
                  <FormLabel>{t('description')}</FormLabel>
                  <Button type="button" variant="outline" size="sm" onClick={handleGenerateDescription} disabled={isGenerating}>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isGenerating ? t('generating') : t('generateWithAi')}
                  </Button>
                </div>
                <FormControl><Textarea placeholder={t('descriptionPlaceholder')} className="min-h-[120px]" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {isPremium ? (
            <FormField
                control={form.control}
                name="isHotDeal"
                render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 bg-card">
                    <div className="space-y-0.5">
                    <FormLabel className="text-base">
                        {t('markAsHotDeal')}
                    </FormLabel>
                    <FormDescription>
                        {t('hotDealDesc')}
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
          ) : (
            <div className="flex flex-row items-center justify-between rounded-lg border p-4 bg-card">
                <div className="space-y-0.5">
                    <label className="font-medium text-base">{t('markAsHotDeal')}</label>
                    <p className="text-sm text-muted-foreground">{t('hotDealInquiry')}</p>
                </div>
                <Button asChild>
                    <a href={`https://wa.me/919414876196?text=${encodeURIComponent("Hello, I'm interested in listing my property as a Hot Deal.")}`} target="_blank" rel="noopener noreferrer">
                        {t('contactUs')}
                    </a>
                </Button>
            </div>
          )}


          <FormField control={form.control} name="videoUrl" render={({ field }) => (
            <FormItem>
              <FormLabel>Property Video Link (YouTube / Instagram Reel) — optional</FormLabel>
              <FormControl><Input placeholder="https://youtube.com/watch?v=... ya https://instagram.com/reel/..." {...field} /></FormControl>
              <FormDescription>Video pehle YouTube ya Instagram par upload karke uska link yaha paste karein. Khali chhod sakte hain.</FormDescription>
              <FormMessage />
            </FormItem>
          )} />

          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? (isEditMode ? t('saving') : t('submitting')) : (isEditMode ? t('saveChanges') : t('submitProperty'))}
          </Button>
        </form>
      </Form>
    </>
  );
}

    