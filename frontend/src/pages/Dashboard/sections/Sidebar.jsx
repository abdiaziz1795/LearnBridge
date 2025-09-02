import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="w-64 h-screen bg-green-700 text-white flex flex-col p-4">
      {/* Logo */}
      <div className="flex items-center mb-8">
        <img 
          src="/logo.png" // Replace with your actual logo path
          alt="Logo" 
          className="w-12 h-12 mr-2 rounded-full"
        />
        <span className="text-2xl font-bold">Dashboard</span>
      </div>

      {/* Links */}
      <nav className="flex flex-col gap-4">
        <Link
          to="/dashboard/funds-appeal"
          className="hover:bg-green-600 px-3 py-2 rounded-md"
        >
          Funds Appeal
        </Link>
        <Link
          to="/dashboard/disbursement-progress"
          className="hover:bg-green-600 px-3 py-2 rounded-md"
        >
          Disbursement Progress
        </Link>
        <Link
          to="/dashboard/profile"
          className="hover:bg-green-600 px-3 py-2 rounded-md"
        >
          Visit Your Profile
        </Link>
      </nav>
    </div>
  );
}
