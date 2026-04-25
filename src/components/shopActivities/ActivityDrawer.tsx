import { useRef, useState, type CSSProperties } from 'react';
import { Button } from '../ui/Button';
import { Drawer } from '../ui/Drawer';
import { Field, SELECT_STYLE, TEXTAREA_STYLE } from '../ui/Field';
import { Pill } from '../ui/Pill';
import {
  SHOP_ACTIVITY_DELETE,
  SHOP_ACTIVITY_DELETE_CONFIRM,
  SHOP_ACTIVITY_DRAWER_NOTES,
  SHOP_ACTIVITY_DRAWER_NO_PHOTO,
  SHOP_ACTIVITY_DRAWER_PHOTO,
  SHOP_ACTIVITY_DRAWER_STATUS,
  SHOP_ACTIVITY_SAVE,
  SHOP_ACTIVITY_UPLOADING,
  SHOP_ACTIVITY_UPLOAD_CTA,
  SHOP_ACTIVITY_UPLOAD_ERROR,
} from '../../constants/copy';
import {
  ACTIVITY_STATUS_LABELS,
  ACTIVITY_STATUS_OPTIONS,
  ACTIVITY_TYPE_LABELS,
} from '../../constants/shopActivityTypes';
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from '../../constants/design';
import { logger } from '../../lib/logger';
import {
  uploadFileToSignedUrl,
  useRequestPhotoUploadUrl,
  useUpdateShopActivity,
} from '../../hooks/useShopActivities';
import type { ShopActivity, ShopActivityStatus } from '../../types/domain/shopActivity';

interface Props {
  activity: ShopActivity | null;
  onClose: () => void;
  onDelete: (activity: ShopActivity) => void;
}

const sectionLabelStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginTop: SPACING.lg,
  marginBottom: SPACING.xs,
};

const photoStyle: CSSProperties = {
  maxWidth: '100%',
  border: `1px solid ${COLORS.border}`,
  borderRadius: RADIUS,
  marginTop: SPACING.sm,
};

const errorStyle: CSSProperties = {
  color: COLORS.error,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  marginTop: SPACING.xs,
};

export function ActivityDrawer({ activity, onClose, onDelete }: Props): JSX.Element {
  const [status, setStatus] = useState<ShopActivityStatus>('planned');
  const [notes, setNotes] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateMutation = useUpdateShopActivity();
  const requestUrlMutation = useRequestPhotoUploadUrl();

  // Sync local state when the drawer opens for a different activity.
  const activityId = activity?.id ?? null;
  const lastSyncedId = useRef<string | null>(null);
  if (activityId !== lastSyncedId.current && activity) {
    lastSyncedId.current = activityId;
    setStatus(activity.status);
    setNotes(activity.notes ?? '');
    setUploadError(null);
  }

  const handleSave = (): void => {
    if (!activity) return;
    updateMutation.mutate(
      { id: activity.id, patch: { status, notes: notes || null } },
      { onSuccess: onClose },
    );
  };

  const handleUploadClick = (): void => {
    fileInputRef.current?.click();
  };

  const handleFile = async (file: File): Promise<void> => {
    if (!activity) return;
    setUploadError(null);
    setUploading(true);
    try {
      const urls = await requestUrlMutation.mutateAsync(activity.id);
      await uploadFileToSignedUrl(urls.uploadUrl, file);
      await updateMutation.mutateAsync({
        id: activity.id,
        patch: { photoUrl: urls.publicUrl },
      });
    } catch (err) {
      logger.warn('photo upload failed', err);
      setUploadError(SHOP_ACTIVITY_UPLOAD_ERROR);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteClick = (): void => {
    if (!activity) return;
    // eslint-disable-next-line no-alert
    if (!window.confirm(SHOP_ACTIVITY_DELETE_CONFIRM)) return;
    onDelete(activity);
  };

  return (
    <Drawer
      isOpen={Boolean(activity)}
      onClose={onClose}
      title={activity ? ACTIVITY_TYPE_LABELS[activity.type] : ''}
      footer={
        activity ? (
          <>
            <Button
              variant="destructive"
              onClick={handleDeleteClick}
              disabled={updateMutation.isPending || uploading}
            >
              {SHOP_ACTIVITY_DELETE}
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={updateMutation.isPending || uploading}
            >
              {SHOP_ACTIVITY_SAVE}
            </Button>
          </>
        ) : null
      }
    >
      {activity ? (
        <>
          <Pill tone="neutral">{ACTIVITY_STATUS_LABELS[activity.status]}</Pill>
          <div style={{ fontFamily: FONTS.mono, color: COLORS.textMuted, marginTop: SPACING.xs }}>
            {activity.weekOf}
          </div>

          <Field label={SHOP_ACTIVITY_DRAWER_STATUS}>
            <select
              style={SELECT_STYLE}
              value={status}
              onChange={(e) => setStatus(e.target.value as ShopActivityStatus)}
            >
              {ACTIVITY_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {ACTIVITY_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>

          <Field label={SHOP_ACTIVITY_DRAWER_NOTES}>
            <textarea
              style={TEXTAREA_STYLE}
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>

          <div style={sectionLabelStyle}>{SHOP_ACTIVITY_DRAWER_PHOTO}</div>
          {activity.photoUrl ? (
            <img src={activity.photoUrl} alt="" style={photoStyle} />
          ) : (
            <div style={{ color: COLORS.textMuted, fontSize: FONT_SIZE.sm }}>
              {SHOP_ACTIVITY_DRAWER_NO_PHOTO}
            </div>
          )}
          <div style={{ marginTop: SPACING.sm }}>
            <Button variant="secondary" onClick={handleUploadClick} disabled={uploading}>
              {uploading ? SHOP_ACTIVITY_UPLOADING : SHOP_ACTIVITY_UPLOAD_CTA}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </div>
          {uploadError ? <div style={errorStyle}>{uploadError}</div> : null}
        </>
      ) : null}
    </Drawer>
  );
}
