'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function signup(prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const passwordConfirm = formData.get('passwordConfirm') as string
  
  if (!email || !password || !passwordConfirm) {
    return { error: '모든 필드를 입력해주세요.' }
  }

  if (password !== passwordConfirm) {
    return { error: '비밀번호가 일치하지 않습니다.' }
  }

  if (password.length < 6) {
    return { error: '비밀번호는 최소 6자 이상이어야 합니다.' }
  }

  const supabase = await createClient()

  // Sign up the user
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
    },
  })

  if (error) {
    if (error.status === 422) {
       return { error: '유효하지 않은 이메일 형식입니다.' }
    }
    return { error: '회원가입 중 오류가 발생했습니다. (' + error.message + ')' }
  }

  return { success: true, message: '회원가입이 완료되었습니다. 이메일 인증을 진행해주세요 (설정에 따라 즉시 로그인될 수 있습니다).' }
}
