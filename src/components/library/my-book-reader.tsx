"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getMyBook, type MyBook } from "@/lib/my-books";
import { BookReader } from "./book-reader";

/** Opens one of your own books from this device in the Wisdawn reader. */
export function MyBookReader() {
  const id = useSearchParams().get("id") ?? "";
  const [state, setState] = useState<{ id: string; book: MyBook | null } | null>(null);
  useEffect(() => {
    let live = true;
    getMyBook(id)
      .then((b) => live && setState({ id, book: b ?? null }))
      .catch(() => live && setState({ id, book: null }));
    return () => {
      live = false;
    };
  }, [id]);
  if (!state || state.id !== id) return <div className="grid h-[60vh] place-items-center text-fg-2">Opening your book…</div>;
  if (!state.book)
    return (
      <div className="mx-auto grid max-w-md gap-3 py-20 text-center">
        <p className="font-display text-h2 font-[600]">This book isn&rsquo;t on this device</p>
        <p className="text-fg-2">Your own books are kept in this browser. Add it again from your library.</p>
        <Link href="/books" className="mx-auto inline-flex h-12 items-center rounded-xl bg-brand px-6 font-bold text-white">
          Go to the library
        </Link>
      </div>
    );
  return <BookReader book={state.book} />;
}
