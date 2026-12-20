"use client"

import { Suspense, type ReactNode } from "react"

import { AdminPageHost } from "@/components/admin/admin-page-host"
import { AdminReleaseBadge } from "@/components/admin/admin-release-badge"
import { AppSidebar } from "@/components/admin/navigation/app-sidebar"
import { PurgeCacheButton } from "@/components/admin/purge-cache-button"
import DynamicBreadcrumbs from "@/components/dynamic-breadcrumbs"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { usePublicFrontSlot } from "@/lib/public-front"

export function AdminChrome({ children }: { children: ReactNode }) {
  const { slot: Shell, ready } = usePublicFrontSlot("adminShell")
  const hosted = <AdminPageHost>{children}</AdminPageHost>
  if (!ready) return null
  if (Shell) return <Shell>{hosted}</Shell>

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 overflow-x-hidden">
        <header className="flex h-16 w-full min-w-0 shrink-0 items-center gap-2 overflow-hidden transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex min-w-0 flex-1 items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1 shrink-0" />
            <Separator orientation="vertical" className="mr-2 h-4 shrink-0" />
            <div className="min-w-0 flex-1 overflow-hidden">
              <Suspense fallback={<div>Loading...</div>}>
                <DynamicBreadcrumbs />
              </Suspense>
            </div>
            <Separator orientation="vertical" className="mx-2 hidden h-4 shrink-0 sm:block" />
            <div className="shrink-0">
              <AdminReleaseBadge />
            </div>
          </div>
          <PurgeCacheButton />
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-x-hidden p-4 py-6">{hosted}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
