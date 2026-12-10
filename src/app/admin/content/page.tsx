import type { Metadata } from "next";
import { Upload } from "lucide-react";
import { assets } from "@/data/admin";
import { Button } from "@/components/ui/button";
import { AdminHeader, DataTable } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Content and media" };

export default function ContentAdmin() {
  return (
    <>
      <AdminHeader
        title="Content and media"
        description="Explanations, vocabulary, stories, conversations, images and audio. Every asset records its licence and alt text."
        actions={<Button icon={<Upload aria-hidden />}>Upload</Button>}
      />
      <ScreenState skeleton="table" empty={{ title: "No media yet", body: "Upload audio or images, or create a story or conversation." }}>
        <DataTable
          caption="Content and media"
          columns={[
            { key: "name", label: "Name" },
            { key: "id", label: "ID" },
            { key: "type", label: "Type" },
            { key: "usage", label: "Used in" },
            { key: "licence", label: "Licence" },
            { key: "alt", label: "Alt text or transcript" },
          ]}
          rows={assets}
        />
      </ScreenState>
    </>
  );
}
