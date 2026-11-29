import { useState } from "react";

import { ACCOUNT_TABS } from "./consts";
import { ProfilePersonalForm } from "./ProfilePersonalForm";
import type { AccountTab } from "./types";
import { SubTabsMenu } from "../../components/navigation/SubTabsMenu/SubTabsMenu";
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

      {visibleAccountTabs.length > 1 && (
        <SubTabsMenu
          ariaLabel="Разделы аккаунта"
          items={visibleAccountTabs}
          activeId={displayedAccountTab}
          onSelect={setActiveAccountTab}
        />
      )}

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
