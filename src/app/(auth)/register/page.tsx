import { Metadata } from 'next'
import RegisterForm from '@/components/auth/RegisterForm'

export const metadata: Metadata = {
  title: 'Register - SocietyTrack',
  description: 'Create your society maintenance account',
}

export default function RegisterPage() {
  return <RegisterForm />
}
