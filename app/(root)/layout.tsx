import { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { BrainCircuit, UserCircle } from 'lucide-react'
import LogoutButton from '@/components/ui/LogoutButton'
import { getCurrentUser } from '@/lib/actions/auth.action'
import { redirect } from 'next/navigation'

const RootLayout = async ({ children }: { children: ReactNode }) => {
    const user = await getCurrentUser();
    if (!user) redirect("/sign-in");
    return (
        <div className="root-layout">
            <nav className="flex justify-between items-center w-full max-w-[1240px] mx-auto py-4">
                <Link href="/" className="flex items-center gap-1.5 shrink-0">
                    <BrainCircuit className="text-gold-200 size-7 sm:size-10" />
                    <h2 className="text-primary-100 font-bold text-sm sm:text-2xl tracking-tight" >
                        Smart AI Interview Coach
                    </h2>
                </Link>
                <div className="flex items-center gap-4">
                    <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                        <span className="font-semibold text-sm max-sm:hidden">{user.name}</span>
                        {user.imageUrl ? (
                            <Image src={user.imageUrl} alt="Profile" width={40} height={40} className="w-10 h-10 rounded-full object-cover border-2 border-primary-200" />
                        ) : (
                            <UserCircle size={40} className="text-primary-200" />
                        )}
                    </Link>
                    <LogoutButton />
                </div>
            </nav>
            {children}
        </div>
    )
}

export default RootLayout