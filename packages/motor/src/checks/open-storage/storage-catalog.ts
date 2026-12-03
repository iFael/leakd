/** Um fornecedor de armazenamento de arquivos e como conferir se a pasta lista os arquivos para qualquer um. */
export interface StorageProvider {
  readonly name: string;
  readonly technologyId: string;
  /** Acha o nome da pasta (bucket) nos endereços citados e nos textos do app. */
  readonly bucketPattern: RegExp;
  /** O endereço que lista no máximo um arquivo, só lendo, sem login. */
  readonly listingUrl: (bucket: string) => string;
  /** O que confirma que a resposta é mesmo a lista de arquivos. Tamanho limitado. */
  readonly listingConfirmation: RegExp;
}

/** Os fornecedores conferidos. Fornecedor novo entra aqui, sem mexer na verificação. */
export const STORAGE_PROVIDERS: readonly StorageProvider[] = [
  {
    name: "Firebase Storage",
    technologyId: "firebase-storage",
    bucketPattern: /\b([a-z0-9-]{1,100}\.(?:appspot\.com|firebasestorage\.app))\b/,
    listingUrl: (bucket) =>
      `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o?maxResults=1`,
    listingConfirmation: /"(?:items|prefixes)"\s{0,8}:\s{0,8}\[/,
  },
  {
    name: "Amazon S3",
    technologyId: "aws-s3",
    bucketPattern:
      /\bhttps?:\/\/([a-z0-9][a-z0-9-]{1,61}[a-z0-9])\.s3(?:[.-][a-z0-9-]{1,30})?\.amazonaws\.com/,
    listingUrl: (bucket) => `https://${bucket}.s3.amazonaws.com/?list-type=2&max-keys=1`,
    listingConfirmation: /<ListBucketResult\b/,
  },
  {
    name: "Google Cloud Storage",
    technologyId: "google-cloud-storage",
    bucketPattern: /\bhttps:\/\/storage\.googleapis\.com\/([a-z0-9][a-z0-9._-]{1,61}[a-z0-9])\//,
    listingUrl: (bucket) =>
      `https://storage.googleapis.com/storage/v1/b/${encodeURIComponent(bucket)}/o?maxResults=1`,
    listingConfirmation: /"kind"\s{0,8}:\s{0,8}"storage#objects"/,
  },
  {
    name: "Azure Blob Storage",
    technologyId: "azure-blob-storage",
    bucketPattern:
      /\bhttps:\/\/([a-z0-9]{3,24}\.blob\.core\.windows\.net\/[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?)\//,
    listingUrl: (bucket) => `https://${bucket}?restype=container&comp=list&maxresults=1`,
    listingConfirmation: /<EnumerationResults\b/,
  },
];
