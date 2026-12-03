/**
 * Os jeitos de provar que o app é da pessoa. Os dois primeiros, o código no site e o
 * registro no domínio, a pessoa faz à mão. O terceiro vem da hospedagem: o domínio do
 * app está num projeto da conta que a pessoa ligou ao Leakd.
 */
export const OWNERSHIP_METHODS = ["meta-tag", "dns-txt", "hosting"] as const;

export type OwnershipMethod = (typeof OWNERSHIP_METHODS)[number];

/** Os jeitos que o Leakd confere olhando o próprio site ou domínio. */
export const SITE_OWNERSHIP_METHODS = ["meta-tag", "dns-txt"] as const;

export type SiteOwnershipMethod = (typeof SITE_OWNERSHIP_METHODS)[number];
