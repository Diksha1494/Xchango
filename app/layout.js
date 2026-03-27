import { Inter, Poppins } from 'next/font/google';
import './globals.css';
import AuthSessionSync from '../components/AuthSessionSync';
import BottomNav from '../components/BottomNav/BottomNav';
import ThemeProvider from '../components/theme/ThemeProvider';
import { AppProvider } from './providers/AppProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const poppins = Poppins({
  weight: ['400', '500', '600', '700', '800', '900'],
  subsets: ['latin'],
  variable: '--font-poppins',
});

export const metadata = {
  title: 'XCHANGO - Community Skill Exchange Platform',
  description: 'Exchange skills, earn XPoints, and grow together with your college community',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${poppins.variable} font-sans min-h-screen bg-gray-50 text-gray-900 antialiased transition-colors duration-200 dark:bg-[#0f172a] dark:text-gray-100 selection:bg-purple-500/30 selection:text-purple-200`}>
        <ThemeProvider>
          <AppProvider>
            <AuthSessionSync />
            <main>{children}</main>
            <BottomNav />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
