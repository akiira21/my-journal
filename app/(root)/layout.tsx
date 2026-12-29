import Banner from "@/components/banner/banner";
import Footer from "@/components/layout/footer";
import Navbar from "@/components/layout/navbar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <Banner />
      <main className="mx-auto min-h-[60vh] max-w-3xl px-4 pt-8">{children}</main>
      <Footer />
    </>
  );
}
