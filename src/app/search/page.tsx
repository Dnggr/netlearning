import { Search } from "@/components/Search";

export const metadata = {
  title: "Search",
  description: "Search every lesson of the networking course by keyword.",
};

export default function SearchPage() {
  return (
    <>
      <h1 className="mb-6 text-4xl sm:text-5xl">Search</h1>
      <Search />
    </>
  );
}
