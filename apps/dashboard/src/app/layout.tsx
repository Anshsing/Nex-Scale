import './globals.css';
import AppHeader from '@/components/AppHeader';
import AuthGuard from '@/components/AuthGuard';
import Monochrome3DCanvas from '@/components/Monochrome3DCanvas';

export const metadata = {
  title: 'ScaleLab — Performance Engineering Platform',
  description: 'Enterprise Benchmarking, Bottleneck Diagnostics, and Optimization Lab',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#050505] text-neutral-100 antialiased selection:bg-white selection:text-black min-h-screen relative overflow-x-hidden">
        {/* Interactive 3D Monochrome Canvas with mouse tracking and scroll physics */}
        <Monochrome3DCanvas />

        <div className="relative z-10 flex flex-col min-h-screen">
          <AppHeader />
          <main className="max-w-7xl mx-auto px-6 py-8 flex-1 w-full">
            <AuthGuard>
              {children}
            </AuthGuard>
          </main>
        </div>
      </body>
    </html>
  );
}
