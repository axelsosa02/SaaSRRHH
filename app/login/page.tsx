import type { Metadata } from 'next'
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = {
    robots: { index: false, follow: false },
}

export default function page() {
    return (
        <AuthForm type="sign-in" />
    )
}
