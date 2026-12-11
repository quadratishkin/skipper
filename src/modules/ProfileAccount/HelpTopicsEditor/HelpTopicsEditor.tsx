import { useRef, useState } from "react";
import { RiCloseLine } from "react-icons/ri";

import type { HelpTopicsEditorProps } from "./types";
import { MainActiveButton } from "../../../components/ui/FormButtons";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { PROFILE_HELP_TOPICS_MAX_COUNT } from "../../../constants/values";
import "./HelpTopicsEditor.scss";

export const HelpTopicsEditor = ({
  topics,
  onChange,
}: HelpTopicsEditorProps) => {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isLimitReached = topics.length >= PROFILE_HELP_TOPICS_MAX_COUNT;

  const handleAdd = () => {
    const nextValue = value.trim();

    if (!nextValue || isLimitReached) return;

    if (
      topics.some((topic) => topic.toLowerCase() === nextValue.toLowerCase())
    ) {
      setError("Такая тема уже добавлена");
      return;
    }

    onChange([...topics, nextValue]);
    setValue("");
    setError(null);
    inputRef.current?.focus();
  };

  const handleRemove = (topicToRemove: string) => {
    onChange(topics.filter((topic) => topic !== topicToRemove));
    setError(null);
  };

  return (
    <div className="help-topics-editor">
      <div className="help-topics-editor__top">
        <DescriptionElem className="help-topics-editor__hint">
          Темы, с которыми вы можете помочь. Не более 15 штук.
        </DescriptionElem>

        <span className="help-topics-editor__counter" aria-live="polite">
          {topics.length} / {PROFILE_HELP_TOPICS_MAX_COUNT}
        </span>
      </div>

      <div className="help-topics-editor__form">
        <input
          ref={inputRef}
          type="text"
          className="help-topics-editor__input"
          value={value}
          maxLength={30}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Например: карьерный рост"
          aria-label="Новая тема помощи"
          aria-invalid={!!error}
          disabled={isLimitReached}
        />

        <MainActiveButton
          type="button"
          onClick={handleAdd}
          disabled={isLimitReached || !value.trim()}
        >
          Добавить
        </MainActiveButton>
      </div>

      {error && (
        <span className="help-topics-editor__error" role="alert">
          {error}
        </span>
      )}

      {topics.length > 0 && (
        <div className="help-topics-editor__chips">
          {topics.map((topic) => (
            <span className="help-topics-editor__chip" key={topic}>
              {topic}
              <button
                type="button"
                className="help-topics-editor__chip-remove"
                onClick={() => handleRemove(topic)}
                aria-label={`Удалить тему ${topic}`}
              >
                <RiCloseLine size={14} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      {isLimitReached && (
        <DescriptionElem className="help-topics-editor__limit">
          Достигнут лимит в 15 тем.
        </DescriptionElem>
      )}
    </div>
  );
};
