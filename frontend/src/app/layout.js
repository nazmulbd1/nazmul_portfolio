import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getProfile } from "@/data/profile";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Nazmul Sheikh Nahid | Frontend Developer",
  description:
    "Portfolio of Nazmul Sheikh Nahid, a frontend developer building modern, animated web interfaces with React.js, Next.js and Tailwind CSS.",
};

// Runs before the page paints and applies the saved theme, so there is no
// flash of the wrong colour when the site loads.
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    if (stored === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  } catch (error) {
    document.documentElement.classList.add("dark");
  }
})();
`;

export default async function RootLayout({ children }) {
  // Fetch the profile once and share it with the navbar and footer.
  const profile = await getProfile();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning className="flex min-h-full flex-col">
        <Navbar profile={profile} />
        <main className="flex-1">{children}</main>
        <Footer profile={profile} />
      </body>
    </html>
  );
}
