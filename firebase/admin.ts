import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";


const initFirebaseAdmin = () => {
 const apps = getApps()   
    
    if(!apps.length){
        initializeApp({
            credential:cert({
                clientEmail:process.env.FIREBASE_CLIENT_EMAIL,
                privateKey:process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
                projectId:process.env.FIREBASE_PROJECT_ID,
            }),
            storageBucket: "ai-interview-8410d.firebasestorage.app"
        })
    }

    return {
        auth:getAuth(),
        db:getFirestore(),
        storage: getStorage(),
    }
 }


 export const {auth, db, storage} = initFirebaseAdmin()
