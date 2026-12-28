'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const handleOAuthRedirect = async () => {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.user) {
        toast.error('No active session found.');
        router.push('/login');
        return;
      }

      // ✅ Call API route to insert/check user in DB using server-verified session
      const res = await fetch('/api/ensure-user', {
        method: 'POST',
      });

      if (!res.ok) {
        toast.error('User setup failed');
        router.push('/login');
        return;
      }

      toast.success('Logged in successfully!');
      router.push('/u/home');
    };

    handleOAuthRedirect();
  }, [router]);

  return <div className="p-10 text-center text-lg">Logging you in...</div>;
}
