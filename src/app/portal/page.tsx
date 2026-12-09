"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/client";

export default function PortalIndex() {
  const r = useRouter();
  useEffect(() => {
    void getUser().then((user) => r.replace(user ? "/portal/dashboard" : "/portal/login"));
  }, [r]);
  return (
    <div className="min-h-screen grid place-items-center font-extrabold text-[#072852] bg-[#F4F8FD]">
      Opening Implant2Guide Portal…
    </div>
  );
}
