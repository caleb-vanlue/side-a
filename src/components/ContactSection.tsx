import { FaEnvelope, FaGithub } from "react-icons/fa";
import Button from "./Button";
import { CONTACT } from "../lib/constants";

/**
 * Say hi, printed like the record label in both themes: navy paper, cream ink
 * (`.label-room` in globals.css).
 */
export default function ContactSection() {
  return (
    <section
      aria-labelledby="say-hi"
      className="label-room mt-[72px] mb-16 grid items-center gap-8 rounded-[10px] p-8 sm:p-14 lg:mt-32 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10"
    >
      <div className="flex flex-col gap-3.5">
        <h2 id="say-hi" className="sa-hand text-[56px] leading-none sm:text-[72px]">
          Say hi.
        </h2>
        <p className="max-w-[620px] text-lg leading-relaxed sm:text-xl">
          Have a project idea, want to build something together, or know a record I
          should hear?
        </p>
        <p className="text-[15px] text-muted">
          Need something built for a business? That&rsquo;s{" "}
          <a href="https://fiftythirds.com" target="_blank" rel="noopener noreferrer" className="sa-link">
            Fifty Thirds
          </a>
          .
        </p>
      </div>
      {/* The main action, and GitHub on glass beneath it, the same width */}
      <div className="flex flex-col gap-4 sm:flex-row lg:w-52 lg:flex-col">
        <Button
          href={`mailto:${CONTACT.EMAIL}`}
          className="w-full"
          icon={<FaEnvelope className="h-[17px] w-[17px]" />}
        >
          Email me
        </Button>
        <Button
          href={CONTACT.GITHUB}
          target="_blank"
          rel="noopener noreferrer"
          variant="soft"
          className="w-full"
          icon={<FaGithub className="h-[18px] w-[18px]" />}
        >
          GitHub
        </Button>
      </div>
    </section>
  );
}
