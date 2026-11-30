import { Button, Card, TextField } from "@leakd/interface";
import type { ReactElement } from "react";

import styles from "./home-screen.module.css";

/** Página inicial provisória da Etapa 1. As telas de verdade chegam na Etapa 2. */
export function HomeScreen(): ReactElement {
  return (
    <main className={styles.screen}>
      <header>
        <h1 className={styles.title}>Leakd</h1>
        <p className={styles.subtitle}>
          Verifique o seu app, encontre dados sensíveis expostos e veja como corrigir.
        </p>
      </header>
      <Card title="Verificar um app">
        <div className={styles.form}>
          <TextField label="Link do seu app" type="url" placeholder="https://" disabled />
          <Button disabled>Em breve</Button>
        </div>
      </Card>
    </main>
  );
}
