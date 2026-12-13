import { PageTransition } from "@/components/PageTransition";
import { Search } from "@/components/Search";
import { searchIndex } from "@/content";
import { anchor, glossary } from "@/content/glossary";

export const metadata = {
  title: "Search",
  description: "Search every lesson on networking, Linux and cybersecurity by keyword.",
};

const words = glossary.map((entry) => ({ term: entry.term, means: entry.means, href: `/glossary#${anchor(entry)}` }));

export default function SearchPage() {
  return (
    <PageTransition>
      <h1 className="mb-6 text-4xl sm:text-5xl">Search</h1>
      <Search index={searchIndex} words={words} />
    </PageTransition>
  );
}
