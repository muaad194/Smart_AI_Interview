import { getCurrentUser } from "@/lib/actions/auth.action";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/ui/ProfileForm";

const ProfilePage = async () => {
    const user = await getCurrentUser();
    if (!user) return redirect('/sign-in');

    return (
        <main className="flex flex-col items-center justify-center p-6 w-full max-w-[800px] mx-auto mt-10">
            <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
            <p className="text-zinc-400 mb-8 max-w-lg text-center">Manage your personal settings, display name, password, and secure your account.</p>
            
            <div className="w-full bg-dark-200 border border-dark-300 rounded-2xl p-6 sm:p-10 shadow-xl">
                <ProfileForm user={{
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    imageUrl: user.imageUrl || null,
                }} />
            </div>
        </main>
    );
}

export default ProfilePage;
