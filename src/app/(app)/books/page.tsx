import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { BookShelf } from "@/components/library/book-shelf";
import { MyLibrary } from "@/components/library/my-library";

export const metadata: Metadata = { title: "Books" };

export default function BooksPage() {
  return (
    <>
      <PageHeader title="Books" description="Real classic books retold for your level, and any book you add yourself. Read them in a real book, listen to every page, practise reading aloud, and tap any word for its meaning." />
      <div className="grid gap-12">
        <MyLibrary />
        <BookShelf />
      </div>
    </>
  );
}
