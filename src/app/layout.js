import "./globals.css";
import AppContextProvider from "@/context/AppContext";
import TopAppBar from "@/components/TopAppBar";
import BottomNavBar from "@/components/BottomNavBar";

export const metadata = {
  title: "Tabung - Luxe Wealth & Savings",
  description: "A premium quiet luxury finance tracker and savings allocator.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
      </head>
      <body className="min-h-full bg-background text-secondary pb-32">
        <AppContextProvider>
          <TopAppBar />
          {children}
          <BottomNavBar />
        </AppContextProvider>
      </body>
    </html>
  );
}
