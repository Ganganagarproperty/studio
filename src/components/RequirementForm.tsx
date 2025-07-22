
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send } from "lucide-react";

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
];

const requirementSchema = z.object({
  name: z.string().min(2, "Please enter your name."),
  phone: z.string().optional(),
  listingType: z.enum(["sale", "rent"]),
  propertyType: z.string().min(1, "Please select a property type."),
  bedrooms: z.string().default('any'),
  budget: z.string().min(3, "Please specify your budget."),
  location: z.string().min(3, "Please enter a preferred location."),
  message: z.string().optional(),
});

type RequirementFormValues = z.infer<typeof requirementSchema>;

export function RequirementForm() {
  const { toast } = useToast();

  const form = useForm<RequirementFormValues>({
    resolver: zodResolver(requirementSchema),
    defaultValues: {
      name: "",
      phone: "",
      listingType: "sale",
      propertyType: "",
      bedrooms: "any",
      budget: "",
      location: "",
      message: "",
    },
    mode: "onChange",
  });

  function onSubmit(data: RequirementFormValues) {
    const { name, phone, listingType, propertyType, bedrooms, budget, location, message } = data;
    
    const formattedMessage = `
*New Property Requirement*

*Name:* ${name}
*Phone:* ${phone || 'Not Provided'}
*Looking to:* ${listingType === 'sale' ? 'Buy' : 'Rent'}
*Property Type:* ${propertyType}
*Bedrooms:* ${bedrooms === 'any' ? 'Any' : `${bedrooms}+`}
*Budget:* ${budget}
*Preferred Location:* ${location}

*Additional Message:*
${message || 'None'}
    `.trim();

    const whatsappUrl = `https://wa.me/919414876196?text=${encodeURIComponent(formattedMessage)}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    
    toast({
      title: "Redirecting to WhatsApp",
      description: "Your requirement message has been prepared.",
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="e.g. John Doe" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem>
                    <FormLabel>Contact Number (Optional)</FormLabel>
                    <FormControl><Input placeholder="e.g. 9876543210" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
        </div>

        <FormField control={form.control} name="listingType" render={({ field }) => (
            <FormItem className="space-y-3">
                <FormLabel>I am looking to...</FormLabel>
                <FormControl>
                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                        <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl><RadioGroupItem value="sale" /></FormControl>
                            <FormLabel className="font-normal">Buy a Property</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl><RadioGroupItem value="rent" /></FormControl>
                            <FormLabel className="font-normal">Rent a Property</FormLabel>
                        </FormItem>
                    </RadioGroup>
                </FormControl>
                <FormMessage />
            </FormItem>
        )} />

        <div className="grid md:grid-cols-2 gap-8">
            <FormField control={form.control} name="propertyType" render={({ field }) => (
                <FormItem>
                    <FormLabel>Type of Property</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select a property type" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {propertyTypes.map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="bedrooms" render={({ field }) => (
                <FormItem>
                    <FormLabel>Bedrooms</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="any">Any</SelectItem>
                            <SelectItem value="1">1+ BHK</SelectItem>
                            <SelectItem value="2">2+ BHK</SelectItem>
                            <SelectItem value="3">3+ BHK</SelectItem>
                            <SelectItem value="4">4+ BHK</SelectItem>
                            <SelectItem value="5">5+ BHK</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )} />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            <FormField control={form.control} name="budget" render={({ field }) => (
                <FormItem>
                    <FormLabel>My Budget Is</FormLabel>
                    <FormControl><Input placeholder="e.g. ₹30 Lakhs - ₹40 Lakhs" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="location" render={({ field }) => (
                <FormItem>
                    <FormLabel>Preferred Location</FormLabel>
                    <FormControl><Input placeholder="e.g. Jawahar Nagar, Ridhisidhi" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
        </div>

        <FormField control={form.control} name="message" render={({ field }) => (
            <FormItem>
                <FormLabel>Other Requirements</FormLabel>
                <FormControl><Textarea placeholder="Tell us about any other specific needs, like 'must be on the ground floor' or 'need a large garden'." className="min-h-[120px]" {...field} /></FormControl>
                <FormDescription>Share any other details that can help us find the right property for you.</FormDescription>
                <FormMessage />
            </FormItem>
        )} />

        <Button type="submit" size="lg">
          <Send className="mr-2 h-4 w-4" /> Send Requirement
        </Button>
      </form>
    </Form>
  );
}
