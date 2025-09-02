// Footer.jsx
import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-4 text-center">
      <p className="text-sm">
        &copy; {new Date().getFullYear()} Learn-Bridge. All Rights Reserved.
      </p>
    </footer>
  );
};

export default Footer;
