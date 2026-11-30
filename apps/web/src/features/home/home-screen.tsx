import { Button, Card, TextField } from "@leakd/interface";
import type { ReactElement } from "react";

import styles from "./home-screen.module.css";
import { ScreenMap } from "./screen-map";

/** Início: escolher como verificar o app. A versão completa chega na Fase 2. */
export function HomeScreen(): ReactElement {
  return (
    <div className={styles.screen}>
      <header>
        <h1 className={styles.title}>Seu app está seguro?</h1>
        <p className={styles.subtitle}>
          Escolha como você quer verificar. Em todos os caminhos você recebe a nota, os problemas e
          como resolver.
        </p>
      </header>
      <Card title="Verificar pelo link">
        <div className={styles.form}>
          <TextField label="Link do seu app" type="url" placeholder="https://" disabled />
          <Button disabled>Em breve</Button>
        </div>
      </Card>
      <ScreenMap />
    </div>
  );
}
