import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">User Login</h2>
          <p className="mt-2 text-sm text-gray-600">Access your coaching feed</p>
        </div>
        <LoginForm isAdminLogin={false} redirectPath="/" />
        <div className="text-center mt-4">
          <a href="/admin/login" className="text-sm text-blue-600 hover:underline">Go to Admin Login</a>
        </div>
      </div>
    </div>
  );
}
