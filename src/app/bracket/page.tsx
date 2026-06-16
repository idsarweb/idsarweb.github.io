import TournamentBracket from '@/components/bracket/TournamentBracket';

export default function BracketPage() {
  return (
    <div className="p-4 md:p-6 max-w-full mx-auto">
      <h1 className="font-display text-2xl md:text-3xl mb-6 text-midnight">
        Bracket
      </h1>
      <TournamentBracket />
    </div>
  );
}
