import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/header";
import { Outlet } from "react-router-dom";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground">
        <Header />
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </ThemeProvider>
  );
}
