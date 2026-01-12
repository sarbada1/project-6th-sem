import React from "react";

function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-center items-center mt-5">{children}</div>
  );
}

export default layout;
