import LoginForm from '@/components/auth/LoginForm';
import Image from "next/image";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center">

      {/* Background Image */}
      <div className="absolute inset-0 -z-10">
  <Image
    src="/images/auth.png"
    alt="Hotel Background"  
    fill
    priority
    className="object-cover"
  />
  <div className="absolute inset-0 bg-purple-900/20" />
</div>

      <div className="relative z-10 max-w-md w-full space-y-8  p-8 rounded-lg shadow-lg">
        <h2 className="text-center text-3xl font-extrabold text-yellow-400">
          Login
        </h2>

        <LoginForm />
      </div>
    </div>
  );
}
