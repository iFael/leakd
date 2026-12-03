/**
 * Serviços em que um subdomínio que aponta para um espaço apagado pode ser
 * tomado por outra pessoa, que cria um espaço com o mesmo nome. A confirmação
 * é pelo nome que não existe mais no DNS ou pela página padrão de "não existe".
 */
export interface TakeoverService {
  readonly name: string;
  /** O endereço para onde o subdomínio aponta (CNAME), sem o ponto final. */
  readonly target: RegExp;
  /** Texto da página padrão do serviço quando o espaço não existe mais. */
  readonly missingPageSign?: RegExp;
}

export const TAKEOVER_SERVICES: readonly TakeoverService[] = [
  {
    name: "GitHub Pages",
    target: /\.github\.io$/,
    missingPageSign: /There isn't a GitHub Pages site here/,
  },
  {
    name: "Heroku",
    target: /\.(?:herokudns|herokuapp)\.com$/,
    missingPageSign: /no-such-app|No such app/,
  },
  {
    name: "Amazon S3",
    target: /\.s3(?:[.-][\w-]{1,30}){0,2}\.amazonaws\.com$/,
    missingPageSign: /<Code>NoSuchBucket<\/Code>/,
  },
  { name: "Amazon Elastic Beanstalk", target: /\.elasticbeanstalk\.com$/ },
  {
    name: "Microsoft Azure",
    target:
      /\.(?:azurewebsites\.net|cloudapp\.net|cloudapp\.azure\.com|trafficmanager\.net|blob\.core\.windows\.net|azureedge\.net)$/,
  },
  {
    name: "Shopify",
    target: /\.myshopify\.com$/,
    missingPageSign: /Sorry, this shop is currently unavailable/,
  },
  { name: "Surge", target: /\.surge\.sh$/, missingPageSign: /project not found/ },
  { name: "Bitbucket", target: /\.bitbucket\.io$/, missingPageSign: /Repository not found/ },
  { name: "Pantheon", target: /\.pantheonsite\.io$/, missingPageSign: /The gods are wise/ },
];

/** O serviço para onde o endereço aponta, se for um dos conhecidos. */
export function findTakeoverService(target: string): TakeoverService | undefined {
  const name = target.toLowerCase().replace(/\.$/, "");
  return TAKEOVER_SERVICES.find((service) => service.target.test(name));
}
