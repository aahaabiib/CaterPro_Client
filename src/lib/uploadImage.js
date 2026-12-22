import { api } from "./api";
import { toast } from "sonner";

// Cache successfully uploaded files

const uploaded = new WeakMap();

export async function uploadImage(file) {
  // Keep existing image URL

  if (typeof file === "string" || !file) {
    return file || "";
  }

  // Prevent unnecessary duplicate uploads

  if (uploaded.has(file)) {
    return uploaded.get(file);
  }

  const toastId = toast.loading(
    "Uploading image to ImgBB..."
  );

  try {
    // ==========================================
    // Read Selected Image
    // ==========================================

    const bitmap = await createImageBitmap(
      file
    ).catch(() => {
      throw new Error(
        "Cannot open this image. Choose another file."
      );
    });

    // ==========================================
    // Create Canvas
    // ==========================================

    const canvas = document.createElement(
      "canvas"
    );

    const scale = Math.min(
      1,
      1600 / Math.max(bitmap.width, bitmap.height)
    );

    canvas.width = Math.max(
      1,
      Math.round(bitmap.width * scale)
    );

    canvas.height = Math.max(
      1,
      Math.round(bitmap.height * scale)
    );

    // ==========================================
    // Draw Image
    // ==========================================

    const context = canvas.getContext("2d");

    if (!context) {
      bitmap.close();

      throw new Error(
        "Image processing is unavailable."
      );
    }

    context.drawImage(
      bitmap,
      0,
      0,
      canvas.width,
      canvas.height
    );

    bitmap.close();

    // ==========================================
    // Compress Image
    // ==========================================

    let image = canvas.toDataURL(
      "image/webp",
      0.9
    );

    if (image.length > 1800000) {
      image = canvas.toDataURL(
        "image/jpeg",
        0.72
      );
    }

    if (
      image.length > 1800000 ||
      image === "data:,"
    ) {
      throw new Error(
        "Please select a smaller image."
      );
    }

    // ==========================================
    // Send Image to Backend
    // ==========================================

    const { url } = await api.post(
      "/upload",
      {
        image,
      }
    );

    if (!url) {
      throw new Error(
        "Image URL was not received."
      );
    }

    uploaded.set(file, url);

    toast.success(
      "Image uploaded successfully",
      {
        id: toastId,
      }
    );

    return url;

  } catch (error) {
    toast.dismiss(toastId);

    throw error;
  }
}