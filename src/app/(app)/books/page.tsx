import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { BookShelf } from "@/components/library/book-shelf";

export const metadata: Metadata = { title: "Books" };

export default function BooksPage() {
  return (
    <>
      <PageHeader title="Books" description="Real classic books, retold for your level. Read them in a real book, listen to every page, and tap any word for its meaning." />
      <BookShelf />
    </>
  );
}
