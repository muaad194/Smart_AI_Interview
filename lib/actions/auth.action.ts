'use server'
import { db, auth } from "@/firebase/admin";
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

export async function getInterviewsByUserId(userId: string): Promise<Interview[] | null> {

    const interviews = await db.collection('interviews')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .get();

    return interviews.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
    })) as Interview[];

}

export async function getLatestInterviews(params: GetLatestInterviewsParams): Promise<Interview[] | null> {

    const {userId, limit = 20} = params;

    const interviews = await db.collection('interviews')
    .orderBy('createdAt', 'desc')
    .where('finalized', '==', true)
    .where('userId', '!=', userId)
    .limit(limit)
    .get();

    return interviews.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
    })) as Interview[];

}