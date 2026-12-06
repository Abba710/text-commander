import {
  Command,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandAutoCompleteInput,
} from "@/components/ui/command";
import { KbdGroup, Kbd } from "@/components/ui/kbd";
import { useSearch } from "@/hooks/use-search";
import type { Command as CommandType, FieldTypes } from "@/types/app-types";
import { SearchX, TerminalSquare } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useKbrd } from "@/hooks/use-kbrd";
import { setCursor } from "@/lib/cursor-setter";
import { useAuth } from "@/hooks/use-auth";
import { SignIn } from "./sign-in";
import { useEntitlements } from "@/hooks/use-entitlement";
import { TrialExpiredCard } from "./client-expired-banner";
export function AutoComplete({
  value,
  field,
  setValue,
}: {
  value: string;
  field: FieldTypes;
  setValue: (value: string) => void;
}) {
  const { user, initializing } = useAuth();
  const [bannerLoading, setBannerLoading] = useState(false);
  const searchQueue = useSearch();
  const { entitlements } = useEntitlements();
  const isCommandMode = value.includes("#");
  const [trigger, setTrigger] = useState("");
  const commandRef = useRef<HTMLDivElement>(null);
  useKbrd(commandRef, field, isCommandMode);

  // User press enter or chose command
  const handleOnActive = (value: string, selected: CommandType) => {
    const argsLenght = selected.args.length;
    const start = value.indexOf("#");
    if (start === -1) return;

    const head = value.slice(0, start); // text before "#"
    const tail = value.slice(start); // from "#" to the end

    // If command have no arguments
    if (argsLenght < 1) {
      const replacedText = value.replace(/#\S*/, selected.template);
      setValue(replacedText);
      setCursor(field, replacedText);
      return;
    }
    // If command have arguments
    else {
      // Parse command
      const insertedCommand = value.match(
        new RegExp(`#\\S+(?:\\s+\\S+){${argsLenght}}`),
      )?.[0];

      // Arguments not provided yet
      if (!insertedCommand) {
        if (tail.startsWith(selected.trigger + " ")) return;

        // Replace only the first word after "#" with the full trigger + one space
        const word = tail.match(/^#\S*/)?.[0] ?? "";
        const next =
          head + selected.trigger + " " + tail.slice(word.length).trimStart();

        setValue(next);
        setCursor(field, next);
        return;
      }

      // If arguments are provided
      const parts = insertedCommand.trim().split(/\s+/);
      const args = parts.slice(1);
      const resolvedTemplate = selected.template.replace(
        /\{[^}]+\}/g,
        () => args.shift() ?? "",
      );

      setValue(value.replace(insertedCommand, resolvedTemplate));
      setCursor(field, resolvedTemplate);
      return;
    }
  };

  useEffect(() => {
    if (!isCommandMode) return;
    console.log("command mode works");
    const start = value.lastIndexOf("#");
    const end = value.indexOf(" ", start);
    setTrigger(value.slice(start, end === -1 ? value.length : end));
  }, [value, isCommandMode, user]);

  if (!isCommandMode) return null;
  if (initializing) return null;
  if (!user) return <SignIn />;
  if (!entitlements.core)
    return (
      <TrialExpiredCard
        loading={bannerLoading}
        stats={{ commands: 14, insertions: 1248, minutesSaved: 310 }}
        onActivate={() => {
          setBannerLoading(true);
          window.open("chrome-extension://apgnphfkjflpcoopljcmngkbenajnpoc/");
        }}
      />
    );

  return (
    <>
      <Command ref={commandRef} loop>
        <CommandAutoCompleteInput
          value={trigger}
          className=" absolute size-0 opacity-0"
        />

        <CommandList className="max-h-[200px]">
          <CommandEmpty className="h-5! flex items-center justify-center">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <SearchX className="size-4 opacity-50" />
              <span className="text-sm">No results found.</span>
            </div>
          </CommandEmpty>

          {searchQueue.flattenedCommands.length > 0 && (
            <CommandGroup>
              {searchQueue.flattenedCommands.map((command) => (
                <CommandItem
                  key={command.id}
                  value={`${command.id} ${command.trigger} ${command.args}`}
                  onSelect={() => {
                    handleOnActive(value, command);
                  }}
                  className="gap-1"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                    <TerminalSquare className="size-3.5 text-muted-foreground" />
                  </span>

                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-sm">{command.trigger}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {command.args.map((arg) => `${arg}`).join(" ")}
                    </span>
                  </div>

                  <CommandShortcut className="font-mono">
                    {command.label}
                  </CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
        <div className="border-t p-2">
          <div className="flex gap-2 text-xs text-muted-foreground">
            <KbdGroup>
              <Kbd>↑↓</Kbd>
              <span>Navigate</span>

              <Kbd>Enter</Kbd>
              <span>Select</span>
            </KbdGroup>
          </div>
        </div>
      </Command>
    </>
  );
}
