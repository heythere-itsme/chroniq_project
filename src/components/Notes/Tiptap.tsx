"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import MenuBar from "./MenuBar";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { useState } from "react";
import { Button } from "../ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { AtSign } from "lucide-react";
import { Input } from "../ui/input";
import { noteType } from "@/index";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Image from "@tiptap/extension-image";
import { useQueryClient } from "@tanstack/react-query";

const Tiptap = ({ data }: { data?: noteType }) => {
  const [notesData, setNotesData] = useState<string | object>(
    data ? data.text_data : ""
  );
  const [title, setTitle] = useState(data?.title || "");
  const query = useQueryClient()

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Image,
      TaskList,
      TaskItem.extend({
        nested: true,
      }),
      Highlight,
    ],
    content: data ? data.text_data : notesData,
    onUpdate: ({ editor }) => {
      setNotesData(editor.getJSON());
    },
  });

  const handleNotes = async () => {
    const supabase = createClient();
    if (!data) {
      // Create new note
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        toast.error("User not authenticated");
        return;
      }

      const { error } = await supabase.from("notes").insert({
        user_id: user.id,
        text_data: notesData,
        title: title,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error(error);
        toast.error(`Error saving note: ${error.message}`);
        return;
      }
    } else {
      // Update existing note
      const { error } = await supabase
        .from("notes")
        .update({
          title: title,
          text_data: notesData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id);

      if (error) {
        console.error(error);
        toast.error(`Error saving note: ${error.message}`);
        return;
      }
    }
    toast.success("Note Saved");
    query.invalidateQueries({ queryKey: ["notes"] })
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    if (!id) {
      console.log("No note found");
      return;
    }

    const { error } = await supabase
      .from("notes")
      .update({ is_deleted: !data?.is_deleted,
        deleted_at: new Date().toISOString(),
       })
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(`Error updating note: ${error.message}`);
      return;
    }
    toast.success(data?.is_deleted ? "Note Restored" : "Note Deleted");
    query.invalidateQueries({ queryKey: ["notes"] })
  };

  const date = new Date(data?.updated_at || new Date().toISOString());
  const date_updated = date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="px-4 sm:px-5 pb-6 pt-2 flex flex-col gap-3 h-full min-h-0">
      <div className="flex items-center justify-end gap-2 pr-8 shrink-0">
        {data?.id && (
          <Button
            type="button"
            onClick={() => handleDelete(data.id)}
            className="h-8 px-3 cursor-pointer bg-alert-accent/25 hover:bg-alert-accent/45 border border-alert-accent/40 text-sm"
          >
            {data?.is_deleted ? "Restore" : "Delete"}
          </Button>
        )}
        <Button
          type="button"
          onClick={handleNotes}
          className="h-8 px-4 cursor-pointer bg-Selected hover:bg-Selected/90 !text-black text-sm font-semibold"
        >
          Save
        </Button>
      </div>

      <div className="space-y-1 shrink-0">
        <Input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add Title"
          className="font-bold !text-xl sm:!text-2xl border-none shadow-none px-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent w-full"
        />
        <h5 className="flex items-center gap-1.5 text-xs text-text-secondary">
          <span>Updated</span>
          <AtSign className="size-3 shrink-0" />
          <span className="tabular-nums">{date_updated}</span>
        </h5>
      </div>

      <div className="w-full h-px bg-white/15 shrink-0" />

      <div className="shrink-0">
        <MenuBar editor={editor} />
      </div>

      <EditorContent
        editor={editor}
        className="flex-1 min-h-[260px] overflow-y-auto rounded-[10px] p-3 bg-primary-light border border-white/10"
      />
    </div>
  );
};

export default Tiptap;
