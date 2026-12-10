import type { Metadata } from "next";
import { theme } from "@/theme";
import { EXTERNAL_LINKS, TEXT_LINK_CLASS } from "../_components/links";

const { about, shell } = theme.copy;

export const metadata: Metadata = { title: about.pageTitle };

export default function AboutPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8 md:px-6">
      <h1 className="type-heading">{about.title}</h1>
      <section className="flex flex-col gap-2">
        <h2 className="type-title">{about.whatTitle}</h2>
        <p className="type-body">{about.whatBody}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="type-title">{about.dataTitle}</h2>
        <p className="type-body">{about.dataBody}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="type-title">{about.disclaimerTitle}</h2>
        <p className="type-body">{about.disclaimer}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="type-title">{about.sourcesTitle}</h2>
        <ul className="flex list-disc flex-col gap-2 pl-6 type-body">
          <li>{about.sourceBrand}</li>
          <li>
            {about.sourceGov}{" "}
            <a href={EXTERNAL_LINKS.govCompanyData} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS}>
              {about.sourceGovLink}
            </a>
          </li>
          <li>
            {about.sourceOsm}{" "}
            <a href={EXTERNAL_LINKS.osmCopyright} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS}>
              {shell.osmCredit}
            </a>
          </li>
        </ul>
      </section>
    </main>
  );
}
