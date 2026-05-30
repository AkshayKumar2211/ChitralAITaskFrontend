import { Header } from "./Header";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
      <footer className="border-t border-neutral-200 bg-white py-4 text-center text-xs text-neutral-500">
        Chitralai · AI Resume Screening
      </footer>
    </>
  );
}
