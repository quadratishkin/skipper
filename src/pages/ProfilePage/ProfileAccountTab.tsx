import { useState } from "react";

import { ACCOUNT_TABS } from "./consts";
import { ProfilePersonalForm } from "./ProfilePersonalForm";
import type { AccountTab } from "./types";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useAuth } from "../../hooks/useAuth";
import {
  AboutEditor,
  DeleteAccountSection,
  ServicesTab,
} from "../../modules/ProfileAccount";
import { UserRole } from "../../types/user";

import "./ProfilePage.scss";

export const ProfileAccountTab = () => {
  const { user } = useAuth();
  const isMentee = user?.role === UserRole.MENTEE;
  const [activeAccountTab, setActiveAccountTab] =
    useState<AccountTab>("personal");
  const visibleAccountTabs = isMentee
    ? ACCOUNT_TABS.filter(({ id }) => id === "personal")
    : ACCOUNT_TABS;
  const displayedAccountTab = isMentee ? "personal" : activeAccountTab;

  return (
    <div className="profile-tab-content">
      <div className="profile-page-head">
        <TitleElem level={1} className="profile-page-head__title">
          Аккаунт
        </TitleElem>
      </div>

      <nav className="profile-account__nav" aria-label="Разделы аккаунта">
        {visibleAccountTabs.map(({ id, label, icon: Icon }) => {
          const isActive = displayedAccountTab === id;

          return (
            <button
              key={id}
              type="button"
              className={`profile-account__tab${
                isActive ? " profile-account__tab--active" : ""
              }`}
              onClick={() => setActiveAccountTab(id)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="profile-account__content">
        {displayedAccountTab === "personal" && (
          <>
            <ProfilePersonalForm />
            <DeleteAccountSection />
          </>
        )}

        {!isMentee && activeAccountTab === "profile" && <AboutEditor />}

        {!isMentee && activeAccountTab === "services" && <ServicesTab />}
      </div>
    </div>
  );
};
