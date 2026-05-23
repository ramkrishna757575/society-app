import { Metadata } from 'next'
import LoginForm from '@/components/auth/LoginForm'

export const metadata: Metadata = {
  title: 'Login - SocietyTrack',
  description: 'Login to your society maintenance account',
}

export default function LoginPage() {
  return <LoginForm />
}
