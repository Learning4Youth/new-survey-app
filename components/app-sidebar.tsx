"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useSession } from "@/lib/auth-client"
import {
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconListDetails,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const staticData = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Surveys",
      url: "/dashboard#surveys",
      icon: IconListDetails,
    },
    {
      title: "Responses",
      url: "/dashboard#responses",
      icon: IconFolder,
    },
    {
      title: "AI Insights",
      url: "/dashboard#insights",
      icon: IconChartBar,
    },
    {
      title: "Team",
      url: "/dashboard#team",
      icon: IconUsers,
    },
  ],
  navClouds: [
    {
      title: "Builders",
      icon: IconCamera,
      isActive: true,
      url: "/dashboard#builder",
      items: [
        {
          title: "New Survey",
          url: "/dashboard#builder",
        },
        {
          title: "Templates",
          url: "/dashboard#templates",
        },
      ],
    },
    {
      title: "AI Workbench",
      icon: IconFileAi,
      url: "/dashboard#insights",
      items: [
        {
          title: "Insights",
          url: "/dashboard#insights",
        },
        {
          title: "Exports",
          url: "/dashboard#responses",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "/dashboard#settings",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "/dashboard#help",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "/dashboard#search",
      icon: IconSearch,
    },
  ],
  documents: [
    {
      name: "Data Library",
      url: "/dashboard#responses",
      icon: IconDatabase,
    },
    {
      name: "Reports",
      url: "/dashboard#insights",
      icon: IconReport,
    },
    {
      name: "Docs",
      url: "/dashboard#help",
      icon: IconFileWord,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession()
  
  const userData = session?.user ? {
    name: session.user.name || "User",
    email: session.user.email,
    avatar: session.user.image || "/codeguide-logo.png",
  } : {
    name: "Guest",
    email: "guest@example.com", 
    avatar: "/codeguide-logo.png",
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/">
                <Image src="/codeguide-logo.png" alt="CodeGuide" width={32} height={32} className="rounded-lg" />
                <span className="text-base font-semibold font-parkinsans">Survey IQ</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={staticData.navMain} />
        <NavDocuments items={staticData.documents} />
        <NavSecondary items={staticData.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
