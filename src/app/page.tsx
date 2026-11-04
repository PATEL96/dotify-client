import Hero from "@/components/Hero";
import ImageProcessor from "@/components/ImageProcessor";

const Home = () => {
  return (
    <main className="bg-dot-grid">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <Hero />
        <ImageProcessor />
      </div>
    </main>
  );
};

export default Home;
