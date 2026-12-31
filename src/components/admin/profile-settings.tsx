"use client";

import { revalidateProfileAction } from "#/actions/index.ts";
import { profileOptions, profileQueryKey, profileUpsertMutationOptions } from "#/queries/index.ts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUSES,
  profilePayloadSchema,
  SKILL_LEVELS,
  type ProfilePayload,
  type ProfilePayloadInput,
} from "@/lib/validators/profile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircle2,
  ChevronDownIcon,
  DownloadIcon,
  Loader2Icon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ErrorCode, useDropzone, type FileRejection } from "react-dropzone";
import {
  Controller,
  useController,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormClearErrors,
  type UseFormRegister,
  type UseFormSetError,
  type UseFormSetValue,
} from "react-hook-form";
import { FormInputField, FormSelectField, FormTextareaField } from "../form-fields";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { Switch } from "../ui/switch";

const DEFAULT_SKILL_GROUPS = ["Frontend", "Backend", "Herramientas & Cloud"];

function isActionInputError(error: unknown): error is { issues: Array<{ path: string[]; message: string }> } {
  if (typeof error !== "object" || error === null || !("issues" in error)) return false;
  return Array.isArray((error as { issues?: unknown }).issues);
}

export function ProfileSettings() {
  const { data } = useQuery(profileOptions());
  const mutation = useMutation({
    ...profileUpsertMutationOptions(),
    onSuccess(data, variables, onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: profileQueryKey });
    },
    onError(error) {
      if (isActionInputError(error)) {
        for (const issue of error.issues) {
          const key = issue.path.join(".") || "root";
          setError(key as any, {
            type: "server",
            message: issue.message,
          });
        }
      } else {
        setError("root", {
          type: "server",
          message: error?.message || "No se pudieron guardar los cambios del perfil",
        });
      }
    },
  });

  const { handleSubmit, formState, register, setError, clearErrors, control, setValue } = useForm<
    ProfilePayloadInput,
    unknown,
    ProfilePayload
  >({
    resolver: zodResolver(profilePayloadSchema),
    values: data ?? undefined,
  });
  const { errors, isSubmitting, isSubmitSuccessful, isLoading, isDirty } = formState;

  const rootError = errors.root?.message;
  const hasFieldErrors = Object.keys(errors).some((key) => key !== "root");

  // Ctrl/⌘ + S guarda desde cualquier punto del formulario.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!data) {
    return (
      <div className="m-auto">
        <Spinner />
      </div>
    );
  }

  const statusBadge = isSubmitting ? (
    <span className="text-primary inline-flex items-center gap-2 text-sm">
      <Loader2Icon className="h-4 w-4 animate-spin" /> Guardando...
    </span>
  ) : isSubmitSuccessful ? (
    <span className="inline-flex items-center gap-2 text-sm text-emerald-600">
      <CheckCircle2 className="h-4 w-4" /> Guardado
    </span>
  ) : rootError ? (
    <span className="text-destructive inline-flex items-center gap-2 text-sm">
      <AlertCircle className="h-4 w-4" />
    </span>
  ) : isLoading ? (
    <Spinner />
  ) : null;

  const onSubmit = handleSubmit(async (formValues) => {
    await mutation.mutateAsync(formValues);
  });

  const skillGroups = [...new Set(data?.skills?.map((skill) => skill.group).concat(DEFAULT_SKILL_GROUPS))];

  return (
    <form ref={formRef} className="space-y-6 pb-28" onSubmit={onSubmit}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-muted-foreground text-xs tracking-widest uppercase">Perfil público</p>
              <h2 className="text-2xl font-bold">Información del perfil</h2>
              <p className="text-muted-foreground text-sm">Estos datos se muestran en la página principal.</p>
            </div>
            {statusBadge}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={() => {
                revalidateProfileAction();
              }}
            >
              Regenerar portafolio
            </Button>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href="/api/admin/export-profile.yaml" download />}
            >
              <DownloadIcon />
              Exportar datos (YAML)
            </Button>
          </div>
          <FieldGroup>
            <FieldSet>
              <FieldGroup className="grid md:grid-cols-2">
                <Field className="col-span-2">
                  <FieldLabel htmlFor="active">Habilitar Perfil Público</FieldLabel>
                  <Controller
                    control={control}
                    name="active"
                    render={({ field }) => (
                      <Switch
                        id="active"
                        name={field.name}
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </Field>
                <Field className="col-span-2">
                  <FieldLabel htmlFor="available">Disponible para nuevas oportunidades</FieldLabel>
                  <Controller
                    control={control}
                    name="available"
                    render={({ field }) => (
                      <Switch
                        id="available"
                        name={field.name}
                        checked={field.value ?? true}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                  <FieldDescription>Controla la pastilla de disponibilidad del hero.</FieldDescription>
                </Field>
                <FormInputField label="Nombre" error={errors.name} {...register("name")} />
                <FormInputField label="Título" error={errors.title} {...register("title")} />
                <FormInputField
                  label="Ubicación"
                  error={errors.location}
                  list="countries-list"
                  {...register("location")}
                />
                <datalist id="countries-list">
                  {getCountries().map((country) => (
                    <option key={country} value={country} />
                  ))}
                </datalist>
                <FormInputField
                  {...register("experience")}
                  label="Experiencia (solo el número, ej. 5+)"
                  error={errors.experience}
                />
                <FormInputField
                  {...register("description")}
                  label="Descripción corta"
                  error={errors.description}
                  containerClassName="col-span-2"
                />
                <FormTextareaField
                  {...register("brief")}
                  label="Resumen"
                  error={errors.brief}
                  containerClassName="col-span-2"
                />
                <FormTextareaField
                  {...register("aboutText")}
                  label="Sobre mí"
                  description="Cada párrafo en una línea nueva"
                  error={errors.aboutText}
                  containerClassName="col-span-2"
                />
              </FieldGroup>
            </FieldSet>
          </FieldGroup>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-6">
          <FieldGroup>
            <FieldSet>
              <FieldLegend>Experiencia</FieldLegend>
              <ExperienceSection control={control} register={register} errors={errors} />
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend>Tecnologías</FieldLegend>
              <SkillsSection
                control={control}
                register={register}
                errors={errors}
                setValue={setValue}
                groups={skillGroups}
              />
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend>Proyectos</FieldLegend>
              <ProjectsSection
                control={control}
                register={register}
                errors={errors}
                setError={setError}
                clearErrors={clearErrors}
              />
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend>Imagen de sección {'"Sobre mí"'}</FieldLegend>
              <FieldGroup className="grid gap-4 md:grid-cols-2">
                <Field className="col-span-2" data-invalid={!!errors.aboutImage}>
                  <FieldLabel>Imagen</FieldLabel>
                  <ImageUpload
                    name="aboutImage"
                    altName="aboutImageAlt"
                    error={errors.aboutImage?.message}
                    control={control}
                    setError={setError}
                    clearErrors={clearErrors}
                  />
                </Field>
                <FormInputField {...register("aboutImageAlt")} label="Texto alternativo" error={errors.aboutImageAlt} />
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend>Redes Sociales</FieldLegend>
              <FieldGroup className="grid gap-4 md:grid-cols-2">
                <FormInputField
                  {...register("githubUrl")}
                  type="url"
                  label="GitHub URL"
                  error={errors.githubUrl}
                  placeholder="https://github.com/..."
                />
                <FormInputField
                  {...register("linkedinUrl")}
                  type="url"
                  label="LinkedIn URL"
                  error={errors.linkedinUrl}
                  placeholder="https://linkedin.com/in/..."
                />
                <FormInputField
                  {...register("email")}
                  type="email"
                  label="Email"
                  error={errors.email}
                  placeholder="me@example.com"
                />
              </FieldGroup>
            </FieldSet>
          </FieldGroup>
        </CardContent>
      </Card>
      {/* Guardado flotante: visible en cualquier punto de un formulario tan largo. */}
      <div className="bg-card/95 fixed right-4 bottom-4 z-40 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 rounded-xl border p-3 shadow-lg backdrop-blur sm:right-6 sm:bottom-6">
        {rootError || hasFieldErrors ? (
          <p className="text-destructive inline-flex items-center gap-1.5 text-xs" role="alert">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {rootError ?? "Revisa los campos marcados en rojo."}
          </p>
        ) : isDirty ? (
          <p className="text-muted-foreground text-xs">Cambios sin guardar</p>
        ) : null}
        <Button type="submit" disabled={isSubmitting} title="Guardar cambios (Ctrl/⌘ + S)">
          {isSubmitting ? (
            <>
              <Loader2Icon className="animate-spin" /> Guardando
            </>
          ) : (
            <>
              <SaveIcon />
              Guardar cambios
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function getCountries(lang = "es-VE"): string[] {
  const A = 65; // ASCII code for 'A'
  const Z = 90; // ASCII code for 'Z'
  const countryName = new Intl.DisplayNames([lang], { type: "region" });
  const countries = new Set<string>();

  for (let i = A; i <= Z; ++i) {
    for (let j = A; j <= Z; ++j) {
      const code = String.fromCharCode(i) + String.fromCharCode(j);
      const name = countryName.of(code);
      // Ensure the result is an actual country name and not just the code itself
      if (code !== name) {
        // countries[code] = name;
        countries.add(name!);
      }
    }
  }
  return Array.from(countries).sort();
}

type ImageFieldName = "aboutImage" | `projects.${number}.image`;
type ImageAltFieldName = "aboutImageAlt" | `projects.${number}.imageAlt`;

/** Tamaño máximo guardado (tras comprimir), alineado con el validador. */
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
/** Tamaño máximo del archivo original: se comprime antes de guardarlo. */
const MAX_SOURCE_BYTES = 10 * 1024 * 1024;
/** Lado mayor máximo tras reescalar: suficiente para las tarjetas y el retrato. */
const MAX_IMAGE_DIMENSION = 1600;

/**
 * Reescala y recomprime a WebP en el navegador. Las imágenes viajan como data
 * URL dentro del formulario, así que mantenerlas pequeñas evita superar el
 * límite de tamaño de la petición cuando hay varias.
 */
async function compressImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.85 });
    return blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** `FileReader` en lugar de `Blob.bytes()`/`toBase64()`, que aún no están en todos los navegadores. */
function toDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function ImageUpload({
  name,
  altName,
  error,
  control,
  clearErrors,
  setError,
}: {
  name: ImageFieldName;
  altName: ImageAltFieldName;
  error: string | undefined;
  control: Control<ProfilePayloadInput>;
  setError: UseFormSetError<ProfilePayloadInput>;
  clearErrors: UseFormClearErrors<ProfilePayloadInput>;
}) {
  const { field } = useController({ name, control });
  const { value: imageValue, onChange } = field;
  const [processing, setProcessing] = useState(false);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop: async ([file]) => {
      if (!file) return;
      setProcessing(true);
      try {
        const image = await compressImage(file);
        if (image.size > MAX_IMAGE_BYTES) {
          setError(name, { type: "manual", message: "La imagen sigue superando 2MB tras comprimirla." });
          return;
        }
        onChange(await toDataUrl(image));
        clearErrors(name);
      } finally {
        setProcessing(false);
      }
    },
    onDropRejected: (fileRejections: FileRejection[]) => {
      const firstError = fileRejections[0]?.errors?.[0];
      const code = firstError?.code;

      switch (code as ErrorCode) {
        case ErrorCode.FileTooLarge:
          setError(name, {
            type: "manual",
            message: "La imagen supera 10MB.",
          });
          return;
        case ErrorCode.FileInvalidType:
          setError(name, {
            type: "manual",
            message: "Formato de imagen no soportado.",
          });
          return;
      }
    },
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    multiple: false,
    maxSize: MAX_SOURCE_BYTES,
    noClick: true,
    noKeyboard: true,
    useFsAccessApi: true,
  });

  const imageAlt = useWatch({ control, name: altName });
  const hasImage = typeof imageValue === "string" && imageValue.length > 0;

  return (
    <div className="space-y-3">
      <div
        {...getRootProps({
          className: cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center text-sm transition",
            isDragActive ? "border-primary/70 bg-primary/5" : "border-muted-foreground/30",
          ),
        })}
      >
        <input {...getInputProps()} />
        <p className="text-muted-foreground">Arrastra una imagen o selecciona un archivo.</p>
        <p className="text-muted-foreground text-xs">PNG, JPG o WebP. Máx 10MB; se optimiza al subirla.</p>
      </div>
      {hasImage ? (
        <div className="overflow-hidden rounded-xl border">
          <img
            src={imageValue}
            alt={typeof imageAlt === "string" && imageAlt ? imageAlt : "Vista previa"}
            className="h-48 w-full object-contain"
          />
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" onClick={open} disabled={processing}>
          {processing ? <Spinner /> : null}
          {processing ? "Procesando…" : hasImage ? "Cambiar imagen" : "Seleccionar imagen"}
        </Button>
        {hasImage ? (
          <Button type="button" variant="ghost" onClick={() => onChange("")} disabled={processing}>
            Quitar
          </Button>
        ) : null}
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}

function ExperienceSection({
  control,
  register,
  errors,
}: {
  control: Control<ProfilePayloadInput>;
  register: UseFormRegister<ProfilePayloadInput>;
  errors: FieldErrors<ProfilePayloadInput>;
}) {
  const experienceFields = useFieldArray({
    control,
    name: "experiences",
  });
  return (
    <FieldGroup className="space-y-4">
      {experienceFields.fields.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Agrega tu experiencia profesional para mostrarla en la sección principal.
        </p>
      ) : null}
      {experienceFields.fields.map((field, index) => (
        <div key={field.id} className="space-y-4 rounded-xl border p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Experiencia {index + 1}</p>
            <Button type="button" variant="ghost" onClick={() => experienceFields.remove(index)}>
              Eliminar
            </Button>
          </div>
          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <FormInputField
              {...register(`experiences.${index}.title`)}
              label="Cargo"
              error={errors.experiences?.[index]?.title}
            />
            <FormInputField
              {...register(`experiences.${index}.company`)}
              label="Empresa"
              error={errors.experiences?.[index]?.company}
            />
            <FormInputField
              {...register(`experiences.${index}.location`)}
              label="Ubicación"
              error={errors.experiences?.[index]?.location}
            />
            <FormInputField
              {...register(`experiences.${index}.period`)}
              label="Período"
              error={errors.experiences?.[index]?.period}
              placeholder="Ene 2020 - Dic 2022"
            />
            <FormTextareaField
              {...register(`experiences.${index}.highlights`)}
              label="Logros"
              description="Un logro por línea"
              error={errors.experiences?.[index]?.highlights}
              containerClassName="col-span-2"
            />
          </FieldGroup>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        onClick={() =>
          experienceFields.append({
            title: "",
            company: "",
            location: "",
            period: "",
            highlights: "",
          })
        }
      >
        Agregar experiencia
      </Button>
    </FieldGroup>
  );
}

const UNGROUPED_LABEL = "Sin grupo";

function SkillsSection({
  control,
  register,
  errors,
  setValue,
  groups,
}: {
  control: Control<ProfilePayloadInput>;
  register: UseFormRegister<ProfilePayloadInput>;
  errors: FieldErrors<ProfilePayloadInput>;
  setValue: UseFormSetValue<ProfilePayloadInput>;
  groups: string[];
}) {
  const skillFields = useFieldArray({ control, name: "skills" });
  const watchedSkills = useWatch({ control, name: "skills" }) ?? [];
  const [extraGroups, setExtraGroups] = useState<string[]>([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [editingGroup, setEditingGroup] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const groupOf = (index: number) => watchedSkills[index]?.group?.trim() || UNGROUPED_LABEL;

  const groupOrder: string[] = [];
  for (const group of [...groups, ...extraGroups]) {
    if (group && !groupOrder.includes(group)) groupOrder.push(group);
  }
  for (const index of skillFields.fields.keys()) {
    const group = groupOf(index);
    if (!groupOrder.includes(group)) groupOrder.push(group);
  }

  const renameGroup = (from: string, to: string) => {
    const name = to.trim();
    if (!name || name === from) return;
    for (const index of skillFields.fields.keys()) {
      if (groupOf(index) === from) setValue(`skills.${index}.group`, name, { shouldDirty: true });
    }
    setExtraGroups((prev) => prev.map((g) => (g === from ? name : g)));
  };

  return (
    <FieldGroup className="gap-4">
      {skillFields.fields.length === 0 && extraGroups.length === 0 ? (
        <p className="text-muted-foreground text-sm">Añade las tecnologías y habilidades que deseas destacar.</p>
      ) : null}
      {groupOrder.map((group) => {
        const indices = skillFields.fields.map((_, index) => index).filter((index) => groupOf(index) === group);
        const isEditing = editingGroup === group;
        return (
          <details key={group} className="group rounded-xl border" open>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-4 select-none">
              <span className="flex flex-1 items-center gap-2 font-semibold">
                <ChevronDownIcon className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                {isEditing ? (
                  <Input
                    autoFocus
                    value={editValue}
                    className="h-8 max-w-52"
                    onClick={(event) => event.preventDefault()}
                    onChange={(event) => setEditValue(event.target.value)}
                    onBlur={() => {
                      renameGroup(group, editValue);
                      setEditingGroup(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        renameGroup(group, editValue);
                        setEditingGroup(null);
                      } else if (event.key === "Escape") {
                        event.preventDefault();
                        setEditingGroup(null);
                      }
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    className="hover:text-primary rounded px-1 text-left"
                    onClick={(event) => {
                      event.preventDefault();
                      setEditValue(group);
                      setEditingGroup(group);
                    }}
                  >
                    {group}
                  </button>
                )}
                <span className="text-muted-foreground bg-muted rounded-full px-2 py-0.5 text-xs font-normal">
                  {indices.length}
                </span>
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={(event) => {
                    event.preventDefault();
                    skillFields.append({
                      name: "",
                      level: "",
                      group: group === UNGROUPED_LABEL ? "" : group,
                    });
                  }}
                >
                  <PlusIcon />
                  Agregar skill
                </Button>
                {indices.length === 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={(event) => {
                      event.preventDefault();
                      setExtraGroups((prev) => prev.filter((g) => g !== group));
                    }}
                    aria-label={`Quitar grupo ${group}`}
                  >
                    <Trash2Icon />
                  </Button>
                ) : null}
              </div>
            </summary>
            <div className="space-y-1 border-t">
              {indices.map((index) => {
                const field = skillFields.fields[index];
                return (
                  <div key={field.id} className="space-y-1 border-b p-4 last:border-b-0">
                    <FieldGroup className="flex-row">
                      <FormInputField
                        {...register(`skills.${index}.name`)}
                        label="Nombre"
                        error={errors.skills?.[index]?.name}
                        containerClassName="col-span-2"
                      />
                      <Controller
                        control={control}
                        name={`skills.${index}.level` as const}
                        render={({ field, fieldState }) => (
                          <FormSelectField
                            label="Nivel"
                            error={fieldState.error}
                            {...field}
                            options={SKILL_LEVELS.map((level) => ({ value: level, label: level }))}
                            placeholder="Selecciona un nivel..."
                          />
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="self-center"
                        onClick={() => skillFields.remove(index)}
                      >
                        <Trash2Icon />
                      </Button>
                    </FieldGroup>
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
      <div className="flex flex-wrap items-end gap-2">
        <Field className="max-w-xs">
          <FieldLabel htmlFor="new-group">Nuevo grupo</FieldLabel>
          <Input
            id="new-group"
            value={newGroupName}
            placeholder="Ej. Bases de datos"
            onChange={(event) => setNewGroupName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              const name = newGroupName.trim();
              if (name && !groupOrder.includes(name)) setExtraGroups((prev) => [...prev, name]);
              setNewGroupName("");
            }}
          />
        </Field>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            const name = newGroupName.trim();
            if (name && !groupOrder.includes(name)) setExtraGroups((prev) => [...prev, name]);
            setNewGroupName("");
          }}
        >
          <PlusIcon />
          Agregar grupo
        </Button>
      </div>
    </FieldGroup>
  );
}

function ProjectsSection({
  control,
  register,
  errors,
  setError,
  clearErrors,
}: {
  control: Control<ProfilePayloadInput>;
  register: UseFormRegister<ProfilePayloadInput>;
  errors: FieldErrors<ProfilePayloadInput>;
  setError: UseFormSetError<ProfilePayloadInput>;
  clearErrors: UseFormClearErrors<ProfilePayloadInput>;
}) {
  const projectFields = useFieldArray({ control, name: "projects" });
  const tagError = (index: number) => errors.projects?.[index]?.tags;
  return (
    <FieldGroup className="space-y-4">
      {projectFields.fields.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Comparte algunos proyectos destacados para mostrarlos en el portafolio.
        </p>
      ) : null}
      {projectFields.fields.map((field, index) => (
        <div key={field.id} className="space-y-4 rounded-xl border p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Proyecto {index + 1}</p>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={index === 0}
                onClick={() => projectFields.move(index, index - 1)}
                aria-label="Mover arriba"
              >
                <ArrowUpIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={index === projectFields.fields.length - 1}
                onClick={() => projectFields.move(index, index + 1)}
                aria-label="Mover abajo"
              >
                <ArrowDownIcon />
              </Button>
              <Button type="button" variant="ghost" onClick={() => projectFields.remove(index)}>
                Eliminar
              </Button>
            </div>
          </div>
          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <FormInputField
              {...register(`projects.${index}.title`)}
              label="Título"
              error={errors.projects?.[index]?.title}
            />
            <FormInputField
              {...register(`projects.${index}.url`)}
              label="URL"
              type="url"
              error={errors.projects?.[index]?.url}
              placeholder="https://..."
            />
            <FormInputField
              {...register(`projects.${index}.repoUrl`)}
              label="Repositorio"
              type="url"
              error={errors.projects?.[index]?.repoUrl}
              placeholder="https://github.com/..."
            />
            <Controller
              control={control}
              name={`projects.${index}.status`}
              render={({ field, fieldState }) => (
                <FormSelectField
                  label="Estado"
                  error={fieldState.error}
                  {...field}
                  options={PROJECT_STATUSES.map((status) => ({
                    value: status,
                    label: PROJECT_STATUS_LABELS[status],
                  }))}
                  placeholder="Selecciona un estado..."
                />
              )}
            />
            <Field>
              <FieldLabel htmlFor={`project-${field.id}-featured`}>Destacado</FieldLabel>
              <Controller
                control={control}
                name={`projects.${index}.featured`}
                render={({ field: featuredField }) => (
                  <Switch
                    id={`project-${field.id}-featured`}
                    name={featuredField.name}
                    checked={featuredField.value || false}
                    onCheckedChange={featuredField.onChange}
                  />
                )}
              />
              <FieldDescription>Los proyectos destacados se muestran como casos principales.</FieldDescription>
            </Field>
            <Field className="col-span-2" data-invalid={!!errors.projects?.[index]?.image}>
              <FieldLabel>Imagen</FieldLabel>
              <ImageUpload
                name={`projects.${index}.image`}
                altName={`projects.${index}.imageAlt`}
                error={errors.projects?.[index]?.image?.message}
                control={control}
                setError={setError}
                clearErrors={clearErrors}
              />
            </Field>
            <FormInputField
              {...register(`projects.${index}.imageAlt`)}
              label="Texto alternativo"
              error={errors.projects?.[index]?.imageAlt}
            />
            <FormTextareaField
              {...register(`projects.${index}.description`)}
              label="Descripción"
              error={errors.projects?.[index]?.description}
              containerClassName="col-span-2"
            />
            <FormTextareaField
              {...register(`projects.${index}.problem`)}
              label="Problema (opcional, para destacados)"
              error={errors.projects?.[index]?.problem}
              containerClassName="col-span-2"
            />
            <FormTextareaField
              {...register(`projects.${index}.role`)}
              label="Rol (opcional, para destacados)"
              error={errors.projects?.[index]?.role}
              containerClassName="col-span-2"
            />
            <FormTextareaField
              {...register(`projects.${index}.result`)}
              label="Resultado (opcional, para destacados)"
              error={errors.projects?.[index]?.result}
              containerClassName="col-span-2"
            />
            <Controller
              control={control}
              name={`projects.${index}.tags`}
              render={({ field, fieldState }) => (
                <Field data-invalid={!!fieldState.error} className="col-span-2">
                  <FieldLabel>Tags</FieldLabel>
                  <TagsInput
                    value={field.value ?? []}
                    onChange={field.onChange}
                    placeholder="Escribe y presiona Enter"
                  />
                  <FieldDescription>Presiona Enter o coma para agregar.</FieldDescription>
                  {fieldState.error || tagError(index) ? (
                    <FieldError errors={[fieldState.error, tagError(index)]} />
                  ) : null}
                </Field>
              )}
            />
          </FieldGroup>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        onClick={() =>
          projectFields.append({
            title: "",
            description: "",
            problem: "",
            role: "",
            result: "",
            status: "open-source",
            featured: false,
            url: "",
            repoUrl: "",
            image: "",
            imageAlt: "",
            tags: [],
          })
        }
      >
        Agregar proyecto
      </Button>
    </FieldGroup>
  );
}

function TagsInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div className="border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 flex flex-wrap items-center gap-2 rounded-none border bg-transparent px-2.5 py-2 text-xs transition-colors focus-within:ring-1">
      {value.map((tag) => (
        <span
          key={tag}
          className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full border px-2 py-1 text-[11px]"
        >
          {tag}
          <button
            type="button"
            className="text-muted-foreground hover:text-primary"
            onClick={() => onChange(value.filter((item) => item !== tag))}
            aria-label={`Eliminar ${tag}`}
          >
            ×
          </button>
        </span>
      ))}
      <Input
        className="h-auto min-w-40 flex-1 border-0 p-0 text-xs shadow-none focus-visible:ring-0"
        placeholder={placeholder}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== ",") return;
          event.preventDefault();
          const target = event.target as HTMLInputElement;
          const nextTag = target.value.trim().replace(/,$/, "");
          if (!nextTag || value.includes(nextTag)) return;
          onChange([...value, nextTag]);
          target.value = "";
        }}
        onBlur={(event) => {
          const nextTag = event.currentTarget.value.trim();
          if (nextTag && !value.includes(nextTag)) {
            onChange([...value, nextTag]);
          }
          event.currentTarget.value = "";
        }}
      />
    </div>
  );
}
