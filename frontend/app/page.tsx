import Link from 'next/link'

export default function HomePage() {
  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Ledger AI</h1>
      <p>Welcome to Ledger AI</p>
      <Link href="/dashboard" style={{ display: 'inline-block', marginTop: '1rem', color: 'blue' }}>
        Go to Dashboard
      </Link>
    </div>
  );
}
