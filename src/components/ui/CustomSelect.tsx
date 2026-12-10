"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import * as SelectPrimitive from "@radix-ui/react-select";

import {
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type CustomSelectProps = {
  id?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  options: readonly SelectOption[];

  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;

  required?: boolean;
  disabled?: boolean;
  error?: string;

  variant?: "default" | "minimal";

  className?: string;
  wrapperClassName?: string;

  "aria-label"?: string;
"aria-invalid"?: boolean;
"aria-describedby"?: string;
};

function encodeValue(value: string) {
  return `option:${value}`;
}

export function CustomSelect({
  id,
  name,
  label,
  placeholder = "Välj alternativ",
  options,

  value,
  defaultValue = "",
  onValueChange,

  required = false,
  disabled = false,
  error,

  variant = "default",

  className,
  wrapperClassName,

  "aria-label": ariaLabel,
"aria-invalid": ariaInvalid,
"aria-describedby": ariaDescribedBy,
}: CustomSelectProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const [internalValue, setInternalValue] =
    useState(defaultValue);

  const isControlled = value !== undefined;

  const currentValue =
    value ?? internalValue;

  const emptyOption = options.find(
    (option) => option.value === ""
  );

  const visibleOptions = required
    ? options.filter(
        (option) => option.value !== ""
      )
    : options;

  const selectedOption = visibleOptions.find(
    (option) =>
      option.value === currentValue
  );

  const encodedValue = selectedOption
    ? encodeValue(selectedOption.value)
    : "";

  const resolvedPlaceholder =
    emptyOption?.label ?? placeholder;

  useEffect(() => {
    const form = triggerRef.current?.form;

    if (!form || isControlled) {
      return;
    }

    function handleReset() {
      setInternalValue(defaultValue);
    }

    form.addEventListener(
      "reset",
      handleReset
    );

    return () => {
      form.removeEventListener(
        "reset",
        handleReset
      );
    };
  }, [defaultValue, isControlled]);

  function handleValueChange(
    nextValue: string
  ) {
    if (!nextValue.startsWith("option:")) {
      return;
    }

    const decodedValue = nextValue.slice(
      "option:".length
    );

    if (!isControlled) {
      setInternalValue(decodedValue);
    }

    onValueChange?.(decodedValue);
  }

  return (
    <div
      className={cn(
        "min-w-0",
        label && "space-y-2",
        wrapperClassName
      )}
    >
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-foreground"
        >
          {label}

          {required && (
            <span className="ml-1 text-primary">
              *
            </span>
          )}
        </label>
      )}

      <SelectPrimitive.Root
        value={encodedValue}
        onValueChange={handleValueChange}
        required={required}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          ref={triggerRef}
          id={inputId}
          aria-label={
            ariaLabel ??
            (!label ? placeholder : undefined)
          }
          aria-required={required}
          aria-invalid={Boolean(error) || Boolean(ariaInvalid)}
aria-describedby={
  [
    ariaDescribedBy,
    error ? `${inputId}-error` : undefined,
  ]
    .filter(Boolean)
    .join(" ") || undefined
}
          className={cn(
            "group flex w-full min-w-0 cursor-pointer items-center justify-between gap-3",
            "text-left text-sm outline-none",
            "transition-colors",
            "focus-visible:ring-2 focus-visible:ring-primary/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "data-[placeholder]:text-muted",

            variant === "default" &&
              [
                "h-12 rounded-button border border-border",
                "bg-background px-4 text-foreground",
                "hover:border-primary/40",
                "focus-visible:border-primary",
                "data-[state=open]:border-primary",
              ],

            variant === "minimal" &&
              [
                "min-h-7 rounded-sm",
                "bg-transparent py-1 text-muted",
                "hover:text-primary",
                "data-[state=open]:text-primary",
              ],

            error && "border-red-500",

            className
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            <SelectPrimitive.Value
              placeholder={resolvedPlaceholder}
            >
              {selectedOption?.label}
            </SelectPrimitive.Value>
          </span>

          <SelectPrimitive.Icon asChild>
            <ChevronDown
              size={16}
              strokeWidth={1.5}
              className="shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            align="start"
            sideOffset={6}
            collisionPadding={12}
            className={cn(
              "z-[100] overflow-hidden",
              "min-w-[var(--radix-select-trigger-width)]",
              "max-w-[var(--radix-select-content-available-width)]",
              "max-h-[var(--radix-select-content-available-height)]",
              "rounded-button border border-border",
              "bg-surface text-foreground shadow-elevated"
            )}
          >
            <SelectPrimitive.ScrollUpButton className="flex h-7 items-center justify-center bg-surface text-primary">
              <ChevronUp size={16} />
            </SelectPrimitive.ScrollUpButton>

            <SelectPrimitive.Viewport className="p-1.5">
              {visibleOptions.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={encodeValue(option.value)}
                  disabled={option.disabled}
                  textValue={option.label}
                  className={cn(
                    "relative flex min-h-10 cursor-pointer select-none items-center",
                    "rounded-md py-2.5 pr-9 pl-3",
                    "text-sm leading-relaxed outline-none",
                    "transition-colors",
                    "data-[highlighted]:bg-primary/8",
                    "data-[highlighted]:text-primary",
                    "data-[state=checked]:bg-primary/10",
                    "data-[state=checked]:font-medium",
                    "data-[state=checked]:text-primary",
                    "data-[disabled]:pointer-events-none",
                    "data-[disabled]:opacity-40"
                  )}
                >
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>

                  <SelectPrimitive.ItemIndicator className="absolute right-3 flex items-center justify-center text-primary">
                    <Check
                      size={16}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>

            <SelectPrimitive.ScrollDownButton className="flex h-7 items-center justify-center bg-surface text-primary">
              <ChevronDown size={16} />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

      {name && (
        <input
          type="hidden"
          name={name}
          value={selectedOption?.value ?? ""}
          disabled={disabled}
        />
      )}

      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}