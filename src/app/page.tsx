import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex w-full flex-1 flex-col items-center bg-white px-20 text-center">
      <h1 className="mt-6 mb-8 text-4xl font-bold text-gray-900 md:text-5xl lg:text-7xl">
        Aquarium Diary
      </h1>
      <nav className="flex gap-4">
        <Link
          href="/tanks"
          className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Manage Tanks
        </Link>
      </nav>
    </main>
  );
}
