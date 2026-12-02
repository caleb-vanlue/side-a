import { getTechUrl } from "./techColors";

/** One neutral chip for every technology; it links to the tool's site when there is one. */
export const TechTag = ({ technology }: { technology: string }) => {
  const url = getTechUrl(technology);

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="sa-chip">
        {technology}
      </a>
    );
  }

  return <span className="sa-chip">{technology}</span>;
};
