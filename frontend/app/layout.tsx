import './globals.css'

export const metadata = {
  title: 'Ledger AI',
  description: 'AI-powered ledger application',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he">
      <body>{children}</body>
    </html>
  );
}
