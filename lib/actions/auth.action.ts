'use server'
import { db, auth, storage } from "@/firebase/admin";
import { cookies } from "next/headers";

const ONE_WEEK = 60 * 60 * 24 * 7;

export async function signUp(praams: SignUpParams) {

    const { uid, email, password, name } = praams;
    try {
        const userRecord = await db.collection('users').doc(uid).get();

        if (userRecord.exists) {
            return {
                success: false,
                message: 'User already exists. Please sign in instead',
            };
        }

        await db.collection('users').doc(uid).set({
            email,
            name,
            createdAt: new Date(),
        });

        return {
            success: true,
            message: 'Account created successfully. Please sign in',
        };


    } catch (e: any) {

        console.log('Error in sign up', e);

        if (e.code === 'auth/email-already-exists') {
            return {
                success: false,
                message: 'Email already exists',
            };

        }

        return {
            success: false,
            message: 'Failed to Creat an account',
        };

    }

}

export async function signIn(praams: SignInParams) {

    const { email, idToken } = praams;
    try {
        const userRecord = await auth.getUserByEmail(email);
        if (!userRecord) {
            return {
                success: false,
                message: 'User does not exist. Create an account',
            };
        }
        await setSessionCookie(idToken);
        return {
            success: true,
            message: 'Signed in successfully',
        };
    } catch (e: any) {
        console.log('Error in sign in', e);
        return {
            success: false,
            message: 'Failed to sign in',
        };
    }

}

export async function setSessionCookie(idToken: string) {

    const cookieStore = await cookies();

    const sessionCookie = await auth.createSessionCookie(idToken, {
        expiresIn: ONE_WEEK * 1000,
    });

    cookieStore.set('session', sessionCookie, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: ONE_WEEK,
        path: '/',
    });
}

export async function getCurrentUser() {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    if (!sessionCookie) {
        return null;
    }
    try {
        const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
        const userRecord = await db.collection('users').doc(decodedClaims.uid).get();

        if (!userRecord.exists) return null;

        return {
            ...userRecord.data(),
            id: decodedClaims.uid,
        } as User;

    } catch (e) {
        console.log('Error in get current user', e);
        return null;
    }
}

export async function isAuthenticated() {
    const user = await getCurrentUser();
    return !!user;
}

export async function updateUserProfile(params: { userId: string, name?: string, imageUrl?: string }) {
    try {
        const updateData: any = {};
        if (params.name) updateData.name = params.name;
        if (params.imageUrl) updateData.imageUrl = params.imageUrl;
        
        await db.collection('users').doc(params.userId).update(updateData);
        return { success: true, message: 'Profile updated successfully' };
    } catch (e) {
        console.error('Error updating profile', e);
        return { success: false, message: 'Failed to update profile' };
    }
}

export async function uploadProfileImage(formData: FormData) {
    try {
        const file = formData.get("file") as File;
        const userId = formData.get("userId") as string;
        
        if (!file || !userId) {
            return { success: false, message: "Missing file or user ID" };
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const bucket = storage.bucket();
        const fileExtension = file.name.split('.').pop();
        const fileName = `avatars/${userId}_${Date.now()}.${fileExtension}`;
        const fileRef = bucket.file(fileName);

        await fileRef.save(buffer, {
            metadata: { contentType: file.type }
        });

        // Generate a persistent signed URL instead of forcing makePublic() which is blocked by modern GCP buckets
        const [publicUrl] = await fileRef.getSignedUrl({
            action: 'read',
            expires: '01-01-2100'
        });
        
        return { success: true, url: publicUrl };
    } catch (e) {
        console.error("Error uploading profile image:", e);
        return { success: false, message: "Failed to upload image" };
    }
}

export async function signOut() {
    const cookieStore = await cookies();
    cookieStore.delete('session');
    return { success: true };
}

