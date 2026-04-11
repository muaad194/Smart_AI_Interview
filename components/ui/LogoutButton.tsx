"use client"

import { LogOut } from "lucide-react"
import { signOut } from "@/lib/actions/auth.action"
import { auth } from "@/firebase/client"
import { signOut as firebaseSignOut } from "firebase/auth"
import { useRouter } from "next/navigation"

export default function LogoutButton() {
    const router = useRouter()

    const handleLogout = async () => {
        try {
            // 1. Sign out from Firebase Client
            await firebaseSignOut(auth)
            
            // 2. Clear Session Cookie via Server Action
            await signOut()
            
            // 3. Redirect
            router.push("/sign-in")
            router.refresh()
        } catch (error) {
            console.error("Logout error:", error)
        }
    }

    return (
        <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-dark-300 transition-colors text-zinc-400 hover:text-destructive-100 group"
            title="Log out"
        >
            <LogOut size={20} className="group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Logout</span>
        </button>
    )
}
