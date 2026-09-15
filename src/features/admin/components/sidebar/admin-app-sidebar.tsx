
import { Flower } from 'lucide-react'
import { getLocale } from 'next-intl/server'
import MainNavSidebar from './main-nav-sidebar'
import UserMenu from './user-menu'
import { Link } from '@/src/i18n/navigation'
import { UserData } from '@/src/features/auth/types/auth'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/src/shared/components/ui/sidebar'
import RoseIcon from '@/public/icons/rose-icon'



export default async function AdminAppSidebar({ user }: { user: UserData }) {
    const locale = await getLocale()
    return (
        <Sidebar side={locale === "ar" ? "right" : "left"} collapsible="icon" className='border-none ' >
            <SidebarHeader>
                <Link href="/" className="flex-justify-center items-center shrink-0 no-underline lg:me-2">
                    <RoseIcon className="h-9 sm:h-10 w-auto" />
                </Link>            </SidebarHeader>
            <SidebarContent className='p-4'>
                <Link href={"/"} className={"w-full flex items-center justify-center gap-3 px-2.5 py-1.5 rounded-lg bg-maroon-600 hover:bg-maroon-700 dark:bg-ds-bg-primary text-white dark:text-black font-semibold"}>
                    <Flower className='text-current' />
                    <span>Preview website</span>
                </Link>
                <MainNavSidebar />
            </SidebarContent>
            <SidebarFooter >
                <UserMenu user={user} />
            </SidebarFooter>
        </Sidebar>
    )
}
