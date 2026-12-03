import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PROFILE_FIELDS } from "./consts";
import { profileSchema, type ProfileForm } from "./profileSchema";
import { ApiError } from "../../api/ApiError";
import { updateMe, type UpdateUserPayload, type User } from "../../api/auth";
import { ExtraButton, MainActiveButton } from "../../components/ui/FormButtons";
import { FormField } from "../../components/ui/FormField/FormField";
import { useAuth } from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatters";
import "./ProfilePersonalForm.scss";

const getProfileValues = (user: User | null): ProfileForm => ({
  name: user?.name ?? "",
  surname: user?.last_name ?? "",
  date: user?.date_of_birth ?? "",
  email: user?.email ?? "",
  phone: user?.phone_number ?? "",
});

const hasProfileFieldValue = (
  user: User | null,
  field: keyof ProfileForm,
): boolean => {
  switch (field) {
    case "name":
      return Boolean(user?.name.trim());
    case "surname":
      return Boolean(user?.last_name.trim());
    case "date":
      return Boolean(user?.date_of_birth);
    case "email":
      return Boolean(user?.email.trim());
    case "phone":
      return true;
    default:
      return true;
  }
};

const getProfilePatch = (
  user: User | null,
  values: ProfileForm,
): UpdateUserPayload => {
  const patch: UpdateUserPayload = {};
  const name = values.name.trim();
  const lastName = values.surname.trim();
  // Телефон временно скрыт в профиле. Вернём изменение номера вместе с полем.
  // const phoneNumber = values.phone.trim();

  if (name !== (user?.name?.trim() ?? "")) {
    patch.name = name;
  }

  if (lastName !== (user?.last_name?.trim() ?? "")) {
    patch.last_name = lastName;
  }

  // if (phoneNumber !== (user?.phone_number?.trim() ?? "")) {
  //   patch.phone_number = phoneNumber;
  // }

  return patch;
};

export const ProfilePersonalForm = () => {
  const { user, setUser } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: getProfileValues(user),
  });

  // const phoneValue = useWatch({ control, name: "phone" });
  const visibleProfileFields = PROFILE_FIELDS.filter(({ name }) =>
    hasProfileFieldValue(user, name),
  );

  useEffect(() => {
    reset(getProfileValues(user));
  }, [user, reset]);

  const handleCancel = () => {
    reset(getProfileValues(user));
  };

  const onSubmit = async (values: ProfileForm) => {
    const patch = getProfilePatch(user, values);
    const hasProfileChanges = Object.keys(patch).length > 0;

    if (!hasProfileChanges) {
      toast.info("Изменений нет");
      return;
    }

    try {
      const updatedUser = await updateMe(patch);

      if (user) {
        setUser({ ...user, ...patch, ...(updatedUser ?? {}) });
      } else if (updatedUser) {
        setUser(updatedUser);
      }

      toast.success("Изменения сохранены");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Не удалось сохранить изменения",
      );
    }
  };

  return (
    <section className="profile-settings" aria-label="Личные данные">
      <form
        className="profile-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="profile-form__fields">
          {visibleProfileFields.map(
            ({
              name,
              label,
              type,
              placeholder,
              autoComplete,
              wide,
              readOnly,
            }) => {
              const error = errors[name];

              // Телефон временно скрыт в профиле: поле убрано из PROFILE_FIELDS.
              // Код очистки телефона останется здесь до возвращения поля.
              // labelAction={
              //   name === "phone" ? (
              //     <button
              //       type="button"
              //       className="profile-form__clear"
              //       onClick={() =>
              //         setValue("phone", "", {
              //           shouldDirty: true,
              //           shouldValidate: true,
              //         })
              //       }
              //       disabled={!phoneValue}
              //       title="Очистить телефон"
              //       aria-label="Очистить телефон"
              //     >
              //       Очистить
              //     </button>
              //   ) : undefined
              // }

              return (
                <FormField
                  key={name}
                  label={label}
                  htmlFor={`profile-${name}`}
                  className={`profile-form__input${
                    wide ? " profile-form__input--wide" : ""
                  }`}
                  labelClassName="profile-form__label"
                  labelRowClassName="profile-form__label-row"
                  error={error?.message}
                  errorClassName="profile-form__error"
                  errorId={`profile-${name}-error`}
                >
                  {type === "date" ? (
                    <input
                      id={`profile-${name}`}
                      type="text"
                      className="profile-form__field"
                      value={
                        user?.date_of_birth
                          ? formatDate(user.date_of_birth)
                          : ""
                      }
                      readOnly
                      title="Это поле пока нельзя изменить"
                      aria-invalid={!!error}
                      aria-describedby={
                        error ? `profile-${name}-error` : undefined
                      }
                    />
                  ) : (
                    <input
                      id={`profile-${name}`}
                      type={type}
                      className="profile-form__field"
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      readOnly={readOnly}
                      title={
                        readOnly ? "Это поле пока нельзя изменить" : undefined
                      }
                      aria-invalid={!!error}
                      aria-describedby={
                        error ? `profile-${name}-error` : undefined
                      }
                      {...register(name)}
                    />
                  )}
                </FormField>
              );
            },
          )}
        </div>

        <div className="profile-form__actions">
          <ExtraButton onClick={handleCancel}>Отмена</ExtraButton>

          <MainActiveButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Сохранение..." : "Сохранить"}
          </MainActiveButton>
        </div>
      </form>
    </section>
  );
};
