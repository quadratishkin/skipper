export type FaqItemData = {
  question: string;
  answer: string;
};

export type FaqItemProps = FaqItemData & {
  isOpen: boolean;
  onToggle: () => void;
};
