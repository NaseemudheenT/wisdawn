import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { BookShelf } from "@/components/library/book-shelf";
import { MyLibrary } from "@/components/library/my-library";

export const metadata: Metadata = { title: "Books" };

export default function BooksPage() {
  return (
    <>
      <PageHeader title="Books" description="Read, listen and speak with real books." />
      <div className="grid gap-12">
        <MyLibrary />
        <BookShelf />
      </div>
    </>
  );
}
