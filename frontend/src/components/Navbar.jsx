import React from "react";

export default function Navbar() {
  return (
    <header className="bg-blue-700 text-white w-full shadow-md">
      <div className="flex items-center py-4 px-6">
        {/* Logo placeholder - replace later with actual logo */}
        <div className="w-12 h-12 bg-white rounded-full mr-4"></div>

        {/* Organization Name & Tagline */}
        <div>
          <h1 className="text-xl font-bold">LearnBridge Kenya</h1>
          <p className="text-sm">Scholarships & Loans for University Students</p>
        </div>
      </div>
    </header>
  );
}
