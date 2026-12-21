import { MessagesSquare, Network, Server, Sparkles, UserRoundPlus } from 'lucide-react';

const illustrations = {
  accounts: UserRoundPlus,
  pool: Server,
  proxy: Network,
  sessions: MessagesSquare,
};

export function RedesignEmptyArt({ kind }: { kind: keyof typeof illustrations }) {
  const Icon = illustrations[kind];
  return (
    <span className="linaitools-empty-art" aria-hidden="true">
      <Icon size="48%" strokeWidth={1.6} />
      <Sparkles size="19%" strokeWidth={1.7} />
    </span>
  );
}
