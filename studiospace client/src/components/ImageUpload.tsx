"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2 } from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_KEY || "";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

interface ImageUploadProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}

/**
 * Uploads an image file to imgbb and stores the returned public URL.
 * Falls back to a manual URL field when no NEXT_PUBLIC_IMGBB_KEY is set.
 */
export default function ImageUpload({
  label,
  value,
  onChange,
  hint,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    try {
      setUploading(true);

      if (IMGBB_KEY) {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result;
            if (typeof result === "string") {
              resolve(result.split(",")[1] || "");
            } else {
              reject(new Error("Could not read the file."));
            }
          };
          reader.onerror = () => reject(new Error("Could not read the file."));
          reader.readAsDataURL(file);
        });

        const body = new FormData();
        body.append("image", base64);

        const response = await fetch(
          `https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`,
          { method: "POST", body }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data?.data?.url) {
          throw new Error(data?.error?.message || "Image upload failed.");
        }

        onChange(data.data.url as string);
        toast.success("Image uploaded successfully.");
        return;
      }

      // No imgbb key configured: proxy through the backend upload endpoint.
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject(new Error("Could not read the file."));
          }
        };
        reader.onerror = () => reject(new Error("Could not read the file."));
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${API_URL}/upload/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ image: dataUrl }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.url) {
        throw new Error(data?.message || "Image upload failed.");
      }

      onChange(data.url as string);
      toast.success("Image uploaded successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void uploadFile(file);
  };

  return (
    <div>
      <label className="mb-2 block font-medium">{label}</label>

      <div
        role="button"
        tabIndex={0}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (!uploading && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!uploading) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          if (uploading) return;
          const file = event.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition ${
          dragOver
            ? "border-[#ff6b35] bg-orange-50"
            : "border-gray-300 bg-gray-50 hover:border-[#ff6b35]"
        }`}
      >
        {uploading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-[#ff6b35]" />
            <span className="text-sm text-gray-600">Uploading...</span>
          </>
        ) : (
          <>
            <ImagePlus className="h-6 w-6 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">
              Click or drag an image here to upload
            </span>
            <span className="text-xs text-gray-500">
              JPG, PNG or WebP — up to 5 MB
            </span>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
        aria-label={`${label} file picker`}
      />

      <input
        type="url"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://example.com/image.jpg"
        className="mt-3 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
      />

      <p className="mt-2 text-xs text-gray-500">
        {hint ||
          "Upload a file or paste an image URL. The link appears here after uploading."}
      </p>

      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt="Selected preview"
          className="mt-3 h-32 w-full rounded-lg object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}
    </div>
  );
}
