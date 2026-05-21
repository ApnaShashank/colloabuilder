import React from "react";

export function Logo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img 
      src="https://ik.imagekit.io/DEMOPROJECT/8e860f02-ad41-4d82-b951-335a7cb9d3db.png"
      alt="Colloabuilder Logo"
      className={`${className} object-contain`}
    />
  );
}

