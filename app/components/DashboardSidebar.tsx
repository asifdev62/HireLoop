"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import {
  Bookmark,
  Briefcase,
  Building2,
  CreditCard,
  FileText,
  LayoutDashboard,
  Plus,
  User,
  Users,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { authClient } from "@/lib/auth-client"
import { avatarClass } from "@/lib/application-display"
import { safeImageUrl } from "@/lib/profile"
import { cn } from "@/lib/utils"

type DashboardRole = "seeker" | "recruiter" | "admin"

type MenuItem = {
  id: string
  name: string
  url: string
  icon: LucideIcon
}

const ROLE_LABEL: Record<DashboardRole, string> = {
  seeker: "Student",
  recruiter: "Recruiter",
  admin: "Admin",
}

const ROLE_STYLE: Record<DashboardRole, string> = {
  seeker: "border-[#7C65FF]/30 bg-[#7C65FF]/[0.12] text-[#C3BCFF]",
  recruiter: "border-sky-400/30 bg-sky-400/[0.12] text-sky-200",
  admin: "border-amber-400/30 bg-amber-400/[0.12] text-amber-200",
}

const PROFILE_HREF: Record<DashboardRole, string> = {
  seeker: "/dashboard/seeker/profile",
  recruiter: "/dashboard/recruiter/profile",
  admin: "/dashboard/admin/profile",
}

const menuItemsByRole: Record<DashboardRole, MenuItem[]> = {
  seeker: [
    {
      id: "seeker-dashboard",
      name: "Dashboard",
      url: "/dashboard/seeker",
      icon: LayoutDashboard,
    },
    {
      id: "seeker-jobs",
      name: "Jobs",
      url: "/dashboard/seeker/jobs",
      icon: Briefcase,
    },
    {
      id: "seeker-saved-jobs",
      name: "Saved Jobs",
      url: "/dashboard/seeker/saved-jobs",
      icon: Bookmark,
    },
    {
      id: "seeker-applications",
      name: "Applications",
      url: "/dashboard/seeker/applications",
      icon: FileText,
    },
    {
      id: "seeker-billing",
      name: "Billing",
      url: "/dashboard/seeker/billing",
      icon: CreditCard,
    },
    {
      id: "seeker-profile",
      name: "My Profile",
      url: "/dashboard/seeker/profile",
      icon: User,
    },
  ],

  recruiter: [
    {
      id: "recruiter-dashboard",
      name: "Dashboard",
      url: "/dashboard/recruiter",
      icon: LayoutDashboard,
    },
    {
      id: "recruiter-add-jobs",
      name: "Add Jobs",
      url: "/dashboard/recruiter/add-jobs",
      icon: Plus,
    },
    {
      id: "recruiter-manage-jobs",
      name: "Manage Jobs",
      url: "/dashboard/recruiter/manage-jobs",
      icon: Briefcase,
    },
    {
      id: "recruiter-applicants",
      name: "Applications",
      url: "/dashboard/recruiter/applications",
      icon: Users,
    },

    {
      id: "recruiter-profile",
      name: "My Profile",
      url: "/dashboard/recruiter/profile",
      icon: User,
    },
  ],

  admin: [
    {
      id: "admin-dashboard",
      name: "Dashboard",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      id: "admin-users",
      name: "Users",
      url: "/dashboard/admin/users",
      icon: User,
    },

    {
      id: "admin-companies",
      name: "Companies",
      url: "/dashboard/admin/companies",
      icon: Building2,
    },
    {
      id: "admin-jobs",
      name: "Jobs",
      url: "/dashboard/admin/jobs",
      icon: Briefcase,
    },
    {
      id: "admin-payments",
      name: "Payments",
      url: "/dashboard/admin/payments",
      icon: CreditCard,
    },
    {
      id: "admin-profile",
      name: "My profile",
      url: "/dashboard/admin/profile",
      icon: User,
    },
  ],
}

export function DashboardSidebar() {
  const { data: session, isPending } = authClient.useSession()
  const pathname = usePathname()
  const role = (session?.user?.role as DashboardRole | undefined) ?? "seeker"
  const menuItems = menuItemsByRole[role] ?? menuItemsByRole.seeker

  const account = session?.user
  const displayName =
    account?.name?.trim() || account?.email?.split("@")[0] || "Your account"
  const avatar = account?.image ? safeImageUrl(account.image) : ""

  return (
    <Sidebar className="border-r border-white/[0.07] bg-[#0B0B10] text-zinc-200 [&_[data-slot=sidebar-inner]]:bg-[#0B0B10]">
      {/* Brand ------------------------------------------------------- */}
      <SidebarHeader className="border-b border-white/[0.06] px-3 py-4">
        <Link
          href="/"
          aria-label="hireloop home"
          className="inline-flex w-fit items-center rounded-lg focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
        >
          <Image
            src="/images/logo.png"
            alt="hireloop"
            width={154}
            height={44}
            className="h-7 w-auto"
            priority
          />
        </Link>
      </SidebarHeader>

      {/* Menu -------------------------------------------------------- */}
      <SidebarContent>
        <SidebarGroup className="p-2">
          <SidebarGroupLabel className="h-8 px-2 text-[10px] font-semibold tracking-[0.16em] text-zinc-600 uppercase">
            Menu
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {menuItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.url

                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      render={<Link href={item.url} />}
                      className={cn(
                        "h-9 gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-white",
                        isActive &&
                          "bg-[#7C65FF]/[0.12] text-white ring-1 ring-[#7C65FF]/25 ring-inset hover:bg-[#7C65FF]/[0.16]"
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "text-[#C3BCFF]" : "text-zinc-500"
                        )}
                      />
                      <span>{item.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Account ----------------------------------------------------- */}
      <SidebarFooter className="border-t border-white/[0.06] p-2">
        {isPending ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5">
            <div className="size-8 shrink-0 animate-pulse rounded-full bg-white/10" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="h-2.5 w-20 animate-pulse rounded bg-white/10" />
              <div className="h-2 w-24 animate-pulse rounded bg-white/[0.06]" />
            </div>
          </div>
        ) : (
          <Link
            href={PROFILE_HREF[role]}
            title={account?.email ?? "Your account"}
            className="group flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
          >
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt=""
                className="size-8 shrink-0 rounded-full border border-white/10 bg-[#0F0F13] object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  avatarClass(displayName)
                )}
              >
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}

            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-zinc-200 group-hover:text-white">
                {displayName}
              </span>

              <span className="mt-0.5 flex items-center gap-1.5">
                <span
                  className={cn(
                    "shrink-0 rounded-full border px-1.5 py-px text-[9px] font-semibold",
                    ROLE_STYLE[role]
                  )}
                >
                  {ROLE_LABEL[role]}
                </span>

                <span className="truncate text-[10px] text-zinc-500">
                  {account?.email ?? "Not signed in"}
                </span>
              </span>
            </span>
          </Link>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
