import Navigation from "./Navigation";

interface PageLayoutProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
}

/** Every page but Home: the header, then a 1120 px column with Fab's gutters. */
export default function PageLayout({
  children,
  className = "",
  containerClassName = "",
}: PageLayoutProps) {
  return (
    <main className={`min-h-screen ${className}`}>
      <Navigation />
      <div
        className={`mx-auto max-w-[1120px] px-5 pt-[68px] sm:px-10 lg:pt-20 xl:px-0 ${containerClassName}`}
      >
        {children}
      </div>
    </main>
  );
}
