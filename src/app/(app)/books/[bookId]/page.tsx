import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { books, getBook } from "@/data/books";
import { courseBooks } from "@/data/course-books";
import { courses } from "@/lib/courses";

/** Every book on every course shelf: English readers and the textbooks made from each course's lessons. */
const allBooks = () => [...books, ...courses.flatMap((c) => (c.id === "english" ? [] : courseBooks(c.id)))];
const findBook = (id: string) => getBook(id) ?? allBooks().find((b) => b.id === id);
import { BookReader } from "@/components/library/book-reader";

export function generateStaticParams() {
  return allBooks().map((b) => ({ bookId: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/books/[bookId]">): Promise<Metadata> {
  const { bookId } = await params;
  return { title: findBook(bookId)?.title ?? "Book" };
}

export default async function BookPage({ params }: PageProps<"/books/[bookId]">) {
  const { bookId } = await params;
  const book = findBook(bookId);
  if (!book) notFound();
  return <BookReader book={book} />;
}
