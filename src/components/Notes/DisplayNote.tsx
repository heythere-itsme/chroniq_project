'use client';
import { noteType } from '@/index';
import { useSheetStore } from '@/lib/utils/SheetContext';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Pen } from 'lucide-react';
import React, { useEffect } from 'react';
import { SkeletonText } from '../ui/skeleton';

const DisplayNote = ({ note } : {note: noteType}) => {

  const {openSheet} = useSheetStore()

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight,
    ],
    content: note.text_data,
    editable: false,
  });

  useEffect(() => {
    if (editor && note.text_data) {
      editor.commands.setContent(note.text_data);
    }
  }, [editor, note.text_data]);

  return (
    <div className="bg-Secondary hover:bg-primary-light border border-white/5 hover:border-white/15 transition-colors w-full h-[300px] flex flex-col overflow-hidden rounded-[10px] shadow p-4 gap-2">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <h4 className="font-semibold truncate min-w-0 flex-1">
          {note.title || "Untitled"}
        </h4>
        <button
          type="button"
          onClick={() => openSheet('note', note)}
          aria-label={`Edit note ${note.title || "Untitled"}`}
          className="shrink-0 inline-flex items-center justify-center size-8 rounded-full bg-primary-dark hover:bg-Selected hover:text-black transition-colors cursor-pointer"
        >
          <Pen className="size-4" />
        </button>
      </div>

      {editor ? (
        <EditorContent
          editor={editor}
          className="prose dark:prose-invert max-w-none flex-1 min-h-0 overflow-hidden text-sm break-words"
        />
      ) : (
        <SkeletonText lines={5} lineHeight={12} lastLineWidth="45%" className="pt-1" />
      )}
    </div>
  );
};

export default DisplayNote;
