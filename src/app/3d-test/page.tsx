import SceneLoader from "@/components/3d/SceneLoader";

export default function ThreeDTestPage() {
  return (
    <main className="min-h-screen bg-[#080d19] text-white px-5 py-16">
      <section className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-cyan-400 text-sm font-semibold tracking-[0.3em]">
            AI GROWTH AGENCY
          </p>

          <h1 className="text-4xl md:text-6xl font-bold mt-5">
            Interactive 3D Experience
          </h1>

          <p className="text-gray-400 mt-5 max-w-2xl mx-auto">
            Exploring our own 3D website development engine powered by Three.js
            and React.
          </p>
        </div>

        <div className="rounded-3xl border border-cyan-400/20 bg-[#101a2b] overflow-hidden">
          <SceneLoader />
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Drag with your mouse to explore the 3D object.
        </p>
      </section>
    </main>
  );
}
