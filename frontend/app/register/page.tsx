import type { Metadata } from 'next';
import Link from 'next/link';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { AuthShell } from '@/components/auth/AuthShell';

export const metadata: Metadata = { title: 'Sign Up' };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join EventHub to RSVP, save favorites, and submit your own events."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-brand hover:underline">Log in</Link></>}
    >
      <RegisterForm />
    </AuthShell>
  );
}
