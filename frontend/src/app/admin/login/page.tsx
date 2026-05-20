import LoginForm from '@/components/auth/LoginForm';

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="max-w-md w-full space-y-8 bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-white">Admin Login</h2>
          <p className="mt-2 text-sm text-gray-400">Manage coaching feeds</p>
        </div>
        <LoginForm isAdminLogin={true} redirectPath="/admin" dark={true} />
        <div className="text-center mt-4">
          <a href="/login" className="text-sm text-blue-400 hover:underline">Go to User Login</a>
        </div>
      </div>
    </div>
  );
}
