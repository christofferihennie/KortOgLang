import { Header } from "@/components/header";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import z from "zod";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { GAMES } from "../../../shared/games/games";
import { Button } from "@/components/ui/button";
import { PlayingCards, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/games/new")({
  staticData: {
    title: "Nytt Spill",
  },
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/" });
    }
  },
  component: newGame,
});

const playerSchema = z.object({
  name: z.string().trim().min(1, "Spillernavn kan ikke være tomt"),
  id: z.string().min(1, "Ugyldig spiller"),
});

const newGameSchema = z.object({
  location: z.string().trim().min(1, "Velg et sted"),
  game: z.string().min(1, "Velg et spill"),
  players: z
    .array(playerSchema)
    .min(1, "Velg minst én spiller")
    .refine(
      (players) => new Set(players.map((p) => p.id)).size === players.length,
      "Samme spiller kan ikke legges til flere ganger",
    ),
  gameMaster: z.boolean(),
});

function newGame() {
  const newGameForm = useForm({
    defaultValues: {
      location: "",
      game: "",
      players: [],
      gameMaster: false,
    } as z.input<typeof newGameSchema>,
    validators: {
      onSubmit: newGameSchema,
      onChange: newGameSchema,
    },
    onSubmit: async ({ value }) => {
      console.log(value);
    },
  });

  const locations = ["Test lokasjon", "Hytta"] as const;

  type Player = { name: string; id: string };
  const players: Player[] = [
    {
      name: "Christoffer",
      id: "1",
    },
    {
      name: "Alexander",
      id: "2",
    },
  ] as const;

  return (
    <>
      <Header title="Nytt splitt!" />
      <form
        id="new-game"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          newGameForm.handleSubmit();
        }}
        className="space-y-4"
      >
        <newGameForm.Field name="location">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>
                  Hvor skal det spilles? <span className="text-destructive">*</span>
                </FieldLabel>
                <Combobox
                  name={field.name}
                  items={locations}
                  value={field.state.value}
                  onValueChange={(v) => {
                    field.handleChange(v ?? "");
                  }}
                >
                  <ComboboxInput placeholder="Velg sted" aria-invalid={isInvalid} />
                  <ComboboxContent>
                    <ComboboxEmpty>Ingen steder funnet.</ComboboxEmpty>
                    <ComboboxList>
                      {(item) => (
                        <ComboboxItem key={item} value={item}>
                          {item}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </newGameForm.Field>

        <Separator />

        <newGameForm.Field name="game">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>
                  Velg hvilket spill <span className="text-destructive">*</span>
                </FieldLabel>
                <RadioGroup
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  aria-invalid={isInvalid}
                  className="max-w-sm"
                >
                  {Object.entries(GAMES).map(([key, value]) => (
                    <FieldLabel htmlFor={key} key={key}>
                      <Field orientation="horizontal">
                        <FieldContent>
                          <FieldTitle>{value.name}</FieldTitle>
                          <FieldDescription>{value.description}</FieldDescription>
                        </FieldContent>
                        <RadioGroupItem value={key} id={key} />
                      </Field>
                    </FieldLabel>
                  ))}
                </RadioGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </newGameForm.Field>

        <Separator />

        <newGameForm.Field
          name="gameMaster"
          children={(field) => {
            return (
              <FieldLabel htmlFor={field.name}>
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>Spill mester</FieldTitle>
                    <FieldDescription>
                      Den som oppretter spillet bli automatisk satt til spillmester, og
                      legger da inn alle sine poeng.
                    </FieldDescription>
                  </FieldContent>
                  <Switch id={field.name} />
                </Field>
              </FieldLabel>
            );
          }}
        />

        <Separator />

        <newGameForm.Field name="players" mode="array">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            const availablePlayers = players.filter(
              (p) => !field.state.value.some((a) => a.id === p.id),
            );

            return (
              <FieldSet>
                <Field data-invalid={isInvalid}>
                  <FieldLabel>
                    Hvem skal spille? <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Combobox
                    items={availablePlayers}
                    onValueChange={(p) => {
                      if (p) field.pushValue(p);
                    }}
                    itemToStringValue={(p: Player) => p.name}
                    itemToStringLabel={(p: Player) => p.name}
                  >
                    <ComboboxInput
                      placeholder="Velg spiller"
                      showClear
                      aria-invalid={isInvalid}
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>Ingen spiller funnet.</ComboboxEmpty>
                      <ComboboxList>
                        {(player: Player) => (
                          <ComboboxItem key={player.id} value={player}>
                            {player.name}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
                <div className="space-y-2">
                  {field.state.value.map((p, idx) => (
                    <div key={p.id} className="flex justify-between border-b-2 pb-1">
                      <span className="text-sm">{p.name}</span>{" "}
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="destructive"
                        onClick={() => field.removeValue(idx)}
                      >
                        <X />
                      </Button>
                    </div>
                  ))}
                </div>
              </FieldSet>
            );
          }}
        </newGameForm.Field>

        <Button type="submit" form="new-game" variant="default" size="lg">
          <PlayingCards /> Start spillet!
        </Button>
      </form>
    </>
  );
}
