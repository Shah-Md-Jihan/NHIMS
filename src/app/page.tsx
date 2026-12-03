import Image from "next/image";
import Hero from "./Components/Home/Hero";
import Feature from "./Components/Home/Feature";
import RegisterHospitalSection from "./Components/Home/HospitalRegisterInfluence";

export default function Home() {
  return (
    <>
      <Hero />
      <Feature />
      <RegisterHospitalSection />
    </>
  );
}
