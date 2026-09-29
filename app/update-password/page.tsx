import type { Metadata } from 'next'
import UpdatePasswordForm from "@/components/auth/UpdatePasswordForm";

export const metadata: Metadata = {
    robots: { index: false, follow: false },
}

export default function page() {
    return (
        <div className="flex h-screen items-center justify-center">
            <UpdatePasswordForm />
        </div>
    )
}
