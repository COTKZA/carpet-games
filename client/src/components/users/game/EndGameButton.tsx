interface EndGameButtonProps {
  onClick: () => void;
}

const EndGameButton = ({ onClick }: EndGameButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    className="min-h-11 cursor-pointer rounded-md bg-[#d92d20] px-4 text-sm font-bold whitespace-nowrap text-white shadow-[0_3px_0_#9f1f15] transition hover:bg-[#c0261b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d92d20] active:translate-y-px active:shadow-[0_2px_0_#9f1f15]"
  >
    จบเกม
  </button>
);

export default EndGameButton;
