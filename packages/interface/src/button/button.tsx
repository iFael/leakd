import type { ButtonHTMLAttributes, ReactElement } from "react";

import styles from "./button.module.css";

export type ButtonVariant = "primary" | "secondary";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "primary" é a ação principal da tela (só uma por tela); "secondary" é o resto. */
  readonly variant?: ButtonVariant;
}

export function Button({
  variant = "primary",
  type = "button",
  className,
  ...buttonProps
}: ButtonProps): ReactElement {
  const classNames = [styles.button, styles[variant], className].filter(Boolean).join(" ");
  return <button type={type} className={classNames} {...buttonProps} />;
}
