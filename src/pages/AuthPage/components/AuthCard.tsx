import type { ReactNode } from "react";
import { RiUser3Line } from "react-icons/ri";

import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import "../AuthPage.scss";

type AuthCardProps = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
};

export const AuthCard = ({
  title,
  description,
  icon,
  children,
}: AuthCardProps) => (
  <section className="auth">
    <div className="container">
      <div className="auth__wrapper">
        <div className="auth__icon">
          {icon ?? <RiUser3Line size={32} aria-hidden="true" />}
        </div>

        <TitleElem
          level={1}
          className={`auth__title${
            description ? "" : " auth__title--no-description"
          }`}
        >
          {title}
        </TitleElem>

        {description && (
          <DescriptionElem className="auth__description">
            {description}
          </DescriptionElem>
        )}

        {children}
      </div>
    </div>
  </section>
);
