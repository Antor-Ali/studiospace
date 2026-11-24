
import Navbar from "@/app/components/Navbar";
import HeroSlider from "@/app/components/HeroSlider";
import FeaturedStudios from "@/app/components/FeaturedStudios";
import Categories from "@/app/components/Categories";
// import HowItWorks from "@/app/components/HowItWorks";
import HostGuarantee from "@/app/components/HostGuarantee";
// import Footer from "@/app/components/Footer"


export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSlider />
        <FeaturedStudios />
        <Categories />
        {/* <HowItWorks /> */}
        <HostGuarantee />
      </main>
      {/* <Footer/> */}
    </>
  );
}
