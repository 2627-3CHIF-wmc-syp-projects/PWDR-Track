import { useCallback, useState, type ReactElement } from 'react';
import { Alert } from 'react-native';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { RenameDialog } from '../components/RenameDialog';
import { setActivityTitle, TITLE_MAX_LENGTH } from '../db/activities';
import type { ActivityRow } from '../db/schema';
import { formatDateTime, recordingName } from '../lib/format';
import { deleteRecording } from '../lib/tracking';

type Recording = Pick<ActivityRow, 'id' | 'title' | 'started_at' | 'time_zone' | 'status'>;

type RecordingActions = {
  rename: (recording: Recording) => void;
  confirmDelete: (recording: Recording) => void;
  /** Long-press menu with Rename and Delete. */
  showMenu: (recording: Recording) => void;
  /** Render this once in the screen; it holds the rename and delete dialogs. */
  dialog: ReactElement;
};

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/**
 * Rename and delete for recordings, shared by the list and the detail screen. `onRenamed` and
 * `onDeleted` run after the database change succeeded.
 */
export function useRecordingActions(callbacks: {
  onRenamed: () => void;
  onDeleted: (id: string) => void;
}): RecordingActions {
  const { onRenamed, onDeleted } = callbacks;
  const [renaming, setRenaming] = useState<Recording | null>(null);
  // The recording stays set while the dialog fades out, so its text does not blank.
  const [deleting, setDeleting] = useState<Recording | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const rename = useCallback((recording: Recording) => setRenaming(recording), []);
  const confirmDelete = useCallback((recording: Recording) => {
    setDeleting(recording);
    setDeleteOpen(true);
  }, []);

  const save = useCallback(
    async (title: string) => {
      if (!renaming) return;
      setRenaming(null);
      try {
        await setActivityTitle(renaming.id, title);
        onRenamed();
      } catch (e) {
        Alert.alert('Rename failed', errorMessage(e));
      }
    },
    [renaming, onRenamed]
  );

  const remove = useCallback(async () => {
    if (!deleting) return;
    setDeleteOpen(false);
    try {
      await deleteRecording(deleting.id);
      onDeleted(deleting.id);
    } catch (e) {
      Alert.alert('Delete failed', errorMessage(e));
    }
  }, [deleting, onDeleted]);

  const showMenu = useCallback(
    (recording: Recording) => {
      Alert.alert(recordingName(recording), undefined, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => confirmDelete(recording) },
        { text: 'Rename', onPress: () => rename(recording) },
      ]);
    },
    [confirmDelete, rename]
  );

  const dialog = (
    <>
      <RenameDialog
        visible={renaming != null}
        initialTitle={renaming?.title ?? ''}
        placeholder={renaming ? formatDateTime(renaming.started_at, renaming.time_zone) : ''}
        maxLength={TITLE_MAX_LENGTH}
        onCancel={() => setRenaming(null)}
        onSave={save}
      />
      <ConfirmDialog
        visible={deleteOpen}
        title="Delete recording?"
        message={
          deleting
            ? `"${recordingName(deleting)}" and all its points are deleted permanently.` +
              (deleting.status !== 'finished' ? ' The recording is still active and will be stopped.' : '')
            : ''
        }
        confirmTitle="Delete"
        confirmVariant="danger"
        onConfirm={remove}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );

  return { rename, confirmDelete, showMenu, dialog };
}
