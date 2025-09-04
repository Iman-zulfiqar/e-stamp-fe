import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, User, FileText, Stamp, CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCreateApplication } from "@/queries/applications";

const applicationSchema = z.object({
  // Applicant Through
  applicantType: z.enum(["self", "agent"], {
    required_error: "Please select applicant type",
  }),

  // Agent Details (conditional)
  agentName: z.string().min(1, "Agent name is required").optional(),
  agentCNIC: z
    .string()
    .min(13, "Agent CNIC must be 13 digits")
    .max(15, "Agent CNIC too long")
    .optional(),
  agentContact: z
    .string()
    .min(10, "Agent contact must be at least 10 digits")
    .optional(),
  agentEmail: z.string().email("Please enter a valid agent email").optional(),

  // Applicant Information
  applicantName: z.string().min(2, "Name must be at least 2 characters"),
  applicantCNIC: z
    .string()
    .min(13, "CNIC must be 13 digits")
    .max(15, "CNIC too long"),
  relation: z.string().min(1, "Please select relation"),
  relationName: z.string().min(2, "Relation name is required"),
  applicantContact: z.string().min(10, "Contact must be at least 10 digits"),
  applicantEmail: z.string().email("Please enter a valid email"),
  applicantAddress: z
    .string()
    .min(10, "Address must be at least 10 characters"),

  // Stamp Details
  purpose: z.string().min(1, "Please select purpose"),
  othersChecked: z.boolean().optional(),
  serialNumber: z.string().min(1, "Please select serial number"),
  denomination: z.string().min(1, "Please select denomination"),
  numStamps: z.string().min(1, "Number of stamps is required"),
  date: z.date({
    required_error: "Please select stamp date",
  }),
  reason: z.string().min(10, "Reason must be at least 10 characters"),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

export default function SubmitApplication() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const use_application = useCreateApplication();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(
      applicationSchema.refine(
        (data) => {
          if (data.applicantType === "agent") {
            return (
              data.agentName &&
              data.agentCNIC &&
              data.agentContact &&
              data.agentEmail
            );
          }
          return true;
        },
        {
          message: "All agent fields are required when applying through agent",
          path: ["agentName"],
        }
      )
    ),
    defaultValues: {
      applicantType: "self",
      othersChecked: false,
    },
  });

  const applicantType = watch("applicantType");
  const othersChecked = watch("othersChecked");
  const stampDate = watch("date");

  const onSubmit = async (data: ApplicationFormData) => {
    const submitData = {
      applicantType: data.applicantType,
      agentName: data.agentName,
      agentCNIC: data.agentCNIC,
      agentContact: data.agentContact,

      agentEmail: data.agentEmail,
      applicantName: data.applicantName,
      applicantCNIC: data.applicantCNIC,
      relation: data.relation,
      relationName: data.relationName,
      applicantContact: data.applicantContact,
      applicantEmail: data.applicantEmail,
      applicantAddress: data.applicantAddress,
      purpose: data.purpose,
      othersChecked: data.othersChecked,
      serialNumber: data.serialNumber,
      denomination: data.denomination,
      numStamps: data.numStamps,
      date: data.date,
      reason: data.reason,
    };
    use_application.mutate(submitData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/dashboard")}
              className="mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-xl font-bold text-gray-900">
              Submit New Application
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Applicant Through */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                Applicant Through
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={applicantType}
                onValueChange={(value) =>
                  setValue("applicantType", value as "self" | "agent")
                }
                className="flex space-x-8"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="self" id="self" />
                  <Label htmlFor="self">Self</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="agent" id="agent" />
                  <Label htmlFor="agent">Agent</Label>
                </div>
              </RadioGroup>
              {errors.applicantType && (
                <p className="text-sm text-destructive mt-2">
                  {errors.applicantType.message}
                </p>
              )}

              {applicantType === "agent" && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="agentName">Agent Name *</Label>
                    <Input
                      id="agentName"
                      placeholder="Enter agent name"
                      {...register("agentName")}
                      className={cn(
                        applicantType === "agent" &&
                          errors.agentName &&
                          "border-red-500 focus:border-red-500 focus:ring-red-500"
                      )}
                    />
                    {applicantType === "agent" && errors.agentName && (
                      <p className="text-sm text-destructive">
                        {errors.agentName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="agentCNIC">Agent CNIC *</Label>
                    <Input
                      id="agentCNIC"
                      placeholder="_____-_______-_"
                      maxLength={15}
                      {...register("agentCNIC")}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, "");
                        if (value.length >= 5)
                          value = value.slice(0, 5) + "-" + value.slice(5);
                        if (value.length >= 13)
                          value = value.slice(0, 13) + "-" + value.slice(13);
                        setValue("agentCNIC", value);
                      }}
                      className={cn(
                        applicantType === "agent" &&
                          errors.agentCNIC &&
                          "border-red-500 focus:border-red-500 focus:ring-red-500"
                      )}
                    />
                    {applicantType === "agent" && errors.agentCNIC && (
                      <p className="text-sm text-destructive">
                        {errors.agentCNIC.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="agentContact">Agent Contact *</Label>
                    <Input
                      id="agentContact"
                      placeholder="+92-000-0000000"
                      maxLength={16}
                      {...register("agentContact")}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, "");
                        if (value.startsWith("92")) {
                          value = "+92-" + value.slice(2);
                        } else if (value.startsWith("0")) {
                          value = "+92-" + value.slice(1);
                        } else if (!value.startsWith("+92")) {
                          value = "+92-" + value;
                        }
                        if (value.length >= 7)
                          value = value.slice(0, 7) + "-" + value.slice(7);
                        setValue("agentContact", value);
                      }}
                      className={cn(
                        applicantType === "agent" &&
                          errors.agentContact &&
                          "border-red-500 focus:border-red-500 focus:ring-red-500"
                      )}
                    />
                    {applicantType === "agent" && errors.agentContact && (
                      <p className="text-sm text-destructive">
                        {errors.agentContact.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="agentEmail">Agent Email *</Label>
                    <Input
                      id="agentEmail"
                      type="email"
                      placeholder="Enter agent email"
                      {...register("agentEmail")}
                      className={cn(
                        applicantType === "agent" &&
                          errors.agentEmail &&
                          "border-red-500 focus:border-red-500 focus:ring-red-500"
                      )}
                    />
                    {applicantType === "agent" && errors.agentEmail && (
                      <p className="text-sm text-destructive">
                        {errors.agentEmail.message}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Applicant Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Applicant Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter full name"
                    {...register("applicantName")}
                    className={cn(
                      errors.applicantName &&
                        "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                  />
                  {errors.applicantName && (
                    <p className="text-sm text-destructive">
                      {errors.applicantName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="cnic">CNIC *</Label>
                  <Input
                    id="cnic"
                    placeholder="_____-_______-_"
                    maxLength={15}
                    {...register("applicantCNIC")}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, "");
                      if (value.length >= 5)
                        value = value.slice(0, 5) + "-" + value.slice(5);
                      if (value.length >= 13)
                        value = value.slice(0, 13) + "-" + value.slice(13);
                      setValue("applicantCNIC", value);
                    }}
                    className={cn(
                      errors.applicantCNIC &&
                        "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                  />
                  {errors.applicantCNIC && (
                    <p className="text-sm text-destructive">
                      {errors.applicantCNIC.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="relation">Relation *</Label>
                  <Select
                    onValueChange={(value) => setValue("relation", value)}
                  >
                    <SelectTrigger
                      className={cn(
                        errors.relation && "border-red-500 focus:border-red-500"
                      )}
                    >
                      <SelectValue placeholder="Select Relation" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="d/o">D/O</SelectItem>
                      <SelectItem value="F/o">F/O</SelectItem>
                      <SelectItem value="guardain">Guardian</SelectItem>
                      <SelectItem value="h/o">H/O</SelectItem>
                      <SelectItem value="m/o">M/O</SelectItem>
                      <SelectItem value="Representative Form">
                        Representative Form
                      </SelectItem>
                      <SelectItem value="s/o">S/O</SelectItem>
                      <SelectItem value="w/o">W/O</SelectItem>
                      <SelectItem value="widow of">Widow of</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.relation && (
                    <p className="text-sm text-destructive">
                      {errors.relation.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="relationName">Relation Name *</Label>
                  <Input
                    id="relationName"
                    placeholder="Enter relation name"
                    {...register("relationName")}
                    className={cn(
                      errors.relationName &&
                        "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                  />
                  {errors.relationName && (
                    <p className="text-sm text-destructive">
                      {errors.relationName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="contact">Contact *</Label>
                  <Input
                    id="contact"
                    placeholder="+92-000-0000000"
                    maxLength={16}
                    {...register("applicantContact")}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, "");
                      if (value.startsWith("92")) {
                        value = "+92-" + value.slice(2);
                      } else if (value.startsWith("0")) {
                        value = "+92-" + value.slice(1);
                      } else if (!value.startsWith("+92")) {
                        value = "+92-" + value;
                      }
                      if (value.length >= 7)
                        value = value.slice(0, 7) + "-" + value.slice(7);
                      setValue("applicantContact", value);
                    }}
                    className={cn(
                      errors.applicantContact &&
                        "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                  />
                  {errors.applicantContact && (
                    <p className="text-sm text-destructive">
                      {errors.applicantContact.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email address"
                    {...register("applicantEmail")}
                    className={cn(
                      errors.applicantEmail &&
                        "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                  />
                  {errors.applicantEmail && (
                    <p className="text-sm text-destructive">
                      {errors.applicantEmail.message}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address *</Label>
                <Textarea
                  id="address"
                  placeholder="Enter complete address"
                  {...register("applicantAddress")}
                  className={cn(
                    errors.applicantAddress &&
                      "border-red-500 focus:border-red-500 focus:ring-red-500"
                  )}
                />
                {errors.applicantAddress && (
                  <p className="text-sm text-destructive">
                    {errors.applicantAddress.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Stamp Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Stamp className="h-5 w-5 mr-2" />
                Stamp Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="purpose">Purpose *</Label>
                  <Select onValueChange={(value) => setValue("purpose", value)}>
                    <SelectTrigger
                      className={cn(
                        errors.purpose && "border-red-500 focus:border-red-500"
                      )}
                    >
                      <SelectValue placeholder="Select Purpose" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="agreement">Agreement</SelectItem>
                      <SelectItem value="sale-deed">Sale Deed</SelectItem>
                      <SelectItem value="rent-agreement">
                        Rent Agreement
                      </SelectItem>
                      <SelectItem value="affidavit">Affidavit</SelectItem>
                      <SelectItem value="power-of-attorney">
                        Power of Attorney
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.purpose && (
                    <p className="text-sm text-destructive">
                      {errors.purpose.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="denomination">Denomination *</Label>
                  <Select
                    onValueChange={(value) => setValue("denomination", value)}
                  >
                    <SelectTrigger
                      className={cn(
                        errors.denomination &&
                          "border-red-500 focus:border-red-500"
                      )}
                    >
                      <SelectValue placeholder="Select denomination" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="50">Rs 50/-</SelectItem>
                      <SelectItem value="100">Rs 100/-</SelectItem>
                      <SelectItem value="300">Rs 300/-</SelectItem>
                      <SelectItem value="500">Rs 500/-</SelectItem>
                      <SelectItem value="1000">Rs 1000/-</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.denomination && (
                    <p className="text-sm text-destructive">
                      {errors.denomination.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="serialNumber">Serial Number *</Label>
                  <Select
                    onValueChange={(value) => setValue("serialNumber", value)}
                  >
                    <SelectTrigger
                      className={cn(
                        errors.serialNumber &&
                          "border-red-500 focus:border-red-500"
                      )}
                    >
                      <SelectValue placeholder="Select serial number" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto Generate</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.serialNumber && (
                    <p className="text-sm text-destructive">
                      {errors.serialNumber.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="numStamps">No. Of Stamps *</Label>
                  <Input
                    id="numStamps"
                    type="number"
                    placeholder="Enter number of stamps"
                    {...register("numStamps")}
                    className={cn(
                      errors.numStamps &&
                        "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                  />
                  {errors.numStamps && (
                    <p className="text-sm text-destructive">
                      {errors.numStamps.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="stampDate">Stamp Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !stampDate && "text-muted-foreground",
                          errors.date && "border-red-500 hover:border-red-500"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {stampDate ? (
                          format(stampDate, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={stampDate}
                        onSelect={(date) => setValue("date", date as Date)}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.date && (
                    <p className="text-sm text-destructive">
                      {errors.date.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="others"
                  checked={othersChecked}
                  onCheckedChange={(checked) =>
                    setValue("othersChecked", checked as boolean)
                  }
                />
                <Label htmlFor="others">Others</Label>
              </div>

              <div>
                <Label htmlFor="reason">Reason *</Label>
                <Textarea
                  id="reason"
                  placeholder="Enter detailed reason for stamp requirement"
                  rows={4}
                  {...register("reason")}
                  className={cn(
                    errors.reason &&
                      "border-red-500 focus:border-red-500 focus:ring-red-500"
                  )}
                />
                {errors.reason && (
                  <p className="text-sm text-destructive">
                    {errors.reason.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
