import { Button } from '../ui/Button';
import { MARKETING_REFRESH, MARKETING_REFRESHING } from '../../constants/copy';
import { useTriggerSocialRefresh } from '../../hooks/useSocialSync';

export function RefreshButton(): JSX.Element {
  const mutation = useTriggerSocialRefresh();
  const pending = mutation.isPending;
  return (
    <Button
      variant="primary"
      onClick={() => mutation.mutate()}
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? MARKETING_REFRESHING : MARKETING_REFRESH}
    </Button>
  );
}
