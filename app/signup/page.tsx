import SignUpForm from '@/components/auth/SignUpForm';
import Image from 'next/image';

export default function SignUpPage() {
  return (
    <div className="w-full min-h-screen bg-gray-50">

      {/* Hero Section */}
      <div className="relative h-22 w-full">
        <Image
          src="/images/auth.png"
          alt="Hero"
          fill
          className="w-full h-full object-cover object-center"
        />
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Floating Title */}
      <div className="relative flex justify-center -mt-10">
        <h2 className="bg-[#050A30] border border-gray-400 text-white px-6 py-3 rounded-30 shadow-xl text-xl font-semibold">
          Create your account
        </h2>
      </div>

      {/* Form Section */}
      <div className="max-w-2xl mx-auto mt-6 mb-16 px-6">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-lg shadow-lg">
          <SignUpForm />
        </div>
      </div>

    </div>
  );
}
