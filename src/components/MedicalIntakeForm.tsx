import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Activity } from "lucide-react";

const medicalIntakeSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100),
  age: z.number().min(1).max(120),
  gender: z.enum(["male", "female", "other"]),
  smoking: z.enum(["yes", "no", "occasionally"]),
  alcohol: z.enum(["yes", "no", "occasionally"]),
  heartDisease: z.enum(["yes", "no", "not_sure"]),
  diabetes: z.enum(["yes", "no", "not_sure"]),
  highBloodPressure: z.enum(["yes", "no", "not_sure"]),
  takingMedication: z.boolean(),
  medicationDetails: z.string().optional(),
  recentSymptoms: z.boolean(),
  symptomDetails: z.string().optional(),
  allergies: z.boolean(),
  allergyDetails: z.string().optional(),
  familyHistory: z.enum(["yes", "no", "not_sure"]),
  activityLevel: z.enum(["sedentary", "moderate", "active"]),
  wearsGlasses: z.boolean(),
  consentToScan: z.boolean().refine((val) => val === true, {
    message: "You must consent to proceed with the analysis",
  }),
});

export type MedicalIntakeData = z.infer<typeof medicalIntakeSchema>;

interface MedicalIntakeFormProps {
  onComplete: (data: MedicalIntakeData) => void;
}

export const MedicalIntakeForm = ({ onComplete }: MedicalIntakeFormProps) => {
  const form = useForm<MedicalIntakeData>({
    resolver: zodResolver(medicalIntakeSchema),
    defaultValues: {
      fullName: "",
      age: 0,
      gender: "male",
      smoking: "no",
      alcohol: "no",
      heartDisease: "not_sure",
      diabetes: "not_sure",
      highBloodPressure: "not_sure",
      takingMedication: false,
      medicationDetails: "",
      recentSymptoms: false,
      symptomDetails: "",
      allergies: false,
      allergyDetails: "",
      familyHistory: "not_sure",
      activityLevel: "moderate",
      wearsGlasses: false,
      consentToScan: false,
    },
  });

  const watchTakingMedication = form.watch("takingMedication");
  const watchRecentSymptoms = form.watch("recentSymptoms");
  const watchAllergies = form.watch("allergies");

  const onSubmit = (data: MedicalIntakeData) => {
    onComplete(data);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-primary" />
          <CardTitle>Medical Information Form</CardTitle>
        </div>
        <CardDescription>
          Please provide accurate information to enhance diagnostic accuracy
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Personal Information</h3>
              
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age (years)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Enter your age" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="male" id="male" />
                          <Label htmlFor="male">Male</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="female" id="female" />
                          <Label htmlFor="female">Female</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="other" id="other" />
                          <Label htmlFor="other">Other</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Lifestyle */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Lifestyle</h3>
              
              <FormField
                control={form.control}
                name="smoking"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Do you smoke?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="smoking-yes" />
                          <Label htmlFor="smoking-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="smoking-no" />
                          <Label htmlFor="smoking-no">No</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="occasionally" id="smoking-occasionally" />
                          <Label htmlFor="smoking-occasionally">Occasionally</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alcohol"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Do you consume alcohol?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="alcohol-yes" />
                          <Label htmlFor="alcohol-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="alcohol-no" />
                          <Label htmlFor="alcohol-no">No</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="occasionally" id="alcohol-occasionally" />
                          <Label htmlFor="alcohol-occasionally">Occasionally</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activityLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lifestyle activity level</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col gap-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sedentary" id="sedentary" />
                          <Label htmlFor="sedentary">Sedentary (little or no exercise)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="moderate" id="moderate" />
                          <Label htmlFor="moderate">Moderate (exercise sometimes)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="active" id="active" />
                          <Label htmlFor="active">Active (exercise regularly)</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Medical History */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Medical History</h3>
              
              <FormField
                control={form.control}
                name="heartDisease"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Do you have a history of heart disease?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="heart-yes" />
                          <Label htmlFor="heart-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="heart-no" />
                          <Label htmlFor="heart-no">No</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="not_sure" id="heart-not-sure" />
                          <Label htmlFor="heart-not-sure">Not sure</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="diabetes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Do you have diabetes?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="diabetes-yes" />
                          <Label htmlFor="diabetes-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="diabetes-no" />
                          <Label htmlFor="diabetes-no">No</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="not_sure" id="diabetes-not-sure" />
                          <Label htmlFor="diabetes-not-sure">Not sure</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="highBloodPressure"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Do you have high blood pressure?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="bp-yes" />
                          <Label htmlFor="bp-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="bp-no" />
                          <Label htmlFor="bp-no">No</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="not_sure" id="bp-not-sure" />
                          <Label htmlFor="bp-not-sure">Not sure</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="familyHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Family history of heart disease (parents, grandparents, siblings)?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="family-yes" />
                          <Label htmlFor="family-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="family-no" />
                          <Label htmlFor="family-no">No</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="not_sure" id="family-not-sure" />
                          <Label htmlFor="family-not-sure">Not sure</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Current Health Status */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Current Health Status</h3>
              
              <FormField
                control={form.control}
                name="takingMedication"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Are you currently taking any medication?
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {watchTakingMedication && (
                <FormField
                  control={form.control}
                  name="medicationDetails"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Please mention medications</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="List your current medications"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="recentSymptoms"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Do you have any recent symptoms such as chest pain, shortness of breath, or dizziness?
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {watchRecentSymptoms && (
                <FormField
                  control={form.control}
                  name="symptomDetails"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Please describe your symptoms</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your symptoms in detail"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="allergies"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Do you have any allergies or chronic illnesses (like asthma, thyroid issues, etc.)?
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {watchAllergies && (
                <FormField
                  control={form.control}
                  name="allergyDetails"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Please specify</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="List your allergies or chronic illnesses"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Additional Information</h3>
              
              <FormField
                control={form.control}
                name="wearsGlasses"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Do you wear glasses or contact lenses during the scan?
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="consentToScan"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        I consent to facial scan and data analysis for research and awareness purposes *
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" size="lg">
              Continue to Photo Upload
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
