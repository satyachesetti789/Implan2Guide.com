"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import PortalShell from "@/components/PortalShell";
import BrandLogo from "@/components/BrandLogo";
import { getUser, apiJson } from "@/lib/client";
import {
  ImagePlus,
  CheckCircle2,
  RotateCcw,
  Loader2,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

export default function BrandingPage() {
  const router = useRouter();
  const [founderPhoto, setFounderPhoto] = useState("/images/dr-anitha-chesetti.jpg");
  const [customLogoUrl, setCustomLogoUrl] = useState("");
  const [uploading, setUploading] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  async function loadBranding() {
    const res = await fetch("/api/branding");
    const d = await res.json();
    setFounderPhoto(d.founderPhotoUrl || "/images/dr-anitha-chesetti.jpg");
    setCustomLogoUrl(d.brandLogoUrl || "");
  }

  useEffect(() => {
    void getUser().then((user) => {
      if (!user) router.replace("/portal/login");
      else if (user.role !== "lab") router.replace("/portal/dashboard");
      else void loadBranding().catch(() => setNotice("Unable to load branding settings."));
    });
  }, [router]);

  async function uploadSingleFile(
    type: "founder_photo" | "brand_logo",
    file: File
  ) {
    setUploading(type);
    setNotice("");
    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("file", file);
      await apiJson("/api/branding", { method: "POST", body: fd });
      await loadBranding();
      setNotice(
        type === "founder_photo"
          ? "Dr. Anitha Chesetti's photograph has been saved and published live."
          : "Implant2Guide logo image has been saved and published across the website & portal."
      );
    } catch (e: unknown) {
      setNotice(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(null);
      if (photoInputRef.current) photoInputRef.current.value = "";
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  }

  async function resetAsset(type: "founder_photo" | "brand_logo") {
    setUploading(type);
    setNotice("");
    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("reset", "true");
      await apiJson("/api/branding", { method: "POST", body: fd });
      await loadBranding();
      setNotice("Restored original Implant2Guide asset.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to restore the asset.");
    } finally { setUploading(null); }
  }

  return (
    <PortalShell
      title="Photo & Brand Assets — Implant2Guide"
      subtitle="Manage Dr. Anitha Chesetti's original LinkedIn portrait photograph and Implant2Guide logo."
      action={
        <Link
          href="/#doctor"
          className="inline-flex items-center gap-2 bg-[#072852] hover:bg-[#0677B6] text-white font-bold px-4 py-3 rounded-2xl text-sm transition"
        >
          View Live Website <ExternalLink className="w-4 h-4" />
        </Link>
      }
    >
      {notice && (
        <div role="status" className="bg-[#EBF5FF] border border-blue-200 text-[#072852] rounded-2xl px-5 py-4 font-bold flex items-center gap-2.5 mb-6 animate-fadeUp">
          <CheckCircle2 className="w-5 h-5 text-[#0677B6] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white border border-blue-100 rounded-[24px] p-6 shadow-xs flex flex-col">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0677B6]">
            Founder Photograph
          </span>
          <h2 className="text-xl font-extrabold text-[#072852] mt-1">
            Dr. Anitha Chesetti — Original Photo
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Displaying Dr. Anitha Chesetti&apos;s exact unmodified LinkedIn photograph across Implant2Guide.
          </p>

          <div className="mt-5 rounded-2xl overflow-hidden border-2 border-blue-100 bg-[#DCE3EC] w-[220px] h-[220px] mx-auto flex items-center justify-center">
            <img
              src={founderPhoto}
              alt="Dr. Anitha Chesetti"
              className="w-full h-full object-cover"
            />
          </div>

          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) uploadSingleFile("founder_photo", e.target.files[0]);
            }}
          />

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={uploading === "founder_photo"}
              onClick={() => photoInputRef.current?.click()}
              className="flex-1 inline-flex justify-center items-center gap-2 bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold px-5 py-3 rounded-xl text-sm transition"
            >
              {uploading === "founder_photo" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4" /> Upload Higher-Res File
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => resetAsset("founder_photo")}
              className="inline-flex items-center gap-1.5 border-2 border-blue-100 hover:border-[#0677B6] text-[#072852] font-bold px-4 py-3 rounded-xl text-sm"
            >
              <RotateCcw className="w-4 h-4" /> Original Photo
            </button>
          </div>
        </section>

        <section className="bg-white border border-blue-100 rounded-[24px] p-6 shadow-xs flex flex-col">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0677B6]">
            Brand Identity
          </span>
          <h2 className="text-xl font-extrabold text-[#072852] mt-1">
            Implant2Guide — Logo
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Displayed across the main website navigation, footer, Dentist Login screen, and Implant2Guide portal.
          </p>

          <div className="mt-5 rounded-2xl border-2 border-blue-100 bg-white h-[220px] flex items-center justify-center p-6">
            <BrandLogo size="lg" customLogoUrl={customLogoUrl} />
          </div>

          <input
            ref={logoInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) uploadSingleFile("brand_logo", e.target.files[0]);
            }}
          />

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={uploading === "brand_logo"}
              onClick={() => logoInputRef.current?.click()}
              className="flex-1 inline-flex justify-center items-center gap-2 bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold px-5 py-3 rounded-xl text-sm transition"
            >
              {uploading === "brand_logo" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4" /> Upload Custom Logo File
                </>
              )}
            </button>
            {customLogoUrl && (
              <button
                type="button"
                onClick={() => resetAsset("brand_logo")}
                className="inline-flex items-center gap-1.5 border-2 border-blue-100 hover:border-[#0677B6] text-[#072852] font-bold px-4 py-3 rounded-xl text-sm"
              >
                <RotateCcw className="w-4 h-4" /> Reset Logo
              </button>
            )}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
