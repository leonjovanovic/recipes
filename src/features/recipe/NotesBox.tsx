import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { RecipeNote } from '@/core/library';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { verdictLabel } from '@/ui/VerdictPill';

type NotesBoxProps = {
  notes: readonly RecipeNote[];
  onAdd: (text: string) => void;
  onUpdate: (id: number, text: string) => void;
  onDelete: (id: number) => void;
};

/** "Edit" = a note being changed, "new" = a note being written; null = no popup. */
type Editing = RecipeNote | 'new' | null;

/** Leon's notes on the recipe page: "✎ Edit" on each (popup with Save / Delete), and "+ Add note". */
export function NotesBox({ notes, onAdd, onUpdate, onDelete }: NotesBoxProps) {
  const [editing, setEditing] = useState<Editing>(null);
  const add = (
    <Text style={styles.action} onPress={() => setEditing('new')} accessibilityRole="button">
      + Add note
    </Text>
  );
  return (
    <>
      {notes.length === 0 ? (
        add
      ) : (
        <View style={styles.box}>
          <Text style={styles.heading}>Your notes</Text>
          {notes.map((note) => (
            <View key={note.id} style={styles.row}>
              <Text style={styles.text}>
                <Text style={styles.kind}>{noteLabel(note.kind)}: </Text>
                {note.text}
              </Text>
              <Text
                style={styles.action}
                onPress={() => setEditing(note)}
                accessibilityRole="button"
                accessibilityLabel={`Edit note: ${note.text}`}
              >
                ✎ Edit
              </Text>
            </View>
          ))}
          {add}
        </View>
      )}
      {editing && (
        <NoteEditor
          key={editing === 'new' ? 'new' : editing.id}
          note={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSave={(text) => {
            if (editing === 'new') onAdd(text);
            else onUpdate(editing.id, text);
            setEditing(null);
          }}
          onDelete={(id) => {
            onDelete(id);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

type NoteEditorProps = {
  note?: RecipeNote;
  onSave: (text: string) => void;
  onDelete: (id: number) => void;
  onClose: () => void;
};

/** The popup to write or change one note. Saving an empty note deletes it. */
function NoteEditor({ note, onSave, onDelete, onClose }: NoteEditorProps) {
  const [text, setText] = useState(note?.text ?? '');
  return (
    <ConfirmDialog
      visible
      title={note ? 'Edit note' : 'Add note'}
      cancel={{ label: 'Cancel', onPress: onClose }}
      confirm={{ label: 'Save', onPress: () => onSave(text) }}
      onClose={onClose}
      footer={
        note && (
          <Text style={styles.delete} onPress={() => onDelete(note.id)} accessibilityRole="button">
            Delete note
          </Text>
        )
      }
    >
      {note && (
        <Text style={styles.meta}>
          {noteLabel(note.kind)} · {dayText(note.createdAt)}
        </Text>
      )}
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="What should you remember next time?"
        placeholderTextColor={colors.textMuted}
        multiline
        autoFocus
        style={styles.input}
      />
    </ConfirmDialog>
  );
}

function noteLabel(kind: RecipeNote['kind']): string {
  if (kind === 'stopped') return 'Stopped cooking';
  if (kind === 'note') return 'Note';
  return verdictLabel(kind);
}

function dayText(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.amberSoft,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  heading: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  text: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.text,
  },
  kind: { fontFamily: fonts.bold },
  action: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
    fontFamily: fonts.bold,
    fontSize: fontSize.md - 1,
    color: colors.amberText,
  },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  input: {
    minHeight: 90,
    textAlignVertical: 'top',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    color: colors.text,
  },
  delete: {
    alignSelf: 'center',
    padding: spacing.xs,
    fontFamily: fonts.bold,
    fontSize: fontSize.md - 1,
    color: colors.red,
  },
});
