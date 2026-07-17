export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background font-body antialiased">
      {children}
    </main>
  );
}
