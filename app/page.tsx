import Hero from "@/components/hero/Hero";
import Services from "@/components/sections/Services";
import About from "@/components/sections/About";
import Showcase from "@/components/sections/Showcase";
import PermanentMakeup from "@/components/sections/PermanentMakeup";
import Lamination from "@/components/sections/Lamination";
import Aesthetics from "@/components/sections/Aesthetics";
import WhyChooseMe from "@/components/sections/WhyChooseMe";
import Gallery from "@/components/sections/Gallery";
import Team from "@/components/sections/Team";
import Booking from "@/components/sections/Booking";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <main id="top">
      <Hero />
      <Services />
      <About />
      <Showcase />
      <PermanentMakeup />
      <Lamination />
      <Aesthetics />
      <WhyChooseMe />
      <Gallery />
      <Team />
      <Booking />
      <Footer />
    </main>
  );
}
