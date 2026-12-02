import type { TechnologyFingerprint } from "../fingerprint";

/** Bancos de dados e lugares onde o app guarda arquivos. */
export const DATA_SERVICE_FINGERPRINTS: readonly TechnologyFingerprint[] = [
  {
    technology: { id: "supabase", name: "Supabase", kind: "database" },
    signals: [
      { source: "resource-url", pattern: /\.supabase\.co\b/i },
      { source: "script", pattern: /https:\/\/[a-z0-9]{20}\.supabase\.co\b/i },
      { source: "cookie", pattern: /^sb-[a-z0-9]+-auth-token/i },
    ],
  },
  {
    technology: { id: "firebase", name: "Firebase", kind: "database" },
    signals: [
      { source: "resource-url", pattern: /\.firebaseio\.com\b|\/__\/firebase\//i },
      {
        source: "script",
        pattern:
          /[a-z0-9-]+\.firebaseio\.com|firestore\.googleapis\.com|[a-z0-9-]+\.firebaseapp\.com/i,
      },
    ],
  },
  {
    technology: { id: "firebase-storage", name: "Firebase Storage", kind: "storage" },
    signals: [
      { source: "resource-url", pattern: /firebasestorage\.(googleapis\.com|app)\b/i },
      {
        source: "script",
        pattern: /firebasestorage\.(googleapis\.com|app)\b|[a-z0-9-]+\.appspot\.com/i,
      },
    ],
  },
  {
    technology: { id: "aws-s3", name: "Amazon S3", kind: "storage" },
    signals: [
      { source: "resource-url", pattern: /\.s3[.-]([a-z0-9-]+\.)?amazonaws\.com\b/i },
      { source: "script", pattern: /\.s3[.-]([a-z0-9-]+\.)?amazonaws\.com\b/i },
      { source: "header", name: "server", pattern: /^AmazonS3$/i },
      { source: "dns-alias", pattern: /\.s3[.-]([a-z0-9-]+\.)?amazonaws\.com\.?$/i },
    ],
  },
  {
    technology: { id: "google-cloud-storage", name: "Google Cloud Storage", kind: "storage" },
    signals: [
      { source: "resource-url", pattern: /storage\.googleapis\.com\b/i },
      { source: "script", pattern: /storage\.googleapis\.com\b/i },
      { source: "header", name: "x-goog-storage-class" },
    ],
  },
  {
    technology: { id: "azure-blob-storage", name: "Azure Blob Storage", kind: "storage" },
    signals: [
      { source: "resource-url", pattern: /\.blob\.core\.windows\.net\b/i },
      { source: "script", pattern: /\.blob\.core\.windows\.net\b/i },
      { source: "header", name: "x-ms-blob-type" },
      { source: "dns-alias", pattern: /\.blob\.core\.windows\.net\.?$/i },
    ],
  },
];
