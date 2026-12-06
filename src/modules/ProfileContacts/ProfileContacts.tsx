import { getProfileContactLink } from "./config";
import type { ProfileContact } from "../../api/profile";
import { ContentBlock } from "../../components/ui/ContentBlock/ContentBlock";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import "./ProfileContacts.scss";

type ProfileContactsProps = {
  contacts?: ProfileContact[] | null;
};

export const ProfileContacts = ({ contacts }: ProfileContactsProps) => {
  const contactItems = (contacts ?? []).flatMap((contact) =>
    Object.entries(contact)
      .map(([key, value]) => getProfileContactLink(key, value))
      .filter(
        (item): item is NonNullable<ReturnType<typeof getProfileContactLink>> =>
          Boolean(item),
      ),
  );

  if (contactItems.length === 0) return null;

  return (
    <ContentBlock ariaLabel="Контакты">
      <TitleElem level={2} className="profile-block__title">
        Контакты
      </TitleElem>

      <div className="profile-contacts">
        {contactItems.map((contact, index) => {
          const Icon = contact.icon;
          const content = (
            <>
              {Icon && (
                <span
                  className="profile-contacts__icon"
                  style={{ color: contact.color }}
                  aria-hidden="true"
                >
                  <Icon size={20} />
                </span>
              )}
              <span className="profile-contacts__value">{contact.label}</span>
            </>
          );

          return contact.href ? (
            <a
              className="profile-contacts__item"
              href={contact.href}
              key={`${contact.key}-${index}`}
              target="_blank"
              rel="noopener noreferrer"
              title={`${contact.label}: ${contact.value}`}
              aria-label={`${contact.label}: ${contact.value}`}
            >
              {content}
            </a>
          ) : (
            <span
              className="profile-contacts__item profile-contacts__item--plain"
              key={`${contact.key}-${index}`}
              title={`${contact.label}: ${contact.value}`}
              aria-label={`${contact.label}: ${contact.value}`}
            >
              {content}
            </span>
          );
        })}
      </div>
    </ContentBlock>
  );
};
