export interface WelcomeStep {
  readonly title: string;
  readonly text: string;
}

/** Os três passos que explicam o Leakd para quem acabou de criar a conta. */
export const WELCOME_STEPS: readonly WelcomeStep[] = [
  {
    title: "Escolha o app que você quer proteger.",
    text: "Cole o link, conecte onde o código está ou use o Leakd direto no seu assistente de IA. Você escolhe o jeito mais fácil.",
  },
  {
    title: "Veja a nota e o que está exposto.",
    text: "Em poucos minutos você recebe uma nota de 0 a 100 e a lista do que precisa ser arrumado, em palavras simples.",
  },
  {
    title: "Resolva um problema de cada vez.",
    text: "Cada problema vem com uma instrução pronta para o seu assistente de IA e um passo a passo. Depois, a gente testa de novo e continua de olho.",
  },
];
