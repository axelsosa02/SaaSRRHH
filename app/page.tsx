import ComoFunciona from "@/components/webATS/ComoFunciona";
import Contacto from "@/components/webATS/Contacto";
import FAQ from "@/components/webATS/FAQ";
import Footer from "@/components/webATS/Footer";
import Funcionalidades from "@/components/webATS/Funcionalidades";
import Hero from "@/components/webATS/Hero";
import Navbar from "@/components/webATS/Navbar";
import Precios from "@/components/webATS/Precios";
import Problematica from "@/components/webATS/Problematica";
import UsarFlowATS from "@/components/webATS/UsarFlowATS";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/config/site";

const flowAtsJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "FlowATS",
  url: SITE_URL,
  description:
    "FlowATS es el software de selección de personal para gestionar candidatos, vacantes y procesos de contratación desde un solo lugar.",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
};


export default function Home() {
  return (
    <>
      <JsonLd data={flowAtsJsonLd} />
      <div className="flex flex-col flex-1 font-sans dark:bg-black">
        <Navbar />
        <Hero />
        <Problematica />
        <UsarFlowATS />
        <ComoFunciona />
        <Funcionalidades />
        <Precios />
        <FAQ />
        <Contacto />
        <Footer />
      </div>
    </>
  );
}
