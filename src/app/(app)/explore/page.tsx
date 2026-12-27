import { redirect } from "next/navigation";

/** The explore worlds are Space and the Ocean; the address on its own opens Space. */
export default function ExplorePage() {
  redirect("/explore/space");
}
