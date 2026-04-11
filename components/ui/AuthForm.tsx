"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { BrainCircuit } from "lucide-react"
import Link from "next/link"
import { z } from "zod"

import { Button } from "./button"
import { Form } from "@/components/ui/form"
import FormField from "@/components/ui/FormField"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/firebase/client"
import { signUp, signIn } from "@/lib/actions/auth.action"

const authFormSchema = (type: FormType) => {
    return z.object({
        username: type === 'sign-in' ? z.string().optional() : z.string().min(3, "Username must be at least 3 characters long"),
        email: z.string().email(),
        password: z.string().min(6, "Password must be at least 6 characters long"),
    })

}
const AuthForm = ({ type }: { type: FormType }) => {
    const router = useRouter();
    const formSchema = authFormSchema(type);

    //1.define form
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: "",
            email: "",
            password: "",
        },
    })

    //2.define submit handler
    async function onSubmit(values: z.infer<typeof formSchema>) {

        try {

            if (type === "sign-up") {
                const { email, password, username } = values;
                const userCredentials = await createUserWithEmailAndPassword(auth, email, password);
                const result = await signUp({
                    uid: userCredentials.user.uid,
                    email,
                    password,
                    name: username!,
                })

                if (!result?.success) {
                    toast.error(result?.message)
                    return;
                }

                toast.success("Account created successfully")
                router.push("/sign-in")

            } else {

                const {email, password} = values;
                const userCredentials = await signInWithEmailAndPassword(auth, email, password);
                const idToken = await userCredentials.user.getIdToken();
               if(!idToken){
                toast.error("Sign in failed")
                return;
               }
               await signIn({
                email,
                idToken,
               })

                toast.success("Signed in successfully")
                router.push('/')
            }

        } catch (error) {
            console.log(error)
            toast.error(`Something went wrong : ${error}`)
        }


    }

    const isSignIn = type === "sign-in"
    const isSignUp = type === "sign-up"


    return (
        <div className="card-border lg:min-w-[566px]">

            <div className="flex flex-col gap-6 card py-14 px-10">
                <Link href="/" className="flex flex-row items-center gap-2 mb-10 w-full justify-center">
                    <BrainCircuit size={40} className="text-gold-200" />
                    <h1 className="text-2xl font-bold">Smart AI Interview Coach</h1>
                </Link>
                <h3 className="text-xl font-semibold text-center">{isSignIn ? 'Sign In' : 'Sign Up'}</h3>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className=" w-full space-y-6 mt-4 form">

                        {!isSignIn && <FormField control={form.control} name="username" label="Username" placeholder="Type Your Name" />}
                        <FormField control={form.control} name="email" label="Email" placeholder="Type Your Email" type="email" />
                        <FormField control={form.control} name="password" label="Password" placeholder="Enter Your Password" type="password" />

                        <Button className="btn" type="submit">{isSignIn ? "Sign In" : "Create an Account"}</Button>
                    </form>
                    <p className="text-center mt-4">
                        {isSignIn ? "Don't have an account?" : "Already have an account?"}
                        <Link href={isSignIn ? "/sign-up" : "/sign-in"} className="text-primary-200 font-bold ml-2">
                            {isSignIn ? "Sign Up" : "Sign In"}
                        </Link>
                    </p>
                </Form>


            </div>
        </div>
    )
}

export default AuthForm