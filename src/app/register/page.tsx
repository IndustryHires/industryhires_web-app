"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Controller, useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { MultiSelectChips } from "@/components/ui/multi-select-chips";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  login,
  registerAgency,
  registerCandidate,
  registerCompany,
} from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { homeForRole } from "@/lib/api/session";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { EMPLOYMENT_STATUS_OPTIONS } from "@/lib/profile-options";

type AccountRoleTab = "candidate" | "company" | "agency";
type OrgKind = Exclude<AccountRoleTab, "candidate">;

const roleHints: Record<AccountRoleTab, string> = {
  candidate:
    "Create your industrial profile, upload resumes, and apply with explicit consent.",
  company:
    "Register your plant or manufacturing company. After signup, submit verification to publish openings.",
  agency:
    "Register your recruitment agency. Verified agencies post roles with client disclosure & mandate confirmation.",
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
  industryId: z.string().min(1, "Select an industry."),
  address: z
    .string()
    .trim()
    .min(1, "Enter your plant or office address.")
    .max(500, "Must be 500 characters or fewer."),
  industrialAreaId: z.string().min(1, "Select an industrial area."),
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
  const [show, setShow] = useState(false);
  return (
    <Field
      label="Password"
      htmlFor="register-password"
      hint="Minimum 8 characters."
      error={error}
      required
    >
      <div className="relative">
        <TextInput
          id="register-password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Create a strong password"
          className="pr-10"
          aria-invalid={Boolean(error)}
          {...registration}
        />
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-muted-fg hover:text-text cursor-pointer"
        >
          {show ? (
            <EyeSlash size={16} aria-hidden="true" />
          ) : (
            <Eye size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </Field>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1 w-full border-b border-border pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-fg">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function ServerError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
    >
      {message}
    </div>
  );
}

function TermsAndSubmit({
  loading,
  label,
}: {
  loading: boolean;
  label: string;
}) {
  return (
    <>
      <p className="text-[11px] leading-relaxed text-muted-fg">
        By creating an account, you agree to our{" "}
        <Link href="/terms" className="font-medium text-accent underline underline-offset-2">
          Terms of Use
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="font-medium text-accent underline underline-offset-2">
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
  return err instanceof ApiError ? err.message : "Unable to create account right now.";
}

/** Signs the new user in and routes them home. */
function useCompleteRegistration() {
  const router = useRouter();
  const { setSession } = useAuth();
  return async (email: string, password: string) => {
    const session = await login(email, password);
    setSession(session);
    toast.success("Account created. Welcome to IndustryHires.");
    router.replace(homeForRole(session.user.role));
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
          values.totalExperienceYears !== ""
            ? Number(values.totalExperienceYears)
            : undefined,
        currentEmploymentStatus: values.currentEmploymentStatus || undefined,
      });
      await complete(values.email, values.password);
    } catch (err) {
      setServerError(errorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <ServerError message={serverError} />

      <FormSection title="Account">
        <Field label="Full name" htmlFor="register-name" error={errors.fullName?.message} required>
          <TextInput
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="e.g., Rajesh Patel"
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Mobile number"
            htmlFor="register-phone"
            hint="Used for screening follow-ups."
            error={errors.phone?.message}
            required
          >
            <TextInput
              id="register-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
          </Field>

          <Field label="Email address" htmlFor="register-email" error={errors.email?.message} required>
            <TextInput
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>
        </div>

        <PasswordField registration={register("password")} error={errors.password?.message} />
      </FormSection>

      <FormSection title="Work profile (optional)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Current location" htmlFor="register-city" error={errors.currentCity?.message}>
            <TextInput
              id="register-city"
              type="text"
              autoComplete="address-level2"
              placeholder="e.g., Ankleshwar"
              aria-invalid={Boolean(errors.currentCity)}
              {...register("currentCity")}
            />
          </Field>

          <Field label="Department" htmlFor="register-dept" error={errors.departmentId?.message}>
            <Select id="register-dept" {...register("departmentId")}>
              <option value="">Select department</option>
              {(tax?.departments ?? []).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Designation" htmlFor="register-designation" error={errors.designation?.message}>
            <TextInput
              id="register-designation"
              type="text"
              placeholder="e.g., Senior Process Engineer"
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
              placeholder="e.g., 4.5"
              aria-invalid={Boolean(errors.totalExperienceYears)}
              {...register("totalExperienceYears")}
            />
          </Field>
        </div>

        <Field
          label="Current employment status"
          htmlFor="register-emp-status"
          error={errors.currentEmploymentStatus?.message}
        >
          <Select id="register-emp-status" {...register("currentEmploymentStatus")}>
            <option value="">Select status</option>
            {EMPLOYMENT_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold tracking-tight text-text-secondary">
            Preferred job locations
          </span>
          <Controller
            control={control}
            name="preferredLocationIds"
            render={({ field }) => (
              <MultiSelectChips
                items={tax?.locations ?? []}
                selectedIds={field.value}
                onChange={field.onChange}
                ariaLabel="Preferred job locations"
                emptyLabel={
                  taxQuery.isLoading ? "Loading locations…" : "Locations are unavailable right now."
                }
              />
            )}
          />
          {errors.preferredLocationIds && (
            <p role="alert" className="text-xs font-medium text-danger">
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
    namePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    businessHint: string;
    businessPlaceholder: string;
    submit: string;
  }
> = {
  company: {
    nameLabel: "Company name",
    namePlaceholder: "e.g., Narmada Specialty Chemicals Ltd",
    descriptionLabel: "Company description",
    descriptionPlaceholder:
      "Plant operations, product lines, safety certifications…",
    businessHint: "Optional — registration numbers, GST/PAN, certifications, plant capacity.",
    businessPlaceholder: "e.g., CIN, GST number, ISO certifications, installed capacity…",
    submit: "Create company account",
  },
  agency: {
    nameLabel: "Agency name",
    namePlaceholder: "e.g., Bharuch Industrial Staffing",
    descriptionLabel: "Agency description",
    descriptionPlaceholder:
      "Specializations, sectors you recruit for, typical client profile…",
    businessHint:
      "Optional but recommended — helps our team verify your agency faster.",
    businessPlaceholder:
      "e.g., registration/GST numbers, years in operation, client sectors, placement track record, mandate process…",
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
      await complete(values.email, values.password);
    } catch (err) {
      setServerError(errorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <ServerError message={serverError} />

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
            placeholder={copy.namePlaceholder}
            aria-invalid={Boolean(errors.organizationName)}
            {...register("organizationName")}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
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
              placeholder="e.g., Meera Shah"
              aria-invalid={Boolean(errors.contactPersonName)}
              {...register("contactPersonName")}
            />
          </Field>

          <Field label="Mobile number" htmlFor="register-phone" error={errors.phone?.message} required>
            <TextInput
              id="register-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
          </Field>
        </div>

        <Field
          label="HR email"
          htmlFor="register-hr-email"
          hint="Optional — defaults to your login email."
          error={errors.hrEmail?.message}
        >
          <TextInput
            id="register-hr-email"
            type="email"
            placeholder="hr@example.com"
            aria-invalid={Boolean(errors.hrEmail)}
            {...register("hrEmail")}
          />
        </Field>
      </FormSection>

      <FormSection title="Login">
        <Field label="Email address" htmlFor="register-email" error={errors.email?.message} required>
          <TextInput
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </Field>

        <PasswordField registration={register("password")} error={errors.password?.message} />
      </FormSection>

      <FormSection title={kind === "company" ? "Company details" : "Agency details"}>
        {taxQuery.isError && (
          <p role="alert" className="text-xs font-medium text-danger">
            Unable to load industries and areas.{" "}
            <button
              type="button"
              onClick={() => taxQuery.refetch()}
              className="underline underline-offset-2 cursor-pointer"
            >
              Retry
            </button>
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Industry" htmlFor="register-industry" error={errors.industryId?.message} required>
            <Select
              id="register-industry"
              aria-invalid={Boolean(errors.industryId)}
              {...register("industryId")}
            >
              <option value="">Select industry</option>
              {(tax?.industries ?? []).map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Industrial area"
            htmlFor="register-area"
            error={errors.industrialAreaId?.message}
            required
          >
            <Select
              id="register-area"
              aria-invalid={Boolean(errors.industrialAreaId)}
              {...register("industrialAreaId")}
            >
              <option value="">Select industrial area</option>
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
            placeholder="Plot No., GIDC Industrial Estate, Bharuch, Gujarat"
            aria-invalid={Boolean(errors.address)}
            {...register("address")}
          />
        </Field>

        <Field
          label="Website"
          htmlFor="register-website"
          hint="Optional. Include https://"
          error={errors.website?.message}
        >
          <TextInput
            id="register-website"
            type="url"
            autoComplete="url"
            placeholder="https://example.com"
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

        <div
          className={
            kind === "agency"
              ? "rounded-lg border border-accent-graphic/35 bg-accent-soft/50 p-3.5"
              : undefined
          }
        >
          <Field
            label="Business details"
            htmlFor="register-business"
            hint={copy.businessHint}
            error={errors.businessDetails?.message}
          >
            <TextArea
              id="register-business"
              rows={kind === "agency" ? 5 : 3}
              placeholder={copy.businessPlaceholder}
              aria-invalid={Boolean(errors.businessDetails)}
              {...register("businessDetails")}
            />
          </Field>
        </div>
      </FormSection>

      <TermsAndSubmit loading={isSubmitting} label={copy.submit} />
    </form>
  );
}

/* --------------------------------- page --------------------------------- */

function RegisterForm() {
  const searchParams = useSearchParams();

  const initialTab = ((): AccountRoleTab => {
    const param = searchParams.get("role");
    if (param === "company" || param === "agency") return param;
    return "candidate";
  })();

  const [roleTab, setRoleTab] = useState<AccountRoleTab>(initialTab);

  return (
    <div className="space-y-5">
      <Tabs value={roleTab} onValueChange={(v) => setRoleTab(v as AccountRoleTab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="candidate">Candidate</TabsTrigger>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="agency">Agency</TabsTrigger>
        </TabsList>

        <TabsContent value={roleTab} className="mt-5 space-y-5">
          <p className="rounded-lg border border-border bg-subtle/70 px-3.5 py-2.5 text-xs leading-relaxed text-text-secondary">
            {roleHints[roleTab]}
          </p>

          {roleTab === "candidate" ? (
            <CandidateRegisterForm key="candidate" />
          ) : (
            <OrgRegisterForm key={roleTab} kind={roleTab} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join Gujarat’s screened recruitment platform for chemical and manufacturing talent."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-accent underline underline-offset-2">
            Sign in
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-80 animate-pulse rounded-lg bg-subtle" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
