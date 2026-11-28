import { useState } from "react";
import {
  PageShell,
  ContentSection,
  GlowButton,
} from "@/components/ui/premium";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Settings as SettingsIcon,
  Save,
  Bell,
  Users,
  DollarSign,
  Heart,
  Moon,
  User,
  Utensils,
  Home,
  Truck,
  Building,
  Lock,
  Shield,
  Pencil,
  Phone,
  Info,
  Check,
  Key,
} from "lucide-react";
import { toast } from "sonner";
import { useDarkMode } from "@/hooks/useDarkMode";
import { useAuth } from "@/components/auth/AuthContext";
import { cn } from "@/lib/utils";

// ─── Reusable Polish Components ──────────────────────────────────────

interface SettingsCardProps {
  children: React.ReactNode;
  className?: string;
}

function SettingsCard({ children, className }: SettingsCardProps) {
  return (
    <div
      className={cn(
        "rounded-[12px] border border-[#f0f0f0] dark:border-[var(--border-strong)] bg-[var(--surface-primary)] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-all duration-200",
        className
      )}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  subtitle: string;
}

function CardHeader({ icon: Icon, title, subtitle }: CardHeaderProps) {
  return (
    <div className="flex items-center gap-3.5 mb-6">
      <div className="w-[36px] h-[36px] rounded-lg bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] flex items-center justify-center shrink-0">
        <Icon size={18} />
      </div>
      <div>
        <h3 className="font-bold text-[var(--text-primary)] text-base leading-tight">{title}</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-normal">{subtitle}</p>
      </div>
    </div>
  );
}

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

function FormField({ id, label, icon, className, ...props }: FormFieldProps) {
  return (
    <div className="form-group flex flex-col gap-[6px] w-full">
      <label htmlFor={id} className="form-label text-[0.875rem] font-medium text-[#4b5563] dark:text-gray-300">
        {label}
      </label>
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3.5 text-[var(--text-muted)] pointer-events-none flex items-center justify-center">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={cn(
            "form-input w-full py-[10px] px-[14px] rounded-[8px] border border-[#e5e7eb] dark:border-[var(--border-strong)] bg-white dark:bg-[var(--surface-secondary)] text-[#111827] dark:text-[var(--text-primary)] text-[0.95rem] transition-colors focus:border-[var(--brand-accent)] focus:ring-1 focus:ring-[var(--brand-accent)] outline-none disabled:bg-gray-100/70 dark:disabled:bg-zinc-800/60 disabled:cursor-not-allowed",
            icon && "pl-10",
            className
          )}
          {...props}
        />
      </div>
    </div>
  );
}

// ─── Main Settings Page ──────────────────────────────────────────────

export default function SettingsPage() {
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [dark, toggleDark] = useDarkMode();

  // Resident profile states
  const [isEditing, setIsEditing] = useState(false);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(["Low Spice"]);
  const [vacationMode, setVacationMode] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", next: "" });

  const role = user?.role || "owner";

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setIsEditing(false);
      setShowPasswordSection(false);
      setPasswords({ current: "", next: "" });
      toast.success("Preferences saved successfully", {
        description:
          role === "resident"
            ? "Your personal profile, dietary preferences, and meal settings have been updated."
            : role === "ngo"
              ? "Your food rescue logistics settings have been updated."
              : "Your PG workspace configuration has been updated.",
      });
    }, 600);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setShowPasswordSection(false);
    setPasswords({ current: "", next: "" });
    toast.info("Changes reverted to saved preferences.");
  };

  const toggleAllergy = (allergy: string) => {
    setSelectedAllergies((prev) =>
      prev.includes(allergy) ? prev.filter((a) => a !== allergy) : [...prev, allergy]
    );
  };

  // 1. RESIDENT SETTINGS VIEW
  if (role === "resident") {
    const residentName = user?.name || "Amit Kumar";
    const initials = residentName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AK";

    return (
      <PageShell>
        <ContentSection>
          {/* Header Title Component & Primary Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile & Settings</h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 rounded-full">
                  Resident #204B
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Manage your personal details, dietary preferences, and meal notifications.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[var(--surface-secondary)] border border-gray-300 dark:border-[var(--border-strong)] rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg shadow hover:bg-emerald-700 transition flex items-center gap-2"
              >
                <Save size={16} />
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>

          {/* Profile Header Card with Avatar and Edit Action */}
          <div className="bg-white dark:bg-[var(--surface-primary)] border border-gray-200/80 dark:border-[var(--border-strong)] rounded-xl p-5 shadow-sm mb-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-[var(--border-subtle)]">
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow">
                    {initials}
                  </div>
                  <button
                    type="button"
                    title="Change Profile Avatar"
                    onClick={() => toast.info("Profile photo upload opens file picker")}
                    className="absolute bottom-0 right-0 p-1 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-full text-xs shadow hover:bg-gray-50 dark:hover:bg-zinc-700 transition"
                  >
                    <Pencil size={12} className="text-gray-600 dark:text-gray-300" />
                  </button>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">{residentName}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.email || "resident@mealsync.com"} • {user?.pgName || "Manikanta PG"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsEditing(!isEditing);
                  if (!isEditing) toast.info("Editing enabled. Update your details below.");
                }}
                className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"
              >
                {isEditing ? "Done Editing" : "Edit Profile"}
              </button>
            </div>

            {/* Quick summary strip */}
            <div className="pt-3 flex items-center gap-6 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Active Subscription
              </span>
              <span>Assigned Bed: <strong>204-B</strong></span>
              <span>Diet: <strong>Vegetarian</strong></span>
            </div>
          </div>

          {/* Responsive 2-Column Grid */}
          <div className="settings-grid grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Column: Personal Profile & Dietary Preferences */}
            <div className="space-y-6">
              {/* Profile Information Card */}
              <SettingsCard>
                <CardHeader
                  icon={User}
                  title="Profile & Contact Information"
                  subtitle="Your personal resident credentials and emergency contact."
                />
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      id="res-name"
                      label="Full Name"
                      type="text"
                      defaultValue={residentName}
                      disabled={!isEditing}
                    />
                    <FormField
                      id="res-email"
                      label="Email Address"
                      type="email"
                      defaultValue={user?.email || "resident@mealsync.com"}
                      disabled={!isEditing}
                    />
                  </div>

                  {/* High-Value Addition: WhatsApp Phone Contact */}
                  <FormField
                    id="res-phone"
                    label="WhatsApp Phone Number"
                    type="tel"
                    defaultValue="+91 98765 43210"
                    icon={<Phone size={15} />}
                    disabled={!isEditing}
                  />

                  {/* Read-Only System-Assigned PG Details */}
                  <div className="pt-4 border-t border-[var(--border-subtle)]">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                      Facility Allocation
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Locked Field: PG Facility */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                          Assigned PG Facility
                          <span className="text-gray-400 text-xs" title="Managed by PG Admin">
                            🔒
                          </span>
                        </label>
                        <div className="px-3 py-2.5 bg-gray-100/80 dark:bg-zinc-800/80 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 font-medium cursor-not-allowed select-none">
                          {user?.pgName || "Manikanta PG"}
                        </div>
                      </div>

                      {/* Locked Field: Room Number */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                          Room / Bed Number
                          <span className="text-gray-400 text-xs" title="Managed by PG Admin">
                            🔒
                          </span>
                        </label>
                        <div className="px-3 py-2.5 bg-gray-100/80 dark:bg-zinc-800/80 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 font-medium cursor-not-allowed select-none">
                          Room 204, Bed B
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2.5 flex items-center gap-1">
                      <span>ℹ️</span> To change your PG or room allocation, contact your PG Manager.
                    </p>
                  </div>
                </div>
              </SettingsCard>

              {/* Dietary Preferences Card */}
              <SettingsCard>
                <CardHeader
                  icon={Utensils}
                  title="Dietary Preferences & Allergies"
                  subtitle="Help your mess manager prepare the right portion and food for you."
                />
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      id="res-diet"
                      label="Primary Diet (Veg / Non-Veg / Jain)"
                      type="text"
                      defaultValue="Vegetarian"
                      disabled={!isEditing}
                    />
                    <FormField
                      id="res-portion"
                      label="Typical Portion (Light / Standard / Extra)"
                      type="text"
                      defaultValue="Standard"
                      disabled={!isEditing}
                    />
                  </div>

                  {/* High-Value Addition: Allergy & Restriction Multi-Select Tags */}
                  <div className="pt-2">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-2">
                      Food Allergies / Exclusions
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {["No Mushrooms", "Lactose Intolerant", "No Peanuts", "Low Spice", "Gluten Free"].map(
                        (allergy) => {
                          const isSelected = selectedAllergies.includes(allergy);
                          return (
                            <button
                              key={allergy}
                              type="button"
                              onClick={() => toggleAllergy(allergy)}
                              className={cn(
                                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer border",
                                isSelected
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700"
                                  : "bg-gray-100 text-gray-700 border-gray-200 dark:bg-zinc-800 dark:text-gray-300 dark:border-zinc-700 hover:bg-gray-200 dark:hover:bg-zinc-700"
                              )}
                            >
                              {isSelected ? "✓" : "+"} {allergy}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">Smart Default Opt-in</Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Automatically count you in for daily dinner unless you opt out before 6 PM.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">
                        Weekend Meal Auto-Enrollment
                      </Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Include me in Saturday and Sunday meal planning by default.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </SettingsCard>
            </div>

            {/* Right Column: Reminders, Appearance & Security */}
            <div className="space-y-6">
              {/* Reminders & Nudges Card */}
              <SettingsCard>
                <CardHeader
                  icon={Bell}
                  title="Reminders & Nudges"
                  subtitle="Never miss a meal confirmation cutoff."
                />
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">
                        WhatsApp Meal Reminders
                      </Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Receive a quick 1-tap WhatsApp nudge 2 hours before cutoff.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">
                        Morning Menu Announcement
                      </Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Daily menu broadcast at 8:00 AM.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">
                        Cutoff Grace Period Alerts
                      </Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Instant alert 30 minutes before evening meal lock.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </SettingsCard>

              {/* Appearance & Theme Card */}
              <SettingsCard>
                <CardHeader
                  icon={Moon}
                  title="Appearance"
                  subtitle="Theme and visual interface styling."
                />
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">Cinematic Dark Mode</Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Switch between light and dark high-contrast themes.
                      </p>
                    </div>
                    <Switch checked={dark} onCheckedChange={toggleDark} />
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">Compact View</Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Optimize card density for smaller laptop screens.
                      </p>
                    </div>
                    <Switch defaultChecked={false} />
                  </div>
                </div>
              </SettingsCard>

              {/* Security & Danger Zone Card (Section 4.C) */}
              <SettingsCard>
                <CardHeader
                  icon={Shield}
                  title="Security & Account Management"
                  subtitle="Manage password credentials and temporary absence."
                />
                <div className="space-y-5">
                  {/* Vacation Mode / Deactivate Meal Subscription */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">
                        Vacation Pause Mode
                      </Label>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Temporarily pause meal prep while visiting family or traveling.
                      </p>
                    </div>
                    <Switch
                      checked={vacationMode}
                      onCheckedChange={(val) => {
                        setVacationMode(val);
                        toast(
                          val
                            ? "🌴 Vacation pause mode activated: Meal planning is temporarily paused."
                            : "Meal subscription resumed."
                        );
                      }}
                    />
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  {/* Change Password Trigger */}
                  <div>
                    {!showPasswordSection ? (
                      <button
                        type="button"
                        onClick={() => setShowPasswordSection(true)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-accent)] transition"
                      >
                        <Key size={15} />
                        Change Account Password
                      </button>
                    ) : (
                      <div className="space-y-3 p-4 rounded-lg bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 animate-slide-up">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                            Update Password
                          </h4>
                          <button
                            type="button"
                            onClick={() => setShowPasswordSection(false)}
                            className="text-xs text-[var(--text-muted)] hover:text-gray-900"
                          >
                            Cancel
                          </button>
                        </div>
                        <FormField
                          id="current-pw"
                          label="Current Password"
                          type="password"
                          value={passwords.current}
                          onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                          placeholder="••••••••"
                        />
                        <FormField
                          id="next-pw"
                          label="New Password"
                          type="password"
                          value={passwords.next}
                          onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
                          placeholder="Minimum 8 characters"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!passwords.current || !passwords.next) {
                              toast.error("Please enter current and new passwords.");
                              return;
                            }
                            toast.success("Password updated successfully!");
                            setShowPasswordSection(false);
                            setPasswords({ current: "", next: "" });
                          }}
                          className="w-full py-2 px-3 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition"
                        >
                          Confirm Password Change
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </SettingsCard>
            </div>
          </div>
        </ContentSection>
      </PageShell>
    );
  }

  // 2. NGO PARTNER SETTINGS VIEW
  if (role === "ngo") {
    return (
      <PageShell>
        <ContentSection>
          {/* Header & Primary Action: Vertically Centered */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3.5">
              <div className="w-[42px] h-[42px] rounded-xl bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] flex items-center justify-center shrink-0">
                <Heart size={22} />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  NGO Partner Configuration
                </h1>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                  Manage your food rescue organization profile, logistics, and alert settings
                </p>
              </div>
            </div>
            <GlowButton
              onClick={handleSave}
              disabled={isSaving}
              className="glow-primary rounded-xl gap-2 shadow-[0_4px_14px_0_rgba(16,185,129,0.35)] hover:shadow-[0_6px_20px_rgba(16,185,129,0.45)] transition-all duration-200 px-5 py-2.5 h-auto text-sm font-semibold shrink-0"
            >
              <Save size={16} />
              {isSaving ? "Saving..." : "Save Settings"}
            </GlowButton>
          </div>

          {/* Responsive 2-Column Grid */}
          <div className="settings-grid grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Column: Organization & Thresholds */}
            <div className="space-y-6">
              <SettingsCard>
                <CardHeader
                  icon={Building}
                  title="Organization & Coverage"
                  subtitle="Your registered food rescue operational details."
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="ngo-name" label="Organization Name" type="text" defaultValue={user?.name || "Robin Hood Army"} />
                  <FormField id="ngo-email" label="Coordinator Email" type="email" defaultValue={user?.email || "coordinator@robinhoodarmy.com"} />
                  <FormField id="ngo-region" label="Primary Operating Hub" type="text" defaultValue="Koramangala & HSR Layout, Bangalore" />
                  <FormField id="ngo-fleet" label="Pickup Fleet / Vehicle Type" type="text" defaultValue="Cargo Van / Auto-Rickshaw" />
                </div>
              </SettingsCard>

              <SettingsCard>
                <CardHeader
                  icon={Truck}
                  title="Surplus Alert Thresholds"
                  subtitle="Set automated dispatch rules for surplus meal notifications."
                />
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField id="ngo-min-meals" label="Minimum Surplus Portion Count" type="number" defaultValue="10" />
                    <FormField id="ngo-buffer" label="Safe Pickup Window Buffer (Hours)" type="number" defaultValue="2" />
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">Instant WhatsApp Dispatch</Label>
                      <p className="text-xs text-[var(--text-secondary)]">Broadcast new pickup requests instantly to on-duty volunteer groups.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </SettingsCard>
            </div>

            {/* Right Column: Logistics & Appearance */}
            <div className="space-y-6">
              <SettingsCard>
                <CardHeader
                  icon={Bell}
                  title="Rescue Logistics & Alerts"
                  subtitle="Configure dispatch notifications and pickup reports."
                />
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">Surplus Real-time Alert</Label>
                      <p className="text-xs text-[var(--text-secondary)]">Notify coordinator phone immediately when PG flags surplus food.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">Daily Manifest Summary</Label>
                      <p className="text-xs text-[var(--text-secondary)]">Email nightly pickup log with total kg and beneficiary counts.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </SettingsCard>

              <SettingsCard>
                <CardHeader
                  icon={Moon}
                  title="Appearance"
                  subtitle="Theme and visual interface styling."
                />
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-[var(--text-primary)]">Cinematic Dark Mode</Label>
                      <p className="text-xs text-[var(--text-secondary)]">Switch between light and dark high-contrast themes.</p>
                    </div>
                    <Switch checked={dark} onCheckedChange={toggleDark} />
                  </div>
                </div>
              </SettingsCard>
            </div>
          </div>
        </ContentSection>
      </PageShell>
    );
  }

  // 3. PG OWNER WORKSPACE SETTINGS VIEW (Default)
  return (
    <PageShell>
      <ContentSection>
        {/* Header & Primary Action: Vertically Centered */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3.5">
            <div className="w-[42px] h-[42px] rounded-xl bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] flex items-center justify-center shrink-0">
              <SettingsIcon size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Workspace Settings
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                Manage your PG configuration, operations, and automations for {user?.pgName || "your PG"}
              </p>
            </div>
          </div>
          <GlowButton
            onClick={handleSave}
            disabled={isSaving}
            className="glow-primary rounded-xl gap-2 shadow-[0_4px_14px_0_rgba(16,185,129,0.35)] hover:shadow-[0_6px_20px_rgba(16,185,129,0.45)] transition-all duration-200 px-5 py-2.5 h-auto text-sm font-semibold shrink-0"
          >
            <Save size={16} />
            {isSaving ? "Saving..." : "Save Changes"}
          </GlowButton>
        </div>

        {/* Responsive 2-Column Grid */}
        <div className="settings-grid grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Column: Capacity & Automations */}
          <div className="space-y-6">
            <SettingsCard>
              <CardHeader
                icon={Users}
                title="Capacity & Operations"
                subtitle="Manage your resident count and meal costs."
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="pg-capacity" label="Total PG Capacity (Residents)" type="number" defaultValue="80" />
                <FormField
                  id="cost-per-meal"
                  label="Estimated Cost Per Meal (₹)"
                  type="number"
                  defaultValue="45"
                  icon={<DollarSign size={16} />}
                />
              </div>
            </SettingsCard>

            <SettingsCard>
              <CardHeader
                icon={Bell}
                title="Automations & Nudges"
                subtitle="Configure automatic reminders for your residents."
              />
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-[var(--text-primary)]">WhatsApp Attendance Nudge</Label>
                    <p className="text-xs text-[var(--text-secondary)]">Automatically remind residents to confirm their meals 3 hours before serving.</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-[var(--text-primary)]">Smart Default Opt-in</Label>
                    <p className="text-xs text-[var(--text-secondary)]">Assume resident is eating unless they explicitly opt-out.</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-[var(--text-primary)]">Auto-Lock Meal Window</Label>
                    <p className="text-xs text-[var(--text-secondary)]">Lock resident headcount strictly at 6:00 PM for dinner preparation.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </SettingsCard>
          </div>

          {/* Right Column: NGO Integration & Appearance */}
          <div className="space-y-6">
            <SettingsCard>
              <CardHeader
                icon={Heart}
                title="NGO Integration"
                subtitle="Connect with local food recovery partners."
              />
              <div className="space-y-4">
                <FormField id="ngo-token" label="Partner API Token" type="password" defaultValue="token_123456789" />

                <div className="h-[1px] w-full bg-[var(--border-subtle)]" />

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-[var(--text-primary)]">Auto-Notify on Surplus ({">"}10 meals)</Label>
                    <p className="text-xs text-[var(--text-secondary)]">Automatically dispatch leftover alerts to Robin Hood Army partners.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard>
              <CardHeader
                icon={Moon}
                title="Appearance"
                subtitle="Theme and visual interface styling."
              />
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-[var(--text-primary)]">Cinematic Dark Mode</Label>
                    <p className="text-xs text-[var(--text-secondary)]">Switch between light and dark high-contrast themes.</p>
                  </div>
                  <Switch checked={dark} onCheckedChange={toggleDark} />
                </div>
              </div>
            </SettingsCard>
          </div>
        </div>
      </ContentSection>
    </PageShell>
  );
}
