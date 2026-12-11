import { MaterButton } from "@/components/MaterButton";

export default function NotFound() {
  return (
    <div
      data-background="light"
      className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center"
    >
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
        404 // ROUTE NOT FOUND
      </p>
      <h1 className="font-display mt-4 text-5xl font-extrabold tracking-tight text-black sm:text-6xl">
        Page not found.
      </h1>
      <p className="mt-4 max-w-md text-base text-[#405c66]">
        The perimeter route you requested doesn’t exist or has moved.
      </p>
      <div className="mt-8">
        <MaterButton href="/" label="Return Home" variant="teal" />
      </div>
    </div>
  );
}
