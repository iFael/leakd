import { Button } from "@leakd/interface";
import type { ReactElement } from "react";

import { signInWithProvider } from "./sign-in-actions";
import type { SignInProvider } from "./sign-in-actions";
import { RequestedPathField } from "./requested-path-field";

const PROVIDERS: readonly { readonly id: SignInProvider; readonly label: string }[] = [
  { id: "github", label: "GitHub" },
  { id: "google", label: "Google" },
];

/** GitHub e Google lado a lado, cada um no seu próprio formulário. */
export function ProviderButtons({
  requestedPath,
}: {
  readonly requestedPath?: string | undefined;
}): ReactElement {
  return (
    <div className="grid grid-cols-2 gap-3">
      {PROVIDERS.map((provider) => (
        <form key={provider.id} action={signInWithProvider.bind(null, provider.id)}>
          <RequestedPathField requestedPath={requestedPath} />
          <Button type="submit" variant="secondary" className="w-full">
            {provider.label}
          </Button>
        </form>
      ))}
    </div>
  );
}
