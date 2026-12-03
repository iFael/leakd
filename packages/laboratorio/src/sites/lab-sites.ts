import type { LabSite } from "../lab-site";
import { CARELESS_API_SITE } from "./careless-api-site";
import { FIREBASE_SPA_ON_NETLIFY } from "./firebase-spa-on-netlify";
import { FORGOTTEN_FILES_SITE } from "./forgotten-files-site";
import { LEAKY_BUNDLE_SITE } from "./leaky-bundle-site";
import { NEXT_SUPABASE_ON_VERCEL } from "./next-supabase-on-vercel";
import { PLAIN_SITE } from "./plain-site";
import { S3_BEHIND_CLOUDFRONT } from "./s3-behind-cloudfront";
import { VITE_DEV_SERVER } from "./vite-dev-server";
import { WELL_PROTECTED_SITE } from "./well-protected-site";
import { WORDPRESS_ON_APACHE } from "./wordpress-on-apache";

/** Todos os sites de exemplo. Site novo entra aqui e já passa por todos os testes de ponta a ponta. */
export const LAB_SITES: readonly LabSite[] = [
  PLAIN_SITE,
  NEXT_SUPABASE_ON_VERCEL,
  FIREBASE_SPA_ON_NETLIFY,
  WORDPRESS_ON_APACHE,
  VITE_DEV_SERVER,
  S3_BEHIND_CLOUDFRONT,
  LEAKY_BUNDLE_SITE,
  FORGOTTEN_FILES_SITE,
  CARELESS_API_SITE,
  WELL_PROTECTED_SITE,
];
