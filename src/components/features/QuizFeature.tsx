import { useState } from "react";
import { CheckCircle2, RotateCcw, Trophy } from "lucide-react";

const QUESTIONS = [
  {
    q: "Which DIY trick stops paint from bleeding under masking tape on plaster?",
    options: [
      "Heat the tape with a hairdryer first",
      "Peel the tape at 45° while the second coat is still slightly tacky",
      "Wet the wall with soap water before painting",
    ],
    answer: 1,
  },
  {
    q: "When introducing two shy dogs on a pack walk, what works best first?",
    options: [
      "Parallel walking side-by-side with loose leads",
      "Picking both dogs up at the same time",
      "Standing face-to-face in a narrow doorway",
    ],
    answer: 0,
  },
  {
    q: "Why shouldn't aquarium filter sponges be rinsed under tap water?",
    options: [
      "Tap water turns the sponge yellow",
      "Chlorine kills the beneficial filter bacteria",
      "It shrinks the sponge foam permanently",
    ],
    answer: 1,
  },
  {
    q: "What are the four golden worlds of SEE & ENJOY?",
    options: [
      "Trips, Pets, DIY & Help for All",
      "Music, Finance, Sports & Weather",
      "News, Auctions, Memes & Gaming",
    ],
    answer: 0,
  },
];

export default function QuizFeature() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[step];

  const choose = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === current.answer) {
      setScore((s) => s + 1);
    }
  };

  const next = () => {
    if (step + 1 >= QUESTIONS.length) {
      setFinished(true);
    } else {
      setStep((s) => s + 1);
      setSelected(null);
    }
  };

  const reset = () => {
    setStep(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full gold-frame text-[#051324]">
          <Trophy className="h-6 w-6" />
        </div>
        <h3 className="mt-3 font-display text-xl font-bold gold-gradient-text">
          {score} / {QUESTIONS.length} Correct
        </h3>
        <p className="mt-1 text-xs text-[#9FB3C8]">
          {score === QUESTIONS.length
            ? "Golden master! Share your own question in the Open Lounge."
            : "Nice round! Invite a neighbour to beat your score."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-full gold-frame px-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#051324]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Play again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.22em] text-[#7E93AB]">
        <span>
          Question {step + 1} of {QUESTIONS.length}
        </span>
        <span className="text-[#FFD147]">Score: {score}</span>
      </div>

      <h3 className="font-display text-base font-bold text-[#FFF3C4] sm:text-lg">{current.q}</h3>

      <div className="space-y-2">
        {current.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isCorrect = selected !== null && idx === current.answer;
          const isWrong = isPicked && idx !== current.answer;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(idx)}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-xs transition-all ${
                isCorrect
                  ? "border border-[#FFD147] bg-[#FFD147]/20 text-[#FFF3C4]"
                  : isWrong
                    ? "border border-red-400/60 bg-red-950/50 text-red-200"
                    : "royal-card text-[#D7E3EF] hover:border-[rgba(255,209,71,0.45)]"
              }`}
            >
              <span>{opt}</span>
              {isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FFD147]" /> : null}
            </button>
          );
        })}
      </div>

      {selected !== null ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={next}
            className="inline-flex h-9 items-center rounded-full gold-frame px-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#051324]"
          >
            {step + 1 >= QUESTIONS.length ? "See result" : "Next question"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
