import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

export const S3_BEHIND_CLOUDFRONT: LabSite = {
  name: "s3-behind-cloudfront",
  description: "Site na Amazon, com as imagens guardadas no S3 e entregues pelo CloudFront",
  pages: {
    "/": {
      headers: { ...PROTECTIVE_HEADERS, "content-type": "text/html", "x-amz-cf-id": "EXEMPLO==" },
      body: '<html><body><img src="https://fotos-exemplo.s3.sa-east-1.amazonaws.com/capa.jpg"></body></html>',
    },
  },
  dns: { CNAME: ["d111111abcdef8.cloudfront.net."] },
  expectedTechnologies: ["aws-s3", "aws-cloudfront"],
  expectedFindings: ["secure-connection/no-https", "privacy/no-privacy-policy"],
};
