// =============================================================================
// EasyFile — Mock API Service Layer
// =============================================================================
// Every function in this file simulates a backend API call.
// To connect to a real backend, replace the body of each function with a real
// fetch/axios call. The function signatures and return shapes should stay the
// same so components don't need to change.
// =============================================================================

export interface ProcessedFileResult {
  success: boolean;
  fileName: string;
  originalSize: string;
  processedSize: string;
  downloadUrl: string;
  message: string;
}

export interface AuthResult {
  success: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    avatar: string;
  };
  error?: string;
}

// ---------------------------------------------------------------------------
// Helper: simulate network delay
// ---------------------------------------------------------------------------
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Helper: check if a filename should trigger a mock error
// ---------------------------------------------------------------------------
function shouldFail(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return lower.includes("error") || lower.includes("fail");
}

// ---------------------------------------------------------------------------
// Helper: format bytes to human-readable string
// ---------------------------------------------------------------------------
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

// =============================================================================
// TOOL API FUNCTIONS
// =============================================================================

// TODO: replace with real API call to POST /api/tools/compress-pdf
export async function compressPdf(file: File): Promise<ProcessedFileResult> {
  await delay(1800);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to compress PDF. The file may be corrupted or password-protected.",
    };
  }

  const compressedSize = Math.round(file.size * 0.45);
  return {
    success: true,
    fileName: file.name.replace(".pdf", "_compressed.pdf"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(compressedSize),
    downloadUrl: "#mock-download",
    message: `Compressed by ${Math.round((1 - compressedSize / file.size) * 100)}%`,
  };
}

// TODO: replace with real API call to POST /api/tools/excel-to-pdf
export async function excelToPdf(file: File): Promise<ProcessedFileResult> {
  await delay(2000);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert Excel file. Unsupported format or corrupted file.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.(xlsx?|csv)$/i, ".pdf"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 1.2)),
    downloadUrl: "#mock-download",
    message: "Successfully converted to PDF",
  };
}

// TODO: replace with real API call to POST /api/tools/resize-image
export async function resizeImage(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to resize image. The file format is not supported.",
    };
  }

  const resizedSize = Math.round(file.size * 0.6);
  return {
    success: true,
    fileName: file.name.replace(/\.(\w+)$/, "_resized.$1"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(resizedSize),
    downloadUrl: "#mock-download",
    message: "Resized to 1280×720",
  };
}

// TODO: replace with real API call to POST /api/tools/convert-image
export async function convertJpgToPng(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert image. The file may be corrupted.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.(jpe?g)$/i, ".png"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 1.4)),
    downloadUrl: "#mock-download",
    message: "Successfully converted JPG → PNG",
  };
}

// TODO: replace with real API call to POST /api/tools/convert-image
export async function convertPngToJpg(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert image. The file may be corrupted.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.png$/i, ".jpg"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 0.5)),
    downloadUrl: "#mock-download",
    message: "Successfully converted PNG → JPG",
  };
}

// TODO: replace with real API call to POST /api/tools/convert-image
export async function convertJpgToWebp(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert image. The file may be corrupted.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.(jpe?g)$/i, ".webp"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 0.35)),
    downloadUrl: "#mock-download",
    message: "Successfully converted JPG → WebP",
  };
}

// =============================================================================
// AUTH API FUNCTIONS
// =============================================================================

// TODO: replace with real API call to POST /api/auth/login
export async function loginUser(
  email: string,
  password: string
): Promise<AuthResult> {
  await delay(1000);

  if (password === "wrongpassword") {
    return {
      success: false,
      error: "Invalid email or password. Please try again.",
    };
  }

  return {
    success: true,
    user: {
      id: "mock-user-1",
      name: email.split("@")[0],
      email,
      avatar: email.split("@")[0].charAt(0).toUpperCase(),
    },
  };
}

// TODO: replace with real API call to POST /api/auth/google
export async function loginWithGoogle(): Promise<AuthResult> {
  await delay(1000);

  return {
    success: true,
    user: {
      id: "google-user-" + Date.now(),
      name: "Alex Morgan",
      email: "alex.morgan@gmail.com",
      avatar: "G",
    },
  };
}

// TODO: replace with real API call to POST /api/auth/send-otp
export async function sendOtp(email: string): Promise<{ success: boolean; message?: string; error?: string }> {
  await delay(1000);

  if (email.toLowerCase() === "exists@example.com") {
    return {
      success: false,
      error: "An account with this email already exists.",
    };
  }

  return {
    success: true,
    message: "A 4-digit verification code has been sent to " + email,
  };
}

// TODO: replace with real API call to POST /api/auth/verify-otp
export async function verifyOtp(
  name: string,
  email: string,
  _password: string,
  otp: string
): Promise<AuthResult> {
  await delay(1200);

  if (otp === "0000" || otp.length !== 4) {
    return {
      success: false,
      error: "Invalid OTP code. Please enter a valid 4-digit code.",
    };
  }

  return {
    success: true,
    user: {
      id: "mock-user-" + Date.now(),
      name,
      email,
      avatar: name.charAt(0).toUpperCase(),
    },
  };
}


// TODO: replace with real API call to POST /api/auth/signup
export async function signupUser(
  name: string,
  email: string,
  _password: string
): Promise<AuthResult> {
  await delay(1200);

  if (email.toLowerCase() === "exists@example.com") {
    return {
      success: false,
      error: "An account with this email already exists.",
    };
  }

  return {
    success: true,
    user: {
      id: "mock-user-" + Date.now(),
      name,
      email,
      avatar: name.charAt(0).toUpperCase(),
    },
  };
}

