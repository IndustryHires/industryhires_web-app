"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Controller, useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { FormError, PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { MultiSelectChips } from "@/components/ui/multi-select-chips";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { registerAgency, registerCandidate, registerCompany } from "@/lib/api/auth";
import { errorText } from "@/lib/api/client";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { EMPLOYMENT_STATUS_OPTIONS } from "@/lib/profile-options";

type AccountRoleTab = "candidate" | "company" | "agency";
type OrgKind = Exclude<AccountRoleTab, "candidate">;

const roleHints: Record<AccountRoleTab, string> = {
  candidate: "Make a profile, add your resume and apply for jobs.",
  company:
    "For plants and factories that hire for themselves. After you register, send us one document so you can post jobs.",
  agency:
    "For agencies that hire for client companies. After you register, send us your registration documents so you can post jobs.",
};

/* ----------------------------- shared schema ----------------------------- */

const emailField = z
  .string()
  .trim()
  .min(1, "Enter an email address.")
  .email("Enter a valid email address.");

const mobileField = z
  .string()
  .trim()
  .min(8, "Enter a valid mobile number.")
  .max(20, "Mobile number must be 20 characters or fewer.");

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password must be 128 characters or fewer.");

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const candidateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Must be at least 2 characters.")
    .max(120, "Must be 120 characters or fewer."),
  phone: mobileField,
  email: emailField,
  password: passwordField,
  currentCity: z.string().trim().max(120, "Must be 120 characters or fewer."),
  preferredLocationIds: z.array(z.string()).max(20, "Select up to 20 locations."),
  departmentId: z.string(),
  designation: z.string().trim().max(120, "Must be 120 characters or fewer."),
  totalExperienceYears: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 60),
      "Enter experience between 0 and 60 years.",
    ),
  currentEmploymentStatus: z.enum(["", "EMPLOYED", "SERVING_NOTICE", "IMMEDIATELY_AVAILABLE"]),
});

type CandidateValues = z.infer<typeof candidateSchema>;

const orgSchema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(2, "Must be at least 2 characters.")
    .max(200, "Must be 200 characters or fewer."),
  contactPersonName: z
    .string()
    .trim()
    .min(2, "Must be at least 2 characters.")
    .max(120, "Must be 120 characters or fewer."),
  phone: mobileField,
  hrEmail: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || z.email().safeParse(v).success,
      "Enter a valid HR email address or leave blank.",
    ),
  email: emailField,
  password: passwordField,
  industryId: z.string().min(1, "Choose an industry."),
  address: z
    .string()
    .trim()
    .min(1, "Enter your plant or office address.")
    .max(500, "Must be 500 characters or fewer."),
  industrialAreaId: z.string().min(1, "Choose an estate."),
  website: z
    .string()
    .trim()
    .refine((v) => v === "" || isHttpUrl(v), "Enter a full URL, e.g. https://example.com."),
  description: z
    .string()
    .trim()
    .min(1, "Add a short description.")
    .max(5000, "Must be 5000 characters or fewer."),
  businessDetails: z.string().trim().max(5000, "Must be 5000 characters or fewer."),
});

type OrgValues = z.infer<typeof orgSchema>;

/* ------------------------------ shared pieces ----------------------------- */

function useTaxonomies() {
  return useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  });
}

function PasswordField({
  registration,
  error,
}: {
  registration: UseFormRegisterReturn;
  error?: string;
}) {
  return (
    <Field
      label="Password"
      htmlFor="register-password"
      hint="At least 8 characters."
      error={error}
      required
    >
      <PasswordInput
        id="register-password"
        autoComplete="new-password"
        aria-invalid={Boolean(error)}
        {...registration}
      />
    </Field>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-5 border-t border-border pt-7">
      <legend className="float-left mb-5 w-full text-xl font-bold">{title}</legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  );
}

function TermsAndSubmit({ loading, label }: { loading: boolean; label: string }) {
  return (
    <>
      <p className="text-sm text-text-secondary">
        By creating an account, you agree to our{" "}
        <Link href="/terms" className="link">
          Terms &amp; Conditions
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="link">
          Privacy &amp; Consent Policy
        </Link>
        .
      </p>

      <Button type="submit" loading={loading} className="w-full" size="lg">
        {label}
      </Button>
    </>
  );
}

function errorMessage(err: unknown) {
  return errorText(err, "We could not create your account. Please try again.");
}

/**
 * The API only lets verified accounts sign in, so a new user is sent to the login page,
 * which explains the confirmation email and offers to send it again.
 */
function useCompleteRegistration() {
  const router = useRouter();
  return (email: string) => {
    toast.success("Account created. Check your email to confirm it.");
    router.replace(`/login?verify=sent&email=${encodeURIComponent(email)}`);
  };
}

/* ---------------------------- candidate form ---------------------------- */

function CandidateRegisterForm() {
  const complete = useCompleteRegistration();
  const taxQuery = useTaxonomies();
  const tax = taxQuery.data;
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CandidateValues>({
    resolver: zodResolver(candidateSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      password: "",
      currentCity: "",
      preferredLocationIds: [],
      departmentId: "",
      designation: "",
      totalExperienceYears: "",
      currentEmploymentStatus: "",
    },
  });

  async function onSubmit(values: CandidateValues) {
    setServerError(null);
    try {
      await registerCandidate({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        phone: values.phone,
        currentCity: values.currentCity || undefined,
        preferredLocationIds: values.preferredLocationIds.length
          ? values.preferredLocationIds
          : undefined,
        departmentId: values.departmentId || undefined,
        designation: values.designation || undefined,
        totalExperienceYears:
          values.totalExperienceYears !== "" ? Number(values.totalExperienceYears) : undefined,
        currentEmploymentStatus: values.currentEmploymentStatus || undefined,
      });
      complete(values.email);
    } catch (err) {
      setServerError(errorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      <FormError message={serverError} />

      <FormSection title="Account">
        <Field label="Full name" htmlFor="register-name" error={errors.fullName?.message} required>
          <TextInput
            id="register-name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
          />
        </Field>

        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field
            label="Mobile number"
            htmlFor="register-phone"
            hint="We may call you about an application."
            error={errors.phone?.message}
            required
          >
            <TextInput
              id="register-phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
          </Field>

          <Field
            label="Email address"
            htmlFor="register-email"
            error={errors.email?.message}
            required
          >
            <TextInput
              id="register-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>
        </div>

        <PasswordField registration={register("password")} error={errors.password?.message} />
      </FormSection>

      <FormSection title="Your work (optional)">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field
            label="City you live in"
            htmlFor="register-city"
            error={errors.currentCity?.message}
          >
            <TextInput
              id="register-city"
              type="text"
              autoComplete="address-level2"
              aria-invalid={Boolean(errors.currentCity)}
              {...register("currentCity")}
            />
          </Field>

          <Field label="Department" htmlFor="register-dept" error={errors.departmentId?.message}>
            <Select id="register-dept" {...register("departmentId")}>
              <option value="">Choose one</option>
              {(tax?.departments ?? []).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Job title"
            htmlFor="register-designation"
            error={errors.designation?.message}
          >
            <TextInput
              id="register-designation"
              type="text"
              placeholder="Process engineer"
              aria-invalid={Boolean(errors.designation)}
              {...register("designation")}
            />
          </Field>

          <Field
            label="Total experience (years)"
            htmlFor="register-exp"
            error={errors.totalExperienceYears?.message}
          >
            <TextInput
              id="register-exp"
              type="number"
              inputMode="decimal"
              min={0}
              max={60}
              step="0.5"
              aria-invalid={Boolean(errors.totalExperienceYears)}
              {...register("totalExperienceYears")}
            />
          </Field>
        </div>

        <Field
          label="Are you working now?"
          htmlFor="register-emp-status"
          error={errors.currentEmploymentStatus?.message}
        >
          <Select id="register-emp-status" {...register("currentEmploymentStatus")}>
            <option value="">Choose one</option>
            {EMPLOYMENT_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Where do you want to work?</span>
          <Controller
            control={control}
            name="preferredLocationIds"
            render={({ field }) => (
              <MultiSelectChips
                items={tax?.locations ?? []}
                selectedIds={field.value}
                onChange={field.onChange}
                ariaLabel="Preferred job locations"
                emptyLabel={taxQuery.isLoading ? "Loading" : "The list did not load."}
              />
            )}
          />
          {errors.preferredLocationIds && (
            <p role="alert" className="text-sm font-medium text-danger">
              {errors.preferredLocationIds.message}
            </p>
          )}
        </div>
      </FormSection>

      <TermsAndSubmit loading={isSubmitting} label="Create candidate account" />
    </form>
  );
}

/* --------------------------- company / agency form --------------------------- */

const orgCopy: Record<
  OrgKind,
  {
    nameLabel: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    businessHint: string;
    submit: string;
  }
> = {
  company: {
    nameLabel: "Company name",
    descriptionLabel: "Company description",
    descriptionPlaceholder: "What you make and where your plants are",
    businessHint: "Optional. GST or registration number, certificates, plant capacity.",
    submit: "Create company account",
  },
  agency: {
    nameLabel: "Agency name",
    descriptionLabel: "Agency description",
    descriptionPlaceholder: "The jobs and industries you hire for",
    businessHint: "Optional, but it helps us check your agency faster.",
    submit: "Create agency account",
  },
};

function OrgRegisterForm({ kind }: { kind: OrgKind }) {
  const copy = orgCopy[kind];
  const complete = useCompleteRegistration();
  const taxQuery = useTaxonomies();
  const tax = taxQuery.data;
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OrgValues>({
    resolver: zodResolver(orgSchema),
    defaultValues: {
      organizationName: "",
      contactPersonName: "",
      phone: "",
      hrEmail: "",
      email: "",
      password: "",
      industryId: "",
      address: "",
      industrialAreaId: "",
      website: "",
      description: "",
      businessDetails: "",
    },
  });

  async function onSubmit(values: OrgValues) {
    setServerError(null);
    const payload = {
      email: values.email,
      password: values.password,
      organizationName: values.organizationName,
      contactPersonName: values.contactPersonName,
      phone: values.phone,
      hrEmail: values.hrEmail || undefined,
      industryId: values.industryId,
      industrialAreaId: values.industrialAreaId,
      address: values.address,
      website: values.website || undefined,
      description: values.description,
      businessDetails: values.businessDetails || undefined,
    };
    try {
      if (kind === "company") await registerCompany(payload);
      else await registerAgency(payload);
      complete(values.email);
    } catch (err) {
      setServerError(errorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      <FormError message={serverError} />

      <FormSection title="Contact">
        <Field
          label={copy.nameLabel}
          htmlFor="register-name"
          error={errors.organizationName?.message}
          required
        >
          <TextInput
            id="register-name"
            type="text"
            autoComplete="organization"
            aria-invalid={Boolean(errors.organizationName)}
            {...register("organizationName")}
          />
        </Field>

        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field
            label="Contact person name"
            htmlFor="register-contact"
            error={errors.contactPersonName?.message}
            required
          >
            <TextInput
              id="register-contact"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.contactPersonName)}
              {...register("contactPersonName")}
            />
          </Field>

          <Field
            label="Mobile number"
            htmlFor="register-phone"
            error={errors.phone?.message}
            required
          >
            <TextInput
              id="register-phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
          </Field>
        </div>

        <Field
          label="HR email"
          htmlFor="register-hr-email"
          hint="Optional. Leave empty to use your login email."
          error={errors.hrEmail?.message}
        >
          <TextInput
            id="register-hr-email"
            type="email"
            aria-invalid={Boolean(errors.hrEmail)}
            {...register("hrEmail")}
          />
        </Field>
      </FormSection>

      <FormSection title="Login">
        <Field
          label="Email address"
          htmlFor="register-email"
          error={errors.email?.message}
          required
        >
          <TextInput
            id="register-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </Field>

        <PasswordField registration={register("password")} error={errors.password?.message} />
      </FormSection>

      <FormSection title={kind === "company" ? "Company details" : "Agency details"}>
        {taxQuery.isError && (
          <p role="alert" className="text-sm font-medium text-danger">
            The industry and estate lists did not load.{" "}
            <button
              type="button"
              onClick={() => taxQuery.refetch()}
              className="underline underline-offset-2 cursor-pointer"
            >
              Try again
            </button>
          </p>
        )}

        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field
            label="Industry"
            htmlFor="register-industry"
            error={errors.industryId?.message}
            required
          >
            <Select
              id="register-industry"
              aria-invalid={Boolean(errors.industryId)}
              {...register("industryId")}
            >
              <option value="">Choose one</option>
              {(tax?.industries ?? []).map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Estate"
            htmlFor="register-area"
            error={errors.industrialAreaId?.message}
            required
          >
            <Select
              id="register-area"
              aria-invalid={Boolean(errors.industrialAreaId)}
              {...register("industrialAreaId")}
            >
              <option value="">Choose one</option>
              {(tax?.locations ?? []).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Address" htmlFor="register-address" error={errors.address?.message} required>
          <TextInput
            id="register-address"
            type="text"
            autoComplete="street-address"
            placeholder="Plot number, estate, city"
            aria-invalid={Boolean(errors.address)}
            {...register("address")}
          />
        </Field>

        <Field
          label="Website"
          htmlFor="register-website"
          hint="Optional. Start with https://"
          error={errors.website?.message}
        >
          <TextInput
            id="register-website"
            type="url"
            autoComplete="url"
            aria-invalid={Boolean(errors.website)}
            {...register("website")}
          />
        </Field>

        <Field
          label={copy.descriptionLabel}
          htmlFor="register-description"
          error={errors.description?.message}
          required
        >
          <TextArea
            id="register-description"
            rows={3}
            placeholder={copy.descriptionPlaceholder}
            aria-invalid={Boolean(errors.description)}
            {...register("description")}
          />
        </Field>

        <Field
          label="Business details"
          htmlFor="register-business"
          hint={copy.businessHint}
          error={errors.businessDetails?.message}
        >
          <TextArea
            id="register-business"
            rows={kind === "agency" ? 5 : 3}
            aria-invalid={Boolean(errors.businessDetails)}
            {...register("businessDetails")}
          />
        </Field>
      </FormSection>

      <TermsAndSubmit loading={isSubmitting} label={copy.submit} />
    </form>
  );
}

/* --------------------------------- page --------------------------------- */

export function RegisterForm() {
  const searchParams = useSearchParams();

  const initialTab = ((): AccountRoleTab => {
    const param = searchParams.get("role");
    if (param === "company" || param === "agency") return param;
    return "candidate";
  })();

  const [roleTab, setRoleTab] = useState<AccountRoleTab>(initialTab);

  return (
    <Tabs value={roleTab} onValueChange={(v) => setRoleTab(v as AccountRoleTab)}>
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="candidate">Job seeker</TabsTrigger>
        <TabsTrigger value="company">Company</TabsTrigger>
        <TabsTrigger value="agency">Agency</TabsTrigger>
      </TabsList>

      <TabsContent value={roleTab} className="mt-6 space-y-7">
        <p className="text-lg">{roleHints[roleTab]}</p>

        {roleTab === "candidate" ? (
          <CandidateRegisterForm key="candidate" />
        ) : (
          <OrgRegisterForm key={roleTab} kind={roleTab} />
        )}
      </TabsContent>
    </Tabs>
  );
}
