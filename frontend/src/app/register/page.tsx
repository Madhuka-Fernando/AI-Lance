"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_ROUTE_BY_ROLE,
  useRole,
  type AuthRole,
  type RegisterRoleData,
} from "@/context/RoleContext";

const AUTH_ROLES: AuthRole[] = ["Freelancer", "Client", "Admin", "Manager"];

const inputClass =
  "w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors";

export default function RegisterPage() {
  const { register } = useRole();
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState<AuthRole>("Freelancer");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Base USER fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  // FREELANCER fields
  const [bio, setBio] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [portfolioURL, setPortfolioURL] = useState("");
  const [availabilityStatus, setAvailabilityStatus] = useState<"Available" | "Busy">("Available");

  // CLIENT fields
  const [organizationName, setOrganizationName] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("10-50");
  const [website, setWebsite] = useState("");

  // ADMIN fields
  const [adminLevel, setAdminLevel] = useState("");
  const [department, setDepartment] = useState("");

  // MANAGER fields
  const [managementTitle, setManagementTitle] = useState("");
  const [reportingRegion, setReportingRegion] = useState("");

  const handleRoleSelect = (nextRole: AuthRole) => {
    setSelectedRole(nextRole);
    setErrors({});
    setFormError(null);
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};

    if (!fullName.trim()) next.FullName = "Full name is required.";
    if (!email.trim() || !email.includes("@")) next.Email = "Valid email is required.";
    if (password.trim().length < 6) next.Password = "Password must be at least 6 characters.";
    if (!phone.trim()) next.Phone = "Phone number is required.";

    if (selectedRole === "Freelancer") {
      if (!bio.trim()) next.Bio = "Bio is required.";
      const rate = Number(hourlyRate);
      if (!hourlyRate.trim() || Number.isNaN(rate) || rate <= 0) {
        next.HourlyRate = "Enter a valid positive hourly rate.";
      }
      const years = Number(experienceYears);
      if (!experienceYears.trim() || Number.isNaN(years) || years < 0) {
        next.ExperienceYears = "Enter valid years of experience.";
      }
      if (!portfolioURL.trim()) next.PortfolioURL = "Portfolio URL is required.";
    } else if (selectedRole === "Client") {
      if (!organizationName.trim()) next.OrganizationName = "Organization name is required.";
      if (!industry.trim()) next.Industry = "Industry is required.";
      if (!companySize.trim()) next.CompanySize = "Company size is required.";
      if (!website.trim()) next.Website = "Website is required.";
    } else if (selectedRole === "Admin") {
      if (!adminLevel.trim()) next.AdminLevel = "Admin level is required.";
      if (!department.trim()) next.Department = "Department is required.";
    } else if (selectedRole === "Manager") {
      if (!managementTitle.trim()) next.ManagementTitle = "Management title is required.";
      if (!reportingRegion.trim()) next.ReportingRegion = "Reporting region is required.";
    }

    return next;
  };

  const buildRolePayload = (): RegisterRoleData => {
    if (selectedRole === "Freelancer") {
      return {
        role: "Freelancer",
        Bio: bio,
        HourlyRate: Number(hourlyRate),
        ExperienceYears: Number(experienceYears),
        PortfolioURL: portfolioURL,
        AvailabilityStatus: availabilityStatus,
      };
    }
    if (selectedRole === "Client") {
      return {
        role: "Client",
        OrganizationName: organizationName,
        Industry: industry,
        CompanySize: companySize,
        Website: website,
      };
    }
    if (selectedRole === "Admin") {
      return {
        role: "Admin",
        AdminLevel: adminLevel,
        Department: department,
      };
    }
    return {
      role: "Manager",
      ManagementTitle: managementTitle,
      ReportingRegion: reportingRegion,
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const result = await register(
      {
        FullName: fullName,
        Email: email,
        Password: password,
        Phone: phone,
      },
      buildRolePayload()
    );
    setSubmitting(false);

    if (!result.ok || !result.role) {
      setFormError(result.error ?? "Registration failed.");
      return;
    }

    router.push(DEFAULT_ROUTE_BY_ROLE[result.role]);
  };

  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-lg border border-[#e5e5e5] bg-white p-8">
        <div className="mb-6">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
            Create an account
          </h1>
          <p className="mt-1.5 text-sm text-[#737373]">
            Create your AI-Lance account and choose your workspace role.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Account Details
            </p>

            <div>
              <label htmlFor="reg-fullname" className="block text-sm font-medium text-black mb-1.5">
                Full Name
              </label>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Dr. Maya Fernando"
                className={inputClass}
              />
              {errors.FullName && <p className="mt-1 text-xs text-[#525252]">{errors.FullName}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-black mb-1.5">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maya@domain.ai"
                  className={inputClass}
                />
                {errors.Email && <p className="mt-1 text-xs text-[#525252]">{errors.Email}</p>}
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-black mb-1.5">
                  Phone
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+94 77 555 0199"
                  className={inputClass}
                />
                {errors.Phone && <p className="mt-1 text-xs text-[#525252]">{errors.Phone}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-black mb-1.5">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className={inputClass}
              />
              {errors.Password && <p className="mt-1 text-xs text-[#525252]">{errors.Password}</p>}
            </div>
          </div>

          <div className="pt-5 border-t border-[#e5e5e5]">
            <p className="text-xs font-mono uppercase tracking-wider text-[#737373] mb-3">
              Account Type
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label="Account role">
              {AUTH_ROLES.map((item) => {
                const active = selectedRole === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleRoleSelect(item)}
                    className={`h-9 px-3 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-black text-white border border-black"
                        : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-[#e5e5e5] space-y-4">
            <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Profile Details
            </p>

            {selectedRole === "Freelancer" && (
              <>
                <div>
                  <label htmlFor="reg-bio" className="block text-sm font-medium text-black mb-1.5">
                    Bio
                  </label>
                  <textarea
                    id="reg-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Summarize your AI specialization and production experience..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors"
                  />
                  {errors.Bio && <p className="mt-1 text-xs text-[#525252]">{errors.Bio}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-rate" className="block text-sm font-medium text-black mb-1.5">
                      Hourly Rate (USD)
                    </label>
                    <input
                      id="reg-rate"
                      type="number"
                      min={1}
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      placeholder="95"
                      className={`${inputClass} font-mono`}
                    />
                    {errors.HourlyRate && (
                      <p className="mt-1 text-xs text-[#525252]">{errors.HourlyRate}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-exp" className="block text-sm font-medium text-black mb-1.5">
                      Years of Experience
                    </label>
                    <input
                      id="reg-exp"
                      type="number"
                      min={0}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="5"
                      className={`${inputClass} font-mono`}
                    />
                    {errors.ExperienceYears && (
                      <p className="mt-1 text-xs text-[#525252]">{errors.ExperienceYears}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-portfolio" className="block text-sm font-medium text-black mb-1.5">
                      Portfolio URL
                    </label>
                    <input
                      id="reg-portfolio"
                      type="url"
                      value={portfolioURL}
                      onChange={(e) => setPortfolioURL(e.target.value)}
                      placeholder="https://github.com/username"
                      className={inputClass}
                    />
                    {errors.PortfolioURL && (
                      <p className="mt-1 text-xs text-[#525252]">{errors.PortfolioURL}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-availability" className="block text-sm font-medium text-black mb-1.5">
                      Availability
                    </label>
                    <select
                      id="reg-availability"
                      value={availabilityStatus}
                      onChange={(e) =>
                        setAvailabilityStatus(e.target.value as "Available" | "Busy")
                      }
                      className={inputClass}
                    >
                      <option value="Available">Available</option>
                      <option value="Busy">Busy</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {selectedRole === "Client" && (
              <>
                <div>
                  <label htmlFor="reg-org" className="block text-sm font-medium text-black mb-1.5">
                    Organization Name
                  </label>
                  <input
                    id="reg-org"
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g. Northstar Robotics"
                    className={inputClass}
                  />
                  {errors.OrganizationName && (
                    <p className="mt-1 text-xs text-[#525252]">{errors.OrganizationName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-industry" className="block text-sm font-medium text-black mb-1.5">
                      Industry
                    </label>
                    <input
                      id="reg-industry"
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g. Healthcare, FinTech"
                      className={inputClass}
                    />
                    {errors.Industry && (
                      <p className="mt-1 text-xs text-[#525252]">{errors.Industry}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-size" className="block text-sm font-medium text-black mb-1.5">
                      Company Size
                    </label>
                    <select
                      id="reg-size"
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value)}
                      className={inputClass}
                    >
                      <option value="1-10">1-10</option>
                      <option value="10-50">10-50</option>
                      <option value="50-200">50-200</option>
                      <option value="200-500">200-500</option>
                      <option value="500+">500+</option>
                    </select>
                    {errors.CompanySize && (
                      <p className="mt-1 text-xs text-[#525252]">{errors.CompanySize}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-website" className="block text-sm font-medium text-black mb-1.5">
                    Website
                  </label>
                  <input
                    id="reg-website"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://organization.com"
                    className={inputClass}
                  />
                  {errors.Website && <p className="mt-1 text-xs text-[#525252]">{errors.Website}</p>}
                </div>
              </>
            )}

            {selectedRole === "Admin" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-admin-level" className="block text-sm font-medium text-black mb-1.5">
                    Admin Level
                  </label>
                  <input
                    id="reg-admin-level"
                    type="text"
                    value={adminLevel}
                    onChange={(e) => setAdminLevel(e.target.value)}
                    placeholder="e.g. Super Admin"
                    className={inputClass}
                  />
                  {errors.AdminLevel && (
                    <p className="mt-1 text-xs text-[#525252]">{errors.AdminLevel}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-department" className="block text-sm font-medium text-black mb-1.5">
                    Department
                  </label>
                  <input
                    id="reg-department"
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Platform Trust & Safety"
                    className={inputClass}
                  />
                  {errors.Department && (
                    <p className="mt-1 text-xs text-[#525252]">{errors.Department}</p>
                  )}
                </div>
              </div>
            )}

            {selectedRole === "Manager" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-mgmt-title" className="block text-sm font-medium text-black mb-1.5">
                    Management Title
                  </label>
                  <input
                    id="reg-mgmt-title"
                    type="text"
                    value={managementTitle}
                    onChange={(e) => setManagementTitle(e.target.value)}
                    placeholder="e.g. Operations Director"
                    className={inputClass}
                  />
                  {errors.ManagementTitle && (
                    <p className="mt-1 text-xs text-[#525252]">{errors.ManagementTitle}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-region" className="block text-sm font-medium text-black mb-1.5">
                    Reporting Region
                  </label>
                  <input
                    id="reg-region"
                    type="text"
                    value={reportingRegion}
                    onChange={(e) => setReportingRegion(e.target.value)}
                    placeholder="e.g. Global, APAC"
                    className={inputClass}
                  />
                  {errors.ReportingRegion && (
                    <p className="mt-1 text-xs text-[#525252]">{errors.ReportingRegion}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {formError && (
            <p
              role="alert"
              className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Creating Account..." : `Create ${selectedRole} Account`}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#737373]">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-black hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
