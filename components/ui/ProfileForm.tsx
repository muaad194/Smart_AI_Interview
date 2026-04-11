"use client"

import { useState, useRef } from "react"
import { Button } from "./button"
import { Input } from "./input"
import { Label } from "./label"
import { UserCircle, UploadCloud, Loader2, Save } from "lucide-react"
import Image from "next/image"
import { toast } from "sonner"
import { auth, storage } from "@/firebase/client"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { updatePassword } from "firebase/auth"
import { updateUserProfile } from "@/lib/actions/auth.action"
import { useRouter } from "next/navigation"

export default function ProfileForm({ user }: { user: any }) {
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [name, setName] = useState(user.name || "")
    const [password, setPassword] = useState("")
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string>(user.imageUrl || "")
    const [loading, setLoading] = useState(false)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setImageFile(file)
            setPreviewUrl(URL.createObjectURL(file))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            let finalImageUrl = user.imageUrl

            // 1. Upload new image if provided
            if (imageFile) {
                try {
                    const storageRef = ref(storage, `avatars/${user.id}_${Date.now()}`);
                    const uploadResult = await uploadBytes(storageRef, imageFile);
                    finalImageUrl = await getDownloadURL(uploadResult.ref);
                } catch (err: any) {
                    console.error("Storage Error:", err);
                    toast.error(`Storage Error: ${err.message}. Check your Firebase Storage Rules!`);
                    setLoading(false);
                    return;
                }
            }

            // 2. Update password if provided
            if (password.trim() !== "") {
                const currentUser = auth.currentUser
                if (currentUser) {
                    await updatePassword(currentUser, password)
                } else {
                    toast.error("Security re-authentication required to change password. Please log out and back in.")
                }
            }

            // 3. Update Name & Image URL in Database
            const result = await updateUserProfile({
                userId: user.id,
                name: name,
                imageUrl: finalImageUrl
            })

            if (result.success) {
                toast.success("Profile updated successfully!")
                router.refresh()
            } else {
                toast.error(result.message)
            }

        } catch (error: any) {
            console.error(error)
            toast.error(error?.message || "Failed to update profile.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            
            <div className="flex flex-col sm:flex-row gap-6 items-center border-b border-dark-300 pb-8">
                <div 
                    className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-dark-300 bg-dark-400 flex items-center justify-center cursor-pointer group"
                    onClick={() => fileInputRef.current?.click()}
                >
                    {previewUrl ? (
                        <Image src={previewUrl} alt="Avatar" layout="fill" objectFit="cover" />
                    ) : (
                        <UserCircle size={60} className="text-zinc-500" />
                    )}
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <UploadCloud className="text-white" size={30} />
                    </div>
                </div>
                
                <div className="flex flex-col gap-1 text-center sm:text-left">
                    <h3 className="font-bold text-xl text-white">Profile Picture</h3>
                    <p className="text-sm text-zinc-400">Click the avatar to upload a professional headshot. Max size 2MB.</p>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/*" 
                        className="hidden" 
                    />
                    <Button 
                        type="button" 
                        variant="link" 
                        className="p-0 h-auto justify-start text-primary-200 mt-1"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Upload new image
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 pt-2">
                <div className="flex flex-col gap-2">
                    <Label htmlFor="name" className="text-zinc-300">Display Name</Label>
                    <Input 
                        id="name" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        placeholder="John Doe"
                        className="bg-dark-300 border-dark-400 text-white"
                        required
                    />
                </div>
                
                <div className="flex flex-col gap-2">
                    <Label htmlFor="email" className="text-zinc-300">Email Address (Read-only)</Label>
                    <Input 
                        id="email" 
                        value={user.email} 
                        disabled
                        className="bg-dark-400 border-dark-400 text-zinc-500 cursor-not-allowed opacity-70"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="password" className="text-zinc-300">New Password (Optional)</Label>
                    <Input 
                        id="password" 
                        type="password"
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        placeholder="Leave blank to keep current password"
                        className="bg-dark-300 border-dark-400 text-white"
                    />
                </div>
            </div>

            <Button 
                type="submit" 
                className="mt-4 w-full sm:w-auto self-end bg-primary-200 hover:bg-primary-200/80 text-white font-bold py-6 px-8 rounded-xl flex items-center justify-center gap-2"
                disabled={loading}
            >
                {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                {loading ? "Saving Changes..." : "Save Profile"}
            </Button>
        </form>
    )
}
