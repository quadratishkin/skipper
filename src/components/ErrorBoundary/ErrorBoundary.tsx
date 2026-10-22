import { Component, type ErrorInfo, type ReactNode } from "react";

import { DescriptionElem } from "../TextElem/Description/DescriptionElem";
import { TitleElem } from "../TextElem/Title/TitleElem";
import "./ErrorBoundary.scss";

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Необработанная ошибка приложения", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="app-error">
          <div className="container">
            <div className="app-error__content">
              <TitleElem level={1} className="app-error__title">
                Что-то пошло не так
              </TitleElem>
              <DescriptionElem className="app-error__text">
                Обновите страницу или попробуйте позже.
              </DescriptionElem>
              <button
                type="button"
                className="app-error__btn"
                onClick={() => window.location.reload()}
              >
                Обновить страницу
              </button>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
