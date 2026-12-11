import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { books, getBook } from "@/data/books";
import { BookReader } from "@/components/library/book-reader";

export function generateStaticParams() {
  return books.map((b) => ({ bookId: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/books/[bookId]">): Promise<Metadata> {
  const { bookId } = await params;
  return { title: getBook(bookId)?.title ?? "Book" };
}

export default async function BookPage({ params }: PageProps<"/books/[bookId]">) {
  const { bookId } = await params;
  const book = getBook(bookId);
  if (!book) notFound();
  return <BookReader book={book} />;
}
