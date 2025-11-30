import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { specialties, locations, emrSystems } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { createProfile } from "@/lib/api";
import { useMutation } from "@tanstack/react-query";

const profileSchema = z.object({
  role: z.enum(["Physician", "NP"]),
  fullName: z.string().min(2, "Name is required"),
  specialty: z.string().min(1, "Specialty is required"),
  location: z.string().min(1, "Location is required"),
  emrSystems: z.array(z.string()).min(1, "Select at least one EMR"),
  deaNumber: z.string().min(1, "DEA Number is required"),
  yearsExperience: z.coerce.number().min(0),
  bio: z.string().min(10, "Tell us a bit about yourself"),
  collaborationType: z.enum(["Remote", "On-site", "Hybrid"]),
  hasDea: z.boolean().default(true),
});

export default function Profile() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      role: "Physician",
      fullName: "",
      bio: "",
      emrSystems: [],
      yearsExperience: 0,
      deaNumber: "",
      collaborationType: "Hybrid",
      hasDea: true,
    },
  });

  const createProfileMutation = useMutation({
    mutationFn: createProfile,
    onSuccess: (profile) => {
      toast({
        title: "Profile Created Successfully",
        description: "Your credentials have been verified. Finding matches...",
      });
      // Store profile ID in localStorage for demo purposes
      localStorage.setItem("currentProfileId", profile.id.toString());
      localStorage.setItem("currentProfileRole", profile.role);
      setLocation("/matches");
    },
    onError: (error: Error) => {
      toast({
        title: "Error Creating Profile",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    createProfileMutation.mutate(values);
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Create Your Professional Profile</h1>
        <p className="text-muted-foreground mt-2">Complete your profile to find the perfect collaborative partner.</p>
      </div>

      <Tabs defaultValue="Physician" onValueChange={(val) => form.setValue("role", val as "Physician" | "NP")} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 h-14 p-1">
          <TabsTrigger value="Physician" className="h-full text-lg data-[state=active]:bg-white data-[state=active]:shadow-md" data-testid="tab-physician">I am a Physician</TabsTrigger>
          <TabsTrigger value="NP" className="h-full text-lg data-[state=active]:bg-white data-[state=active]:shadow-md" data-testid="tab-np">I am a Nurse Practitioner</TabsTrigger>
        </TabsList>

        <Card className="border-none shadow-lg bg-white/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Professional Details</CardTitle>
            <CardDescription>
              Your information will be used to match you with compatible partners.
              <br />
              <span className="text-secondary flex items-center gap-1 mt-2 font-medium">
                <CheckCircle className="h-4 w-4" /> Credentials verified via CredentialMate API
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Dr. Jane Doe" {...field} data-testid="input-fullname" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="deaNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>DEA Number (for verification)</FormLabel>
                        <FormControl>
                          <Input placeholder="AB1234567" {...field} data-testid="input-dea" />
                        </FormControl>
                        <FormDescription>We verify this securely.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="specialty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Specialty</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-specialty">
                              <SelectValue placeholder="Select a specialty" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {specialties.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Location</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-location">
                              <SelectValue placeholder="Select a location" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {locations.map((l) => (
                              <SelectItem key={l} value={l}>{l}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="collaborationType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Collaboration Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-collaboration">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Remote">Remote</SelectItem>
                          <SelectItem value="On-site">On-site</SelectItem>
                          <SelectItem value="Hybrid">Hybrid</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emrSystems"
                  render={() => (
                    <FormItem>
                      <div className="mb-4">
                        <FormLabel className="text-base">EMR Proficiency</FormLabel>
                        <FormDescription>Select the EMR systems you are comfortable using.</FormDescription>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {emrSystems.map((item) => (
                          <FormField
                            key={item}
                            control={form.control}
                            name="emrSystems"
                            render={({ field }) => {
                              return (
                                <FormItem
                                  key={item}
                                  className="flex flex-row items-start space-x-3 space-y-0"
                                >
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(item)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...field.value, item])
                                          : field.onChange(
                                              field.value?.filter(
                                                (value) => value !== item
                                              )
                                            )
                                      }}
                                      data-testid={`checkbox-emr-${item.toLowerCase().replace(/\s+/g, '-')}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">
                                    {item}
                                  </FormLabel>
                                </FormItem>
                              )
                            }}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="yearsExperience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Years of Experience</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} {...field} data-testid="input-experience" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Professional Bio</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Briefly describe your practice style and what you are looking for in a collaborator..."
                          className="min-h-[100px]"
                          {...field}
                          data-testid="textarea-bio"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4">
                  <Button type="submit" size="lg" className="w-full" disabled={createProfileMutation.isPending} data-testid="button-submit">
                    {createProfileMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying & Creating Profile...
                      </>
                    ) : (
                      "Create Profile & Find Matches"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}
