import cn from '@/designs/utils/cn';

export interface WordmarkProps {
  className?: string;
}

/** "nyimak.ai" in Fredoka, the ".ai" in coral. */
function Wordmark(_props: WordmarkProps) {
  const { className = 'text-xl' } = _props;

  return (
    <span className={cn(['font-display font-semibold leading-none tracking-tight', className])}>
      nyimak<span className="text-coral-ink">.ai</span>
    </span>
  );
}

export default Wordmark;
