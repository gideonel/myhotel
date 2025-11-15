export default function ChooseRole() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-white bg-purple-900/60">
      <h1 className="text-2xl font-bold mb-6">Login As</h1>

      <div className="space-y-4 w-64">
        <a
          href="/login?role=admin"
          className="block text-center py-3 rounded-lg bg-yellow-700 hover:bg-yellow-800 font-semibold"
        >
          Admin
        </a>

        <a
          href="/login?role=staff"
          className="block text-center py-3 rounded-lg bg-yellow-700 hover:bg-yellow-800 font-semibold"
        >
          Staff
        </a>
      </div>
    </div>
  );
}
