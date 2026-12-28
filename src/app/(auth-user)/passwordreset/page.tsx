'use client'
import FormInput from '@/components/task/form-input'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { createClient } from '@/lib/supabase/client'
import { emailSchema } from '@/lib/utils/FormSchemas'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, RotateCcwKey } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React from 'react'
import {useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const PasswordResetPage = () => {
  const router = useRouter()
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      user_email: '',
    }
  })

  type userData = {
    user_email: string;
  }

  const OnSubmit = async (data: userData) => {
    const supabase = createClient();
    const {user_email} = data;

    const {error: autherror} = await supabase.auth.resetPasswordForEmail(user_email, {
      redirectTo: `${window.location.origin}/passwordreset/reset`
    })
    if (autherror) {
      toast.error(autherror.message)
      return;
    }
    toast.success("Email Sent, If account exist")
  }
  return (
    <div className="auth-block">
      <div className="flex items-center justify-between gap-2 mb-5">
        <button
          type="button"
          onClick={() => router.push('/login')}
          aria-label="Back to login"
          className="rounded-[6px] p-1.5 text-text-secondary hover:text-text-primary hover:bg-primary-light transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h3 className="text-center font-semibold">Password Reset</h3>
        <span className="size-8 shrink-0" aria-hidden="true" />
      </div>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(OnSubmit)} className='auth'>
              <FormInput form={form} name="user_email" placeholder="Email" />
              <Button className="mx-auto w-full text-primary-light px-8 bg-primary-light hover:bg-[hsl(120,20%,20%)] cursor-pointer" type='submit'>
                <h4>Password Reset Link</h4>
                <RotateCcwKey />
              </Button>
            </form>
        </Form>
    </div>
  )
}

export default PasswordResetPage