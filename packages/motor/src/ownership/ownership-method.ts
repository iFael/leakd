/**
 * Os jeitos de provar que o app é da pessoa. O terceiro, pela hospedagem, depende
 * dos conectores e entra junto com eles.
 */
export const OWNERSHIP_METHODS = ["meta-tag", "dns-txt"] as const;

export type OwnershipMethod = (typeof OWNERSHIP_METHODS)[number];
