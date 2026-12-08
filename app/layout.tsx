import "./globals.css";
export const metadata = { title: "Mini RAG", description: "Ask questions about your own text" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
