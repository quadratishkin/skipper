import { RiAddLine, RiDeleteBinLine } from "react-icons/ri";

import { DeleteButton, ExtraButton } from "../../../components/ui/FormButtons";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { PROFILE_CONTACTS_MAX_COUNT } from "../../../constants/values";
import {
  PROFILE_CONTACT_PLATFORMS,
  getProfileContactPlatform,
} from "../../ProfileContacts";
import type { ContactDraft } from "../AboutEditor/types";
import "./ContactsEditor.scss";

type ContactsEditorProps = {
  contacts: ContactDraft[];
  onChange: (contacts: ContactDraft[]) => void;
};

const CUSTOM_CONTACT_VALUE = "__custom__";
const CUSTOM_CONTACT_LABEL = "Другой ресурс";
const CUSTOM_CONTACT_NAME_LABEL = "Название ресурса";

export const ContactsEditor = ({ contacts, onChange }: ContactsEditorProps) => {
  const usedKeys = new Set(
    contacts
      .filter(({ isCustom }) => !isCustom)
      .map(({ key }) => getProfileContactPlatform(key)?.key ?? key),
  );
  const nextPlatform = PROFILE_CONTACT_PLATFORMS.find(
    ({ key }) => !usedKeys.has(key),
  );
  const canAdd = contacts.length < PROFILE_CONTACTS_MAX_COUNT;

  const handleAdd = () => {
    if (!canAdd) return;

    if (nextPlatform) {
      onChange([
        ...contacts,
        {
          id: crypto.randomUUID(),
          key: nextPlatform.key,
          value: "",
          isCustom: false,
        },
      ]);
      return;
    }

    onChange([
      ...contacts,
      { id: crypto.randomUUID(), key: "", value: "", isCustom: true },
    ]);
  };

  const handleRemove = (index: number) => {
    onChange(contacts.filter((_, itemIndex) => itemIndex !== index));
  };

  const handlePlatformChange = (index: number, value: string) => {
    const isCustom = value === CUSTOM_CONTACT_VALUE;

    onChange(
      contacts.map((contact, itemIndex) =>
        itemIndex === index
          ? {
              ...contact,
              key: isCustom ? "" : value,
              isCustom,
            }
          : contact,
      ),
    );
  };

  const handleValueChange = (index: number, value: string) => {
    onChange(
      contacts.map((contact, itemIndex) =>
        itemIndex === index ? { ...contact, value } : contact,
      ),
    );
  };

  const handleCustomLabelChange = (index: number, label: string) => {
    onChange(
      contacts.map((contact, itemIndex) =>
        itemIndex === index ? { ...contact, key: label } : contact,
      ),
    );
  };

  return (
    <div className="contacts-editor">
      <DescriptionElem className="contacts-editor__hint">
        Добавьте ссылки на профили. В публичном профиле появятся иконки
        контактов. Для остальных ссылок иконки не будет.
      </DescriptionElem>

      {contacts.length === 0 && (
        <DescriptionElem className="contacts-editor__empty">
          Контакты пока не добавлены.
        </DescriptionElem>
      )}

      <div className="contacts-editor__list">
        {contacts.map((contact, index) => {
          const platform = contact.isCustom
            ? undefined
            : getProfileContactPlatform(contact.key);
          const Icon = platform?.icon;
          const label =
            platform?.label || contact.key.trim() || CUSTOM_CONTACT_LABEL;
          const selectedKey = contact.isCustom
            ? CUSTOM_CONTACT_VALUE
            : (platform?.key ?? contact.key);

          return (
            <div
              className={`contacts-editor__row${
                contact.isCustom ? " contacts-editor__row--custom" : ""
              }`}
              key={contact.id}
            >
              <span
                className="contacts-editor__icon"
                style={{ color: platform?.color }}
                title={Icon ? label : undefined}
                aria-hidden="true"
              >
                {Icon && <Icon size={20} />}
              </span>

              <label className="contacts-editor__select-wrap">
                <span className="visually-hidden">Ресурс</span>

                <select
                  className="contacts-editor__select"
                  value={selectedKey}
                  onChange={(event) =>
                    handlePlatformChange(index, event.target.value)
                  }
                  aria-label={`Ресурс контакта ${index + 1}`}
                >
                  {!platform && !contact.isCustom && (
                    <option value={contact.key}>{contact.key}</option>
                  )}

                  {PROFILE_CONTACT_PLATFORMS.map((option) => (
                    <option
                      key={option.key}
                      value={option.key}
                      disabled={
                        option.key !== selectedKey && usedKeys.has(option.key)
                      }
                    >
                      {option.label}
                    </option>
                  ))}

                  <option value={CUSTOM_CONTACT_VALUE}>
                    {CUSTOM_CONTACT_LABEL}
                  </option>
                </select>
              </label>

              {contact.isCustom && (
                <input
                  type="text"
                  className="contacts-editor__input"
                  value={contact.key}
                  onChange={(event) =>
                    handleCustomLabelChange(index, event.target.value)
                  }
                  placeholder={CUSTOM_CONTACT_NAME_LABEL}
                  maxLength={60}
                  aria-label={`${CUSTOM_CONTACT_NAME_LABEL} ${index + 1}`}
                />
              )}

              <input
                type="text"
                className="contacts-editor__input"
                value={contact.value}
                onChange={(event) =>
                  handleValueChange(index, event.target.value)
                }
                placeholder={platform?.placeholder ?? "Ссылка"}
                maxLength={300}
                aria-label={`Ссылка или ник для ${label}`}
              />

              <DeleteButton
                className="contacts-editor__remove"
                onClick={() => handleRemove(index)}
                aria-label={`Удалить контакт ${label}`}
                title="Удалить контакт"
              >
                <RiDeleteBinLine size={16} aria-hidden="true" />
              </DeleteButton>
            </div>
          );
        })}
      </div>

      <div className="contacts-editor__actions">
        <ExtraButton
          className="contacts-editor__add"
          onClick={handleAdd}
          disabled={!canAdd}
        >
          <RiAddLine size={16} aria-hidden="true" />
          Добавить контакт
        </ExtraButton>
      </div>

      {!canAdd && (
        <DescriptionElem className="contacts-editor__limit">
          Достигнут лимит в {PROFILE_CONTACTS_MAX_COUNT} контактов.
        </DescriptionElem>
      )}
    </div>
  );
};
