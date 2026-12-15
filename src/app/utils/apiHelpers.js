/**
 * Helper request: deteksi error jaringan sementara, pesan ramah, dan retry.
 */

export function isRetryableNetworkError(error) {
  if (!error) return false;
  // Jangan retry auth / validation
  const status = error.response?.status;
  if (status === 401 || status === 403 || status === 400 || status === 404 || status === 422) {
    return false;
  }
  if (status >= 500) return true;
  if (error.response) return false;

  const code = error.code;
  return (
    code === "ERR_NETWORK" ||
    code === "ECONNABORTED" ||
    code === "ETIMEDOUT" ||
    code === "ECONNRESET" ||
    error.message === "Network Error"
  );
}

export function friendlyApiError(
  error,
  fallback = "Terjadi kesalahan saat menyimpan data"
) {
  const status = error?.response?.status;
  const serverMessage = error?.response?.data?.message;

  if (status === 401) {
    return (
      serverMessage ||
      "Sesi telah berakhir. Silakan login kembali, lalu kirim ulang formulir."
    );
  }
  if (status === 403) {
    return serverMessage || "Anda tidak memiliki hak untuk tindakan ini.";
  }
  if (error?.code === "ECONNABORTED") {
    return "Koneksi timeout. Periksa jaringan lalu coba kirim ulang.";
  }
  if (
    !error?.response &&
    (error?.code === "ERR_NETWORK" || error?.message === "Network Error")
  ) {
    return "Koneksi jaringan bermasalah (sering terjadi jika form lama terbuka atau laptop sleep). Periksa internet, lalu coba kirim ulang — data form tidak hilang.";
  }
  return serverMessage || error?.message || fallback;
}

export async function withNetworkRetry(
  fn,
  { retries = 2, delayMs = 900 } = {}
) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const canRetry =
        attempt < retries && isRetryableNetworkError(error);
      if (!canRetry) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, delayMs * (attempt + 1))
      );
    }
  }
  throw lastError;
}
