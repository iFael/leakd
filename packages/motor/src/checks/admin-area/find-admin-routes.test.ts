import { describe, expect, it } from "vitest";

import type { CodeFile } from "../../inside/inside-sources";
import { findAdminRoutes, MAXIMUM_ADMIN_ROUTES } from "./find-admin-routes";

function file(path: string, text: string | null = ""): CodeFile {
  return { path, text };
}

describe("findAdminRoutes from folders", () => {
  it("reads Next.js app and pages routes, skipping groups and the API", () => {
    expect(
      findAdminRoutes([
        file("src/app/(painel)/admin/usuarios/page.tsx"),
        file("pages/backoffice/index.jsx"),
        file("pages/api/admin/limpar.ts"),
        file("app/conta/page.tsx"),
      ]),
    ).toEqual(["/admin", "/backoffice"]);
  });

  it("reads SvelteKit routes and cuts at a parameter", () => {
    expect(
      findAdminRoutes([
        file("src/routes/painel/admin-geral/+page.svelte"),
        file("app/[loja]/admin/page.tsx"),
      ]),
    ).toEqual(["/painel/admin-geral"]);
  });
});

describe("findAdminRoutes from code", () => {
  it("reads React Router, Vue Router and Express routes", () => {
    const routes = findAdminRoutes([
      file("src/App.tsx", '<Route path="/administrador" element={<Painel />} />'),
      file("src/router.ts", "{ path: '/staff/pedidos', component: Pedidos }"),
      file("server/index.js", 'app.use("/admin", adminRouter); app.get("/sobre", sobre);'),
      file("README.md", 'path: "/admin-secreto"'),
    ]);

    expect(routes).toEqual(["/admin", "/staff", "/administrador"]);
  });

  it("ignores routes with parameters, wildcards or no admin part", () => {
    expect(
      findAdminRoutes([
        file(
          "src/App.tsx",
          '<Route path="/:id/admin" /><Route path="/admin*" /><Route path="/loja" />',
        ),
      ]),
    ).toEqual([]);
  });

  it("keeps a small number of routes", () => {
    const files = ["a", "b", "c", "d", "e", "f", "g"].map((name) =>
      file(`app/${name}/admin/page.tsx`),
    );

    expect(findAdminRoutes(files)).toHaveLength(MAXIMUM_ADMIN_ROUTES);
  });
});
