import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  InsertCodeBlock,
  InsertImage,
  InsertTable,
  InsertThematicBreak,
  ListsToggle,
  MDXEditor,
  Separator,
  StrikeThroughSupSubToggles,
  UndoRedo,
  codeBlockPlugin,
  codeMirrorPlugin,
  headingsPlugin,
  imagePlugin,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  markdownShortcutPlugin,
  maxLengthPlugin,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
} from "@mdxeditor/editor";
import { useEffect, useRef } from "react";
import "@mdxeditor/editor/style.css";
import "./MarkdownEditor.scss";

type MarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaInvalid?: boolean;
  id?: string;
  maxLength?: number;
  className?: string;
};

const TRANSLATIONS: Record<string, string> = {
  "toolbar.bold": "Жирный",
  "toolbar.removeBold": "Убрать жирный",
  "toolbar.italic": "Курсив",
  "toolbar.removeItalic": "Убрать курсив",
  "toolbar.underline": "Подчёркнутый",
  "toolbar.removeUnderline": "Убрать подчёркивание",
  "toolbar.strikethrough": "Зачёркнутый",
  "toolbar.removeStrikethrough": "Убрать зачёркивание",
  "toolbar.undo": "Отменить",
  "toolbar.redo": "Повторить",
  "toolbar.blockTypeSelect.placeholder": "Стиль текста",
  "toolbar.blockTypeSelect.selectBlockTypeTooltip": "Выберите стиль текста",
  "toolbar.blockTypes.paragraph": "Обычный текст",
  "toolbar.blockTypes.quote": "Цитата",
  "toolbar.blockTypes.heading": "Заголовок {{level}}",
  "toolbar.bulletedList": "Маркированный список",
  "toolbar.numberedList": "Нумерованный список",
  "toolbar.checkList": "Список задач",
  "toolbar.link": "Ссылка",
  "toolbar.image": "Изображение",
  "toolbar.table": "Таблица",
  "toolbar.codeBlock": "Блок кода",
  "toolbar.thematicBreak": "Разделитель",
  "createLink.title": "Ссылка",
  "createLink.url": "Адрес",
  "createLink.urlPlaceholder": "https://example.com",
  "createLink.text": "Текст",
  "createLink.textTooltip": "Текст ссылки",
  "createLink.titleTooltip": "Подсказка при наведении",
  "createLink.saveTooltip": "Сохранить",
  "createLink.cancelTooltip": "Отмена",
  "dialogControls.save": "Сохранить",
  "dialogControls.cancel": "Отмена",
  "uploadImage.dialogTitle": "Добавить изображение",
  "uploadImage.dialogDescriptionNoUpload":
    "Вставьте ссылку на изображение, чтобы добавить его в текст.",
  "uploadImage.addViaUrlInstructionsNoUpload": "Адрес изображения",
  "uploadImage.alt": "Альтернативный текст",
  "uploadImage.title": "Подпись",
  "uploadImage.width": "Ширина",
  "uploadImage.height": "Высота",
};

const translate = (
  key: string,
  defaultValue: string,
  interpolations: Record<string, unknown> = {},
): string => {
  const template = TRANSLATIONS[key] ?? defaultValue;

  return Object.entries(interpolations).reduce(
    (value, [name, replacement]) =>
      value.replaceAll(`{{${name}}}`, String(replacement)),
    template,
  );
};

const CODE_BLOCK_LANGUAGES: Record<string, string> = {
  "": "Текст",
  bash: "Bash",
  css: "CSS",
  html: "HTML",
  js: "JavaScript",
  json: "JSON",
  sql: "SQL",
  ts: "TypeScript",
  tsx: "TSX",
};

export const MarkdownEditor = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
  ariaDescribedBy,
  ariaInvalid = false,
  id,
  maxLength,
  className,
}: MarkdownEditorProps) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const editable = rootRef.current?.querySelector<HTMLElement>(
      '[contenteditable="true"]',
    );

    if (!editable) return;

    if (id) editable.id = id;

    if (ariaLabel) {
      editable.setAttribute("aria-label", ariaLabel);
    }

    if (ariaDescribedBy) {
      editable.setAttribute("aria-describedby", ariaDescribedBy);
    } else {
      editable.removeAttribute("aria-describedby");
    }

    editable.setAttribute("aria-invalid", String(ariaInvalid));
  }, [ariaDescribedBy, ariaInvalid, ariaLabel, id]);

  return (
    <div ref={rootRef} className={className}>
      <MDXEditor
        markdown={value}
        onChange={(markdown, initialMarkdownNormalize) => {
          if (!initialMarkdownNormalize) onChange(markdown);
        }}
        placeholder={placeholder}
        className="markdown-editor"
        contentEditableClassName="markdown-editor__content"
        translation={translate}
        plugins={[
          headingsPlugin(),
          listsPlugin(),
          quotePlugin(),
          thematicBreakPlugin(),
          linkPlugin(),
          linkDialogPlugin(),
          imagePlugin(),
          tablePlugin(),
          codeBlockPlugin(),
          codeMirrorPlugin({
            codeBlockLanguages: CODE_BLOCK_LANGUAGES,
            autoLoadLanguageSupport: false,
          }),
          markdownShortcutPlugin(),
          ...(maxLength ? [maxLengthPlugin(maxLength)] : []),
          toolbarPlugin({
            toolbarClassName: "markdown-editor__toolbar",
            toolbarContents: () => (
              <>
                <UndoRedo />
                <Separator />
                <BlockTypeSelect />
                <Separator />
                <BoldItalicUnderlineToggles
                  options={["Bold", "Italic", "Underline"]}
                />
                <StrikeThroughSupSubToggles options={["Strikethrough"]} />
                <Separator />
                <ListsToggle options={["bullet", "number", "check"]} />
                <Separator />
                <CreateLink />
                <InsertImage />
                <InsertTable />
                <InsertCodeBlock />
                <InsertThematicBreak />
              </>
            ),
          }),
        ]}
      />
    </div>
  );
};
