import "./globals.css";

export const metadata = {
  title: "Sistema de Votos BBB",
  description: "Votação assíncrona com filas, worker e resultados em tempo real."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
